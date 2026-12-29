import React, { useEffect, useRef } from 'react';

export function Logo({ footer = false }) {
  return <a className={'brand ' + (footer ? 'text-white' : 'text-ink')} href="#" aria-label="PureSpring home">
    <span className="logo-drop" aria-hidden="true"><span /></span>
    <span>Pure<span className={footer ? 'text-aqua' : 'text-teal'}>Spring</span></span>
  </a>;
}

export function Button({ children, variant = 'primary', className = '', ...props }) {
  return <button type="button" className={'btn btn-' + variant + ' ' + className} {...props}>{children}</button>;
}

export function LinkButton({ children, variant = 'primary', className = '', ...props }) {
  return <a className={'btn btn-' + variant + ' ' + className} {...props}>{children}</a>;
}

export function Modal({ title, children, onClose }) {
  const closeRef = useRef(null);
  const dialogRef = useRef(null);
  useEffect(() => {
    const prev = document.activeElement;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeRef.current?.focus();
    const key = e => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'Tab') {
        const options = [...(dialogRef.current?.querySelectorAll('a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex="0"]') || [])];
        if (!options.length) return;
        if (e.shiftKey && document.activeElement === options[0]) { e.preventDefault(); options.at(-1).focus(); }
        else if (!e.shiftKey && document.activeElement === options.at(-1)) { e.preventDefault(); options[0].focus(); }
      }
    };
    document.addEventListener('keydown', key);
    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener('keydown', key);
      if (prev && document.contains(prev)) prev.focus();
    };
  }, [onClose]);
  return <div className="fixed inset-0 z-50 grid place-items-center bg-navy/70 p-3 backdrop-blur-sm sm:p-6" onMouseDown={e => { if (e.target === e.currentTarget) onClose(); }}>
    <section ref={dialogRef} role="dialog" aria-modal="true" aria-labelledby="modal-title" className="w-full max-w-2xl max-h-[92dvh] overflow-y-auto rounded-2xl border border-slate-200 bg-white shadow-2xl">
      <header className="sticky top-0 z-10 flex items-center justify-between gap-4 border-b border-slate-200 bg-white px-5 py-4 sm:px-6">
        <h2 id="modal-title" className="text-xl font-bold tracking-tight text-ink sm:text-2xl">{title}</h2>
        <button ref={closeRef} aria-label="Close dialog" onClick={onClose} className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-slate-100 text-2xl text-ink hover:bg-slate-200">×</button>
      </header>
      <div className="p-5 sm:p-6">{children}</div>
    </section>
  </div>;
}
