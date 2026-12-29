import React, { useMemo, useRef } from 'react';
import { categories, products } from '../catalog.js';
import { money, photo } from '../lib/store.js';
import { Logo, Button, LinkButton } from './Shared.jsx';

export function Header({ count, setCategory, openCart, openOrders }) {
  return <>
    <div className="bg-[#0b2234] py-2.5 text-[13px] tracking-wide text-[#b5c9d6]">
      <div className="page-wrap flex items-center justify-center gap-4 lg:justify-between">
        <span>Water purifiers for homes, offices and businesses</span>
        <a href="#wholesale" className="hidden font-semibold text-[#b7e4ed] lg:inline">Dealers &amp; institutional buyers: Request wholesale pricing</a>
      </div>
    </div>
    <header className="sticky top-0 z-30 border-b border-slate-100 bg-white/95 shadow-[0_5px_25px_#0b24340a] backdrop-blur">
      <div className="page-wrap flex h-[70px] items-center gap-3 lg:h-[86px] lg:gap-7">
        <Logo />
        <nav aria-label="Main menu" className="hidden flex-1 items-center justify-center gap-6 text-sm font-semibold text-[#37505f] lg:flex">
          <a className="navlink" href="#products" onClick={() => setCategory('All products')}>Shop purifiers</a>
          <a className="navlink" href="#products" onClick={() => setCategory('Commercial')}>Commercial RO</a>
          <a className="navlink" href="#products" onClick={() => setCategory('Filters & Spares')}>Filters &amp; spares</a>
          <a className="navlink" href="#wholesale">Bulk orders</a>
        </nav>
        <div className="ml-auto flex shrink-0 items-center gap-2">
          <button className="rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-xs font-bold text-ink hover:bg-slate-50 sm:text-sm" onClick={openOrders}>My orders</button>
          <button className="flex items-center gap-1.5 rounded-lg bg-[#0c2c41] px-3 py-2.5 text-xs font-bold text-white hover:bg-[#17465f] sm:text-sm" onClick={openCart}>Cart <span className="grid h-6 min-w-6 place-items-center rounded-full bg-aqua px-1 text-xs text-navy">{count}</span></button>
        </div>
      </div>
    </header>
  </>;
}

function motionAllowed() {
  return typeof window !== 'undefined' && window.matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)').matches;
}
export function Hero({ openBulk }) {
  const heroRef = useRef(null);
  const move = e => {
    if (!motionAllowed()) return;
    const b = e.currentTarget.getBoundingClientRect();
    heroRef.current?.style.setProperty('--hero-x', ((e.clientX - b.left) / b.width - .5) * 11 + 'px');
    heroRef.current?.style.setProperty('--hero-y', ((e.clientY - b.top) / b.height - .5) * 7 + 'px');
  };
  const leave = () => {
    heroRef.current?.style.removeProperty('--hero-x'); heroRef.current?.style.removeProperty('--hero-y');
  };
  return <section ref={heroRef} className="hero relative isolate overflow-hidden bg-navy text-white" onPointerMove={move} onPointerLeave={leave}>
    <div className="page-wrap relative grid items-center pb-7 lg:min-h-[570px] lg:grid-cols-[47%_53%]">
      <div className="relative z-10 max-w-[650px] pb-6 pt-10 md:py-14 lg:py-20">
        <div className="hero-kicker mb-4 flex items-center gap-3 text-xs font-bold uppercase tracking-[.15em] text-aqua sm:text-sm">Water purification solutions</div>
        <h1 className="hero-title mb-5 text-[clamp(42px,6vw,82px)] font-bold leading-[1.02] tracking-[-.055em] sm:mb-6">Cleaner water.<br /><span>Elevated living.</span></h1>
        <p className="mb-7 max-w-[500px] text-base leading-relaxed text-[#c9dce6] sm:mb-8 sm:text-lg">Explore refined purification systems for homes, workplaces and institutions. Order online or request a tailored wholesale quotation.</p>
        <div className="flex flex-wrap gap-2.5 sm:gap-3">
          <LinkButton href="#products" variant="hero">Shop water purifiers</LinkButton>
          <Button variant="hero-outline" onClick={() => openBulk()}>Get bulk quotation</Button>
        </div>
      </div>
      <div className="hero-image relative h-[300px] md:h-[400px] lg:h-[580px]" role="img" aria-label="Premium purifier on an illuminated display pedestal">
        <div className="hero-art absolute inset-0" />
      </div>
    </div>
  </section>;
}

