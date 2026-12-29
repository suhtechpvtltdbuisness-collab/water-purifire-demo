import { products } from '../catalog.js';

export const money = (n) => '₹' + Number(n).toLocaleString('en-IN');
export const photo = (p) => '/images/product-' + p.image + '.webp';

export function cleanCart(cart) {
  if (!cart || typeof cart !== 'object' || Array.isArray(cart)) return {};
  return Object.fromEntries(Object.entries(cart).filter(([id, count]) =>
    products.some(p => p.id === id) && Number.isInteger(count) && count > 0 && count <= 100));
}
export function getCartItems(cart) {
  return Object.entries(cleanCart(cart)).map(([id, quantity]) => ({
    ...products.find(p => p.id === id), quantity,
  }));
}
export function getCartSubtotal(cart) {
  return getCartItems(cart).reduce((sum, p) => sum + p.price * p.quantity, 0);
}
export function changeCart(cart, id, delta) {
  if (!products.some(p => p.id === id)) return cleanCart(cart);
  const next = { ...cleanCart(cart), [id]: Math.min(100, (cart[id] || 0) + delta) };
  if (next[id] <= 0) delete next[id];
  return cleanCart(next);
}
export function readLocal(key, fallback) {
  try { return JSON.parse(localStorage.getItem(key) ?? 'null') ?? fallback; }
  catch { return fallback; }
}
export function writeLocal(key, data) {
  try { localStorage.setItem(key, JSON.stringify(data)); return true; }
  catch { return false; }
}
