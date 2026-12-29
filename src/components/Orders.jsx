import React, { useEffect, useState } from 'react';
import { products } from '../catalog.js';
import { getCartItems, getCartSubtotal, money, photo } from '../lib/store.js';
import { submitOrder, getOrders, orderMode } from '../lib/orderService.js';
import { Button } from './Shared.jsx';

const demo = orderMode === 'demo';
const note = demo ? 'Demo mode: only the order summary is saved in your browser. Your contact details are not sent. No payment is taken.' : 'Order request only. Payment, stock and final delivery charges are subject to confirmation.';

function Notice({ children }) {
  return <div className="mb-5 rounded-lg border border-[#d8eaf0] bg-[#e8f5f8] p-3.5 text-sm leading-relaxed text-[#164d65]">{children}</div>;
}
function Field({ label, full, optional, name, ...props }) {
  return <label className={'flex flex-col gap-1.5 text-sm font-semibold text-ink ' + (full ? 'sm:col-span-2' : '')}>
    {label}<input className="form-input" name={name} required={!optional} maxLength={180} {...props} />
  </label>;
}
function SelectField({ label, full, children, ...props }) {
  return <label className={'flex flex-col gap-1.5 text-sm font-semibold text-ink '+(full?'sm:col-span-2':'')}>{label}<select className="form-input" {...props}>{children}</select></label>;
}
function TextArea({ label, ...props }) {
  return <label className="flex flex-col gap-1.5 text-sm font-semibold text-ink sm:col-span-2">{label}<textarea className="form-input min-h-[86px] resize-y" {...props} /></label>;
}

export function CartView({ cart, changeQty, removeItem, onCheckout, onBrowse }) {
  const items = getCartItems(cart);
  if (!items.length) return <div className="py-10 text-center text-muted"><p className="mb-5">Your cart is empty.</p><Button onClick={onBrowse}>Browse products</Button></div>;
  return <>
    {items.map(p => <div key={p.id} className="grid grid-cols-[58px_1fr_auto] items-center gap-3 border-b border-slate-200 py-3 sm:grid-cols-[74px_1fr_auto]">
      <img src={photo(p)} alt="" className="aspect-square w-full rounded-lg bg-slate-100 object-contain" />
      <div><h3 className="mb-1 text-sm font-bold leading-snug">{p.name}</h3><p className="text-xs text-muted">{money(p.price)} each</p><button className="mt-1 text-xs text-red-700 hover:underline" onClick={() => removeItem(p.id)}>Remove</button></div>
      <div><div className="flex items-center justify-end gap-2"><button className="qty-button" aria-label={'Decrease quantity of '+p.name} onClick={() => changeQty(p.id,-1)}>−</button><span className="min-w-4 text-center text-sm font-semibold">{p.quantity}</span><button className="qty-button" aria-label={'Increase quantity of '+p.name} disabled={p.quantity>=100} onClick={() => changeQty(p.id,1)}>+</button></div><p className="mt-1 text-right text-sm font-semibold text-muted">{money(p.price*p.quantity)}</p></div>
    </div>)}
    <div className="flex items-center justify-between gap-3 py-4 text-lg font-bold"><span>Estimated subtotal</span><span>{money(getCartSubtotal(cart))}</span></div>
    <p className="mb-4 text-sm text-muted">Delivery, taxes and installation, if applicable, will be confirmed. No online payment.</p>
    <Button className="w-full" onClick={onCheckout}>Proceed to checkout</Button>
  </>;
}

function useSubmit(kind, onSuccess) {
  const [loading,setLoading] = useState(false);
  const [error,setError] = useState('');
  async function handle(e, extras = {}) {
    e.preventDefault();
    if (loading) return;
    const payload = {...Object.fromEntries(new FormData(e.currentTarget)),...extras};
    setLoading(true);setError('');
    try { const result = await submitOrder(kind,payload); onSuccess(result); }
    catch (err) { setError(err.message || 'Unable to submit request.'); }
    finally { setLoading(false); }
  }
  return {loading,error,handle};
}
function FormError({ error }) { return error ? <p role="alert" className="mt-3 text-sm font-semibold text-red-700">{error}</p> : null; }

export function CheckoutView({ cart, onSuccess }) {
  const { loading,error,handle } = useSubmit('retail',onSuccess);
  return <><Notice>{note}</Notice><form onSubmit={e => handle(e,{items:getCartItems(cart).map(({id,quantity})=>({id,quantity}))})}>
    <div className="grid gap-4 sm:grid-cols-2">
      <Field name="name" label="Full name" autoComplete="name" />
      <Field name="phone" label="Mobile number" type="tel" pattern="[+]?[0-9]{7,15}" autoComplete="tel" />
      <Field name="email" label="Email (optional)" type="email" autoComplete="email" optional />
      <Field name="pin" label="PIN code" pattern="[0-9]{6}" inputMode="numeric" autoComplete="postal-code" maxLength={6}/>
      <Field name="city" label="City" autoComplete="address-level2" />
      <Field name="state" label="State" autoComplete="address-level1" />
      <TextArea name="address" label="Delivery address" autoComplete="street-address" maxLength={600} required />
      <SelectField name="installation" label="Installation requirement" full><option>Please confirm availability</option><option>Installation required</option><option>Not required</option></SelectField>
    </div>
    <div className="flex justify-between py-5 text-lg font-bold"><span>Estimated subtotal</span><span>{money(getCartSubtotal(cart))}</span></div>
    <FormError error={error}/>
    <Button type="submit" disabled={loading} className="mt-2 w-full">{loading?'Submitting…':'Submit retail order request'}</Button>
  </form></>;
}

