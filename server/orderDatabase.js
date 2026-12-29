/**
 * Server-only Supabase REST adapter. The service key is never included in the Vite bundle.
 * Enable RLS and use the companion schema before enabling this adapter.
 */
export function makeOrderDatabase({ url, key, fetcher = fetch }) {
  if (!url || !key) throw new Error('Server order storage is not configured.');
  const base = new URL(url);
  if (base.protocol !== 'https:') throw new Error('SUPABASE_URL must use HTTPS.');
  const table = new URL('/rest/v1/purespring_orders',base);
  const headers = { apikey:key, Authorization:'Bearer '+key, 'Content-Type':'application/json' };

  async function call(target, options) {
    const response = await fetcher(target, { ...options, headers: { ...headers, ...options.headers } });
    if (!response.ok) {
      // Do not expose database errors, credentials or PII to the browser.
      const error = new Error('Order database request failed.');
      error.status = response.status;
      throw error;
    }
    if (response.status === 204 || options.method === 'POST') return null;
    return response.json();
  }
  return {
    async create(row) {
      await call(table, { method:'POST', headers:{Prefer:'return=minimal'}, body:JSON.stringify(row) });
    },
    async list(customerKey) {
      const target = new URL(table);
      target.searchParams.set('customer_key','eq.'+customerKey);
      target.searchParams.set('select','id,kind,status,created_at,payload');
      target.searchParams.set('order','created_at.desc');
      target.searchParams.set('limit','100');
      return call(target,{method:'GET'});
    },
  };
}