export function Benefits() {
  const benefits = [
    ['⌂', 'Home & business', 'Multiple purifier options'],
    ['▦', 'Wholesale orders', 'Custom quantity quotations'],
    ['◈', 'Filters & accessories', 'Maintain your purifier'],
    ['＋', 'Installation enquiry', 'Request service availability'],
  ];
  return <section aria-label="Shopping services" className="relative z-10 bg-surface">
    <div className="page-wrap -mt-7 grid grid-cols-2 rounded-2xl border border-slate-200 bg-white px-2 py-3 shadow-soft lg:grid-cols-4 lg:p-4">
      {benefits.map(([icon,title,sub],i) => <div key={title} className={'flex items-center gap-2 px-2 py-3 sm:gap-3 sm:px-4 lg:px-5 ' + (i < 3 ? 'lg:border-r lg:border-slate-200' : '')}>
        <span aria-hidden="true" className="benefit-icon grid h-9 w-9 shrink-0 place-items-center rounded-xl text-lg text-teal sm:h-12 sm:w-12 sm:text-2xl">{icon}</span>
        <div><strong className="block text-xs font-bold text-ink sm:text-[15px]">{title}</strong><small className="block text-[11px] leading-snug text-muted sm:text-[13px]">{sub}</small></div>
      </div>)}
    </div>
  </section>;
}

export function ProductCard({ product, addToCart, openBulk, openDetail }) {
  const ref = useRef(null);
  const move = e => {
    if (!motionAllowed()) return;
    const b = e.currentTarget.getBoundingClientRect();
    const x = Math.max(-1, Math.min(1, (e.clientX-b.left)/b.width*2-1));
    const y = Math.max(-1, Math.min(1, (e.clientY-b.top)/b.height*2-1));
    const style = ref.current?.style;
    style?.setProperty('--rx', (-y*3.2)+'deg'); style?.setProperty('--ry', (x*3.7)+'deg');
    style?.setProperty('--img-x', (x*4)+'px'); style?.setProperty('--img-y', (y*3)+'px');
  };
  const leave = () => ['--rx','--ry','--img-x','--img-y'].forEach(k => ref.current?.style.removeProperty(k));
  return <article ref={ref} className="product-card flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-card" onPointerMove={move} onPointerLeave={leave}>
    <button type="button" className="product-photo relative flex h-[166px] w-full items-center justify-center overflow-hidden sm:h-[230px] lg:h-[272px]" onClick={() => openDetail(product)} aria-label={'View details for '+product.name}>
      <img src={photo(product)} alt={product.name} className="product-img h-[92%] w-full object-contain" loading="lazy" width="512" height="512" />
      <span className="absolute left-2 top-2 z-10 rounded-md border border-white bg-white/90 px-2 py-1 text-[10px] font-bold text-[#16475b] sm:left-4 sm:top-4 sm:text-xs">{product.tag}</span>
    </button>
    <div className="relative flex flex-1 flex-col bg-white p-3 sm:p-5">
      <p className="text-[10px] font-bold uppercase tracking-wider text-teal sm:text-xs">{product.category}</p>
      <button className="mb-2 mt-1 text-left text-base font-bold leading-tight tracking-[-.035em] text-ink hover:text-teal sm:text-xl" onClick={() => openDetail(product)}>{product.name}</button>
      <p className="mb-3 text-xs leading-relaxed text-muted sm:mb-4 sm:text-sm">{product.spec}</p>
      <div className="mb-3 mt-auto flex flex-wrap items-baseline gap-1.5 sm:mb-4 sm:gap-2.5">
        <span className="text-xl font-extrabold tracking-tight text-[#0d3149] sm:text-2xl">{money(product.price)}</span>
        <span className="text-[11px] text-slate-400 line-through sm:text-sm">{money(product.mrp)}</span>
      </div>
      <div className="flex flex-col gap-2 xl:flex-row">
        <Button className="min-h-9 flex-1 !px-3 !py-2 !text-xs sm:!text-sm" onClick={() => addToCart(product.id)}>Add to cart</Button>
        <Button variant="outline" className="min-h-9 flex-1 !px-3 !py-2 !text-xs sm:!text-sm" onClick={() => openBulk(product.id)}>Bulk quote</Button>
      </div>
    </div>
  </article>;
}
export function Catalogue({ category, setCategory, search, setSearch, sort, setSort, ...actions }) {
  const filtered = useMemo(() => {
    const q = search.toLowerCase().trim();
    const found = products.filter(p => (category === 'All products' || p.category === category) && [p.name,p.spec,p.category].join(' ').toLowerCase().includes(q));
    if (sort === 'asc') found.sort((a,b) => a.price-b.price);
    if (sort === 'desc') found.sort((a,b) => b.price-a.price);
    return found;
  }, [category, search, sort]);
  return <section id="products" className="bg-surface py-12 sm:py-16 lg:py-[72px]">
    <div className="page-wrap">
      <div className="mb-6 flex flex-col gap-4 sm:mb-8 lg:flex-row lg:items-end lg:justify-between">
        <div><h2 className="section-title mb-2">Explore our product range</h2><p className="text-base text-muted">Discover home purifiers, commercial RO systems and replacement filters.</p></div>
        <input type="search" aria-label="Search purifiers" placeholder="Search purifiers…" className="form-input !w-full bg-white lg:!w-[285px]" value={search} onChange={e => setSearch(e.target.value)} />
      </div>
      <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap gap-2" aria-label="Product categories">
          {categories.map(c => <button key={c} aria-pressed={c===category} className={'rounded-lg border px-3 py-2.5 text-xs font-semibold transition sm:px-4 sm:text-sm ' + (c===category?'border-[#0e3047] bg-[#0e3047] text-white shadow-md':'border-slate-300 bg-transparent text-[#3e596a] hover:bg-white')} onClick={() => setCategory(c)}>{c}</button>)}
        </div>
        <select className="form-input !py-2.5 lg:!w-[176px]" aria-label="Sort products" value={sort} onChange={e => setSort(e.target.value)}>
          <option value="featured">Sort: Featured</option><option value="asc">Price: Low to high</option><option value="desc">Price: High to low</option>
        </select>
      </div>
      <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3 lg:gap-6">
        {filtered.map(p => <ProductCard key={p.id} product={p} {...actions} />)}
        {!filtered.length && <div className="col-span-full rounded-xl border border-slate-200 bg-white p-12 text-center text-muted">No matching products. Try another search or category.</div>}
      </div>
    </div>
  </section>;
}

