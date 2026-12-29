import test from 'node:test';
import assert from 'node:assert/strict';
import { cleanCart, changeCart, getCartSubtotal } from '../src/lib/store.js';
import { validateOrder, orderSummary } from '../src/lib/orderValidation.js';
import { makeOrderHandler } from '../server/orderHandler.js';
import { makeOrderDatabase } from '../server/orderDatabase.js';

const retail = { name:'Test Customer', phone:'9999999999', city:'Delhi', state:'Delhi', pin:'110001', address:'Test address', items:[{id:'ps-ro7',quantity:2,price:1}],total:1 };
const bulk = { name:'Test Buyer',company:'Example',phone:'9999999999',city:'Delhi',quantity:15,product:'ps-pro50' };

test('cart sanitizes IDs and quantity, calculates Indian retail subtotal',()=>{
  const cart=changeCart(changeCart({},'ps-ro7',1),'ps-ro7',1);
  assert.equal(getCartSubtotal(cart),14998);
  assert.deepEqual(cleanCart({fake:1,'ps-ro7':-3,'ps-elite':2}),{'ps-elite':2});
  assert.deepEqual(changeCart({'ps-ro7':1},'ps-ro7',-1),{});
});

test('retail validation recalculates prices and rejects invalid requests',()=>{
  assert.equal(validateOrder('retail',retail).total,14998);
  assert.throws(()=>validateOrder('retail',{...retail,pin:'invalid'}));
  assert.throws(()=>validateOrder('retail',{...retail,items:[{id:'invalid',quantity:1}]}));
  assert.throws(()=>validateOrder('retail',{...retail,items:[{id:'ps-ro7',quantity:999}]}));
});

test('bulk request validation and privacy-safe summary',()=>{
  let p=validateOrder('bulk',bulk);
  assert.equal(p.productName,'PureSpring Pro 50');
  const row=orderSummary({id:'PS-B-1',kind:'bulk',payload:p});
  assert.equal(row.payload.quantity,15);assert.equal(row.payload.phone,undefined);
  assert.throws(()=>validateOrder('bulk',{...bulk,quantity:0}));
});

test('server handlers save retail and bulk; current session sees its own history only',async()=>{
  const rows=[];
  const db={async create(record){rows.push(record)},async list(key){return rows.filter(r=>r.customer_key===key).reverse()}};
  const handler=makeOrderHandler(db);
  const req=(method, payload, cookie, origin='https://example.test')=>new Request('https://example.test/api/orders',{method,headers:{'Content-Type':'application/json',origin,...(cookie?{cookie}:{})},...(payload?{body:JSON.stringify(payload)}:{})});
  const r=await handler(req('POST',{kind:'retail',payload:retail}));assert.equal(r.status,201);
  const cookie=r.headers.get('set-cookie').split(';')[0];assert.match(r.headers.get('set-cookie'),/HttpOnly/);assert.match(r.headers.get('set-cookie'),/Secure/);
  assert.equal((await handler(req('POST',{kind:'bulk',payload:bulk},cookie))).status,201);
  const history=await (await handler(req('GET',null,cookie))).json();assert.equal(history.orders.length,2);assert.equal(history.orders[1].payload.total,14998);assert.equal(history.orders[1].payload.address,undefined);assert.equal(history.orders[0].payload.productName,'PureSpring Pro 50');
  const noSession=await (await handler(req('GET'))).json();assert.deepEqual(noSession.orders,[]);
  assert.equal((await handler(req('POST',{kind:'retail',payload:retail},cookie,'https://malicious.test'))).status,403);
  assert.equal((await handler(req('POST',{kind:'retail',payload:{...retail,pin:'abc'}},cookie))).status,400);
});

test('Supabase adapter calls expected table and scopes history',async()=>{
  const calls=[];
  const db=makeOrderDatabase({url:'https://example.supabase.co',key:'test-key',fetcher:async (url,options)=>{calls.push({url:String(url),options});return options.method==='POST'?new Response(null,{status:201}):Response.json([])}});
  await db.create({id:'test'});await db.list('a'.repeat(64));
  assert.match(calls[0].url,/rest\/v1\/purespring_orders/);assert.equal(calls[0].options.headers.Authorization,'Bearer test-key');
  assert.match(calls[1].url,/customer_key=eq\./);
});
