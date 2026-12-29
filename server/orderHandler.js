import { createHash, randomBytes, randomUUID } from 'node:crypto';
import { validateOrder, orderSummary } from '../src/lib/orderValidation.js';

const cookieName = '__Host-purespring_session';
const cookiePattern = /^[a-f0-9]{64}$/;
const hash = token => createHash('sha256').update(token).digest('hex');

function readToken(cookie) {
  const value = String(cookie || '').split(';').map(s=>s.trim()).find(s=>s.startsWith(cookieName+'='))?.split('=')[1];
  return cookiePattern.test(value || '') ? value : null;
}
function safeResponse(obj,status=200,cookie) {
  const headers = new Headers({'Content-Type':'application/json; charset=utf-8','Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff'});
  if(cookie)headers.append('Set-Cookie',cookieName+'='+cookie+'; Path=/; Max-Age=31536000; HttpOnly; Secure; SameSite=Lax');
  return new Response(JSON.stringify(obj),{status,headers});
}

export function makeOrderHandler(db) {
  return async (request) => {
    const method = request.method;
    if(!['GET','POST'].includes(method))return safeResponse({error:'Method not allowed.'},405);
    const token = readToken(request.headers.get('cookie'));
    const key = token ? hash(token) : null;

    try {
      if(method==='GET') {
        // No session yet means no previous orders. Do not generate tokens on GET.
        // This avoids token races if multiple first-time requests are loaded.
        if(!key)return safeResponse({orders:[]});
        const orders = await db.list(key);
        return safeResponse({orders:orders.map(orderSummary)});
      }

      const origin = request.headers.get('origin');
      const reqUrl = new URL(request.url);
      if(origin && origin!==reqUrl.origin)return safeResponse({error:'Invalid request origin.'},403);
      if(!(request.headers.get('content-type')||'').toLowerCase().startsWith('application/json'))return safeResponse({error:'Expected JSON.'},415);
      const length=Number(request.headers.get('content-length')||0);
      if(length>15000)return safeResponse({error:'Request too large.'},413);
      const raw=await request.text();
      if(raw.length>15000)return safeResponse({error:'Request too large.'},413);
      let data;
      try{data=JSON.parse(raw)}catch{return safeResponse({error:'Invalid JSON.'},400)}
      let payload;
      try{payload=validateOrder(data?.kind,data?.payload)}catch(e){return safeResponse({error:e.message},400)}
      const newToken=token||randomBytes(32).toString('hex');
      const id=(data.kind==='retail'?'PS-R-':'PS-B-')+randomUUID().slice(0,12).toUpperCase();
      const row={id,customer_key:hash(newToken),kind:data.kind,status:'pending review',payload,created_at:new Date().toISOString()};
      await db.create(row);
      // The HttpOnly token is high entropy; only its digest is stored in the database.
      return safeResponse({id,status:row.status},201,token?null:newToken);
    } catch (err) {
      console.error('Order database error:',err?.status || err?.name || 'Unknown');
      return safeResponse({error:'Unable to save or load requests. Please try again later.'},503);
    }
  };
}
