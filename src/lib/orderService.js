import { validateOrder, orderSummary } from './orderValidation.js';
import { readLocal, writeLocal } from './store.js';

export const orderMode = import.meta.env.VITE_ORDER_MODE === 'server' ? 'server' : 'demo';
const key = 'purespring-demo-orders-v2';

async function api(method, data) {
  const res = await fetch('/api/orders', {
    method,
    credentials: 'same-origin',
    headers: { 'Content-Type': 'application/json' },
    ...(data ? { body: JSON.stringify(data) } : {}),
  });
  let body;
  try { body = await res.json(); } catch { throw new Error('Order service is unavailable. Check your Vercel configuration.'); }
  if (!res.ok) throw new Error(body.error || 'The request could not be completed.');
  return body;
}

export async function submitOrder(kind, payload) {
  const validated = validateOrder(kind, payload);
  if (orderMode === 'server') {
    // Server recalculates all prices; never rely on client-side totals.
    return api('POST', { kind, payload });
  }
  const id = (kind === 'retail' ? 'PS-R-' : 'PS-B-') + crypto.randomUUID().slice(0, 12).toUpperCase();
  const record = orderSummary({ id, kind, status: 'demo only', created_at: new Date().toISOString(), payload: validated });
  // Only the non-sensitive order summary is saved in demo mode.
  const existing = readLocal(key, []);
  const rows = Array.isArray(existing) ? existing : [];
  if (!writeLocal(key, [record, ...rows].slice(0, 100))) throw new Error('Browser storage is unavailable. Your request was not saved.');
  return { id, status: 'demo only' };
}

export async function getOrders() {
  if (orderMode === 'server') return (await api('GET')).orders;
  const orders = readLocal(key, []);
  return Array.isArray(orders) ? orders : [];
}