export function Wholesale({ openBulk }) {
  const types = [['Retailers','Stock your showroom'],['Offices','Equip your workspace'],['Institutions','Schools, hotels & more'],['Distributors','Volume supply enquiries']];
  return <section id="wholesale" className="bg-surface pb-12 lg:pb-[70px]">
    <div className="page-wrap">
      <div className="bulk-banner relative isolate grid gap-6 overflow-hidden rounded-3xl border border-[#1d5266] p-6 text-white shadow-premium sm:p-9 lg:grid-cols-[1.08fr_.92fr] lg:gap-12 lg:p-[52px]">
        <div><p className="mb-3 text-xs font-bold uppercase tracking-[.14em] text-aqua sm:text-sm">Bulk &amp; wholesale</p><h2 className="mb-4 text-3xl font-bold leading-[1.12] tracking-[-.045em] sm:text-[40px]">Professional solutions.<br />Tailored to your business.</h2>
          <p className="mb-6 max-w-xl text-base leading-relaxed text-[#c6dce7] sm:text-[17px]">Get a tailored quote for your order. Tell us your preferred products, quantity, location and installation needs.</p>
          <Button variant="hero" onClick={() => openBulk()}>Request wholesale quote</Button>
        </div>
        <div className="bulk-grid grid grid-cols-2 gap-2.5 sm:gap-4">
          {types.map(([title,desc]) => <div className="bulk-tile rounded-xl border border-[#9bdae32e] px-4 py-5 shadow-lg backdrop-blur sm:px-5 sm:py-6" key={title}><b className="block text-base font-semibold sm:text-[19px]">{title}</b><small className="block text-xs leading-relaxed text-[#b7d1de] sm:text-sm">{desc}</small></div>)}
        </div>
      </div>
    </div>
  </section>;
}

export function HelpAndFooter({ openBulk, openOrders, demo }) {
  return <>
    <section id="help" className="border-t border-slate-200 bg-white py-10 lg:py-14">
      <div className="page-wrap grid gap-8 lg:grid-cols-[.9fr_1.1fr] lg:gap-[72px]">
        <div><h3 className="mb-4 text-2xl font-bold tracking-[-.04em] sm:text-3xl">Find the right system</h3><p className="mb-5 leading-relaxed text-muted">Your source water quality, daily consumption and installation space help determine the right purifier. Request guidance before choosing a system.</p><Button variant="outline" onClick={()=>openBulk('Installation / product advice')}>Ask for product guidance</Button></div>
        <div><h3 className="mb-3 text-2xl font-bold tracking-[-.04em] sm:text-3xl">Frequently asked questions</h3>
          {[['Can I order one purifier?','Yes. Add your preferred model to the cart and submit a retail order request.'],['How do bulk orders work?','Select products and quantity in our quotation form. Bulk pricing, stock and delivery are subject to confirmation.'],['Is installation included?','Installation availability and charges will be confirmed for your location and model.']].map(([q,a])=><details className="border-b border-slate-200 py-4" key={q}><summary className="cursor-pointer text-[15px] font-semibold text-ink">{q}</summary><p className="mt-2 text-sm leading-relaxed text-muted">{a}</p></details>)}
        </div>
      </div>
    </section>
    <div className="bg-[#e9f0f3] py-4 text-[13px] leading-relaxed text-muted"><div className="page-wrap">{demo ? 'Demo store: Requests stay in this browser, and no payment is collected. ' : 'Order request only: No payment is collected. ' }Brand, product photos, sample prices and specifications are illustrative. Availability, suitability and delivery require confirmation.</div></div>
    <footer className="bg-[#091e30] py-8 text-[#c1d5e0] lg:py-10">
      <div className="page-wrap flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between"><div><Logo footer /><p className="mt-2 text-sm">Water purifier retail and wholesale store.</p></div>
        <div className="flex flex-wrap gap-5 text-sm font-semibold"><a href="#products">Shop</a><a href="#wholesale">Wholesale</a><a href="#help">Help</a><button onClick={openOrders}>Order history</button></div>
      </div>
    </footer>
  </>;
}
