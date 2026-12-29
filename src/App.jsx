import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Header, Hero, Benefits, Catalogue, Wholesale, HelpAndFooter } from './components/Storefront.jsx';
import { Modal } from './components/Shared.jsx';
import { CartView, CheckoutView, BulkView, OrderHistory, DetailView, SuccessView } from './components/Orders.jsx';
import { changeCart, cleanCart, readLocal, writeLocal } from './lib/store.js';
import { orderMode } from './lib/orderService.js';

const CART_KEY='purespring-cart-v2';

export default function App() {
  const [category,setCategory]=useState('All products');
  const [search,setSearch]=useState('');
  const [sort,setSort]=useState('featured');
  const [cart,setCart]=useState(()=>cleanCart(readLocal(CART_KEY,{})));
  const [dialog,setDialog]=useState(null);
  const [toast,setToast]=useState('');
  const timer=useRef(null);
  useEffect(()=>{writeLocal(CART_KEY,cart)},[cart]);
  useEffect(()=>()=>clearTimeout(timer.current),[]);
  const notify=message=>{setToast(message);clearTimeout(timer.current);timer.current=setTimeout(()=>setToast(''),2300)};
  const addToCart=id=>{setCart(prev=>changeCart(prev,id,1));notify('Added to your cart')};
  const changeQty=(id,delta)=>setCart(prev=>changeCart(prev,id,delta));
  const removeItem=id=>setCart(prev=>{const next={...prev};delete next[id];return next});
  const openBulk=selected=>setDialog({type:'bulk',selected:selected||''});
  const openDetail=product=>setDialog({type:'detail',product});
  const openOrders=()=>setDialog({type:'orders'});
  const close=useCallback(()=>setDialog(null),[]);
  const browse=()=>{close();document.getElementById('products')?.scrollIntoView({behavior:'smooth'})};
  const complete=(kind,record)=>{if(kind==='retail')setCart({});setDialog({type:'success',kind,record})};
  const count=Object.values(cart).reduce((a,b)=>a+b,0);
  const title=dialog?({cart:'Shopping cart',checkout:'Retail checkout',bulk:'Request bulk quotation',orders:'My orders & requests',detail:dialog.product?.name,success:'Request received'})[dialog.type]:'';
  return <>
    <Header count={count} setCategory={setCategory} openCart={()=>setDialog({type:'cart'})} openOrders={openOrders}/>
    <main>
      <Hero openBulk={openBulk}/><Benefits/>
      <Catalogue category={category} setCategory={setCategory} search={search} setSearch={setSearch} sort={sort} setSort={setSort} addToCart={addToCart} openBulk={openBulk} openDetail={openDetail}/>
      <Wholesale openBulk={openBulk}/>
    </main>
    <HelpAndFooter openBulk={openBulk} openOrders={openOrders} demo={orderMode==='demo'}/>
    {dialog&&<Modal key={dialog.type} title={title} onClose={close}>
      {dialog.type==='cart'&&<CartView cart={cart} changeQty={changeQty} removeItem={removeItem} onCheckout={()=>setDialog({type:'checkout'})} onBrowse={browse}/>}
      {dialog.type==='checkout'&&<CheckoutView cart={cart} onSuccess={record=>complete('retail',record)}/>}
      {dialog.type==='bulk'&&<BulkView selected={dialog.selected} onSuccess={record=>complete('bulk',record)}/>}
      {dialog.type==='orders'&&<OrderHistory/>}
      {dialog.type==='detail'&&<DetailView product={dialog.product} onAdd={()=>{addToCart(dialog.product.id);close()}} onBulk={()=>openBulk(dialog.product.id)}/>}
      {dialog.type==='success'&&<SuccessView record={dialog.record} kind={dialog.kind} onOrders={openOrders}/>}
    </Modal>}
    <div role="status" aria-live="polite" className={'pointer-events-none fixed bottom-6 left-1/2 z-[80] -translate-x-1/2 rounded-xl border border-[#366a80] bg-[#0b2b43] px-5 py-3 text-sm font-semibold text-white shadow-xl transition '+(toast?'translate-y-0 opacity-100':'translate-y-3 opacity-0')}>{toast}</div>
  </>;
}
