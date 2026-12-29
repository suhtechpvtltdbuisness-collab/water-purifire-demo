import { products } from '../catalog.js';

const value = (v, max = 180) => typeof v === 'string' ? v.trim().slice(0, max) : '';
const validPhone = v => /^[0-9+() -]{7,18}$/.test(v) && v.replace(/\D/g, '').length >= 7;

export function validateOrder(kind, p) {
  if (!p || typeof p !== 'object') throw new Error('Invalid request.');
  const clean = { name: value(p.name), phone: value(p.phone), email: value(p.email), city: value(p.city) };
  if (!clean.name || !validPhone(clean.phone) || !clean.city) throw new Error('Provide your name, valid mobile number and city.');
  if (clean.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clean.email)) throw new Error('Provide a valid email address.');
  if (kind === 'retail') {
    clean.pin = value(p.pin);
    clean.state = value(p.state);
    clean.address = value(p.address, 600);
    clean.installation = value(p.installation);
    if (!/^[0-9]{6}$/.test(clean.pin) || !clean.state || !clean.address) throw new Error('Provide a valid delivery address and six-digit PIN code.');
    if (!Array.isArray(p.items) || !p.items.length || p.items.length > products.length) throw new Error('Cart is empty or invalid.');
    const seen = new Set();
    clean.items = p.items.map(i => {
      const product = products.find(a => a.id === i?.id);
      if (!product || seen.has(i.id) || !Number.isInteger(i.quantity) || i.quantity < 1 || i.quantity > 100) throw new Error('Invalid product or quantity.');
      seen.add(i.id);
      return { id: product.id, name: product.name, price: product.price, quantity: i.quantity };
    });
    clean.total = clean.items.reduce((sum, i) => sum + i.price * i.quantity, 0);
  } else if (kind === 'bulk') {
    clean.company = value(p.company);
    clean.product = value(p.product);
    clean.quantity = Number(p.quantity);
    clean.gst = value(p.gst);
    clean.notes = value(p.notes, 800);
    const product = products.find(x => x.id === clean.product);
    if (!clean.company || !Number.isInteger(clean.quantity) || clean.quantity < 1 || clean.quantity > 100000 || (!product && clean.product !== 'multiple')) throw new Error('Provide a company, product and valid quantity.');
    clean.productName = product?.name ?? 'Multiple products / not decided';
  } else throw new Error('Invalid request type.');
  return clean;
}

// Display-safe summary only; never return delivery/contact details in browser history.
export function orderSummary(row) {
  const p = row.payload;
  return {
    id: row.id, kind: row.kind, status: row.status ?? 'pending review', created_at: row.created_at,
    payload: row.kind === 'retail'
      ? { items: p.items, total: p.total }
      : { productName: p.productName, quantity: p.quantity },
  };
}
