import { makeOrderDatabase } from '../server/orderDatabase.js';
import { makeOrderHandler } from '../server/orderHandler.js';

/**
 * Vercel Node.js function, exposed at /api/orders.
 * This file is deployed independently of the Vite SPA.
 */
export default {
  async fetch(request) {
    const { SUPABASE_URL: url, SUPABASE_SERVICE_ROLE_KEY: key } = process.env;
    if (!url || !key) return Response.json({error:'Server order storage is not configured. Set Supabase credentials in Vercel.'},{status:503,headers:{'Cache-Control':'no-store'}});
    try {
      return await makeOrderHandler(makeOrderDatabase({url,key}))(request);
    } catch {
      return Response.json({error:'Server order storage is unavailable.'},{status:503,headers:{'Cache-Control':'no-store'}});
    }
  },
};