export function BulkView({ selected, onSuccess }) {
  const { loading,error,handle } = useSubmit('bulk',onSuccess);
  return <><Notice>{demo ? note : 'Share your quantity and delivery requirements. Pricing is subject to confirmation.'}</Notice><form onSubmit={handle}>
    <div className="grid gap-4 sm:grid-cols-2">
      <Field name="company" label="Company / organisation" autoComplete="organization"/>
      <Field name="name" label="Contact person" autoComplete="name"/>
      <Field name="phone" label="Mobile number" type="tel" pattern="[+]?[0-9]{7,15}" autoComplete="tel"/>
      <Field name="email" label="Email (optional)" type="email" optional autoComplete="email"/>
      <SelectField label="Product" name="product" full defaultValue={products.some(p=>p.id===selected)?selected:'multiple'}>
        <option value="multiple">Multiple products / not decided</option>{products.map(p=><option value={p.id} key={p.id}>{p.name}</option>)}
      </SelectField>
      <Field name="quantity" label="Required quantity" type="number" min={1} max={100000} defaultValue={10}/>
      <Field name="city" label="Delivery city" autoComplete="address-level2"/>
      <Field name="gst" label="GSTIN (optional)" optional maxLength={15}/>
      <TextArea name="notes" label="Requirements" placeholder="Preferred models, installation, delivery timeline…" maxLength={800} defaultValue={selected==='Installation / product advice'?'Installation / product advice':''}/>
    </div>
    <FormError error={error}/>
    <Button type="submit" disabled={loading} className="mt-5 w-full">{loading?'Submitting…':'Submit quotation request'}</Button>
  </form></>;
}

export function OrderHistory() {
  const [state,setState]=useState({loading:true,orders:[],error:''});
  useEffect(()=>{
    let live=true;
    getOrders().then(orders=>{if(live)setState({loading:false,orders,error:''})}).catch(err=>{if(live)setState({loading:false,orders:[],error:err.message})});
    return ()=>{live=false};
  },[]);
  if(state.loading)return <p role="status" className="py-6 text-muted">Loading your requests…</p>;
  if(state.error)return <p role="alert" className="text-red-700">{state.error}</p>;
  return <>{demo&&<Notice>Showing demo requests saved in this browser only.</Notice>}
    {!state.orders.length?<div className="py-10 text-center text-muted">No order or quote requests yet.</div>:state.orders.map(o=><article key={o.id} className="mb-3 rounded-xl border border-slate-200 p-4">
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2"><h3 className="text-sm font-bold">{o.id}</h3><span className="rounded bg-[#e8f5f8] px-2 py-1 text-xs font-semibold uppercase text-teal">{o.status}</span></div>
      <p className="text-sm font-semibold">{o.kind==='retail'?'Retail order':'Bulk quotation'} · {new Date(o.created_at).toLocaleDateString('en-IN')}</p>
      {o.kind==='retail'?<><ul className="my-2 space-y-1 text-sm text-muted">{o.payload.items.map(i=><li key={i.id}>{i.name} × {i.quantity}</li>)}</ul><p className="text-sm font-semibold">Estimated subtotal: {money(o.payload.total)}</p></>:<p className="mt-2 text-sm text-muted">{o.payload.productName} · {o.payload.quantity} units</p>}
    </article>)}
  </>;
}

export function DetailView({ product, onAdd, onBulk }) {
 return <><div className="grid items-center gap-5 sm:grid-cols-2">
  <img src={photo(product)} alt={product.name} className="max-h-[260px] w-full rounded-xl bg-slate-200 object-contain"/>
  <div><p className="text-xs font-bold uppercase tracking-wider text-teal">{product.category}</p><h3 className="my-2 font-bold text-ink">{product.spec}</h3><p className="text-sm leading-relaxed text-muted">{product.details}</p><p className="my-4 text-2xl font-extrabold text-ink">{money(product.price)}</p><div className="flex flex-wrap gap-2"><Button onClick={onAdd}>Add to cart</Button><Button variant="outline" onClick={onBulk}>Bulk quote</Button></div></div>
 </div><p className="mt-4 text-sm text-muted">Illustrative product. Actual water-quality suitability, stock and installation require confirmation.</p></>;
}

export function SuccessView({ record, kind, onOrders }) {
  return <><Notice>{record.status==='demo only'?'Your sample request has been saved in this browser.':'Your '+(kind==='retail'?'retail order':'bulk quotation')+' request has been saved.'}</Notice>
    <p className="mb-2">Reference: <strong>{record.id}</strong></p><p className="mb-5 text-sm text-muted">Request status: {record.status}. No payment has been taken.</p><Button className="w-full" onClick={onOrders}>View my orders &amp; requests</Button></>;
}
