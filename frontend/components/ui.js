'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Menu, X } from 'lucide-react';
import { getSession } from '../lib/api';

const V = { primary: 'bg-accent text-bg hover:bg-accent2', secondary: 'border border-line text-text hover:border-accent', ghost: 'text-muted hover:text-text hover:bg-raised', danger: 'border border-danger/50 text-danger hover:bg-danger/10' };
const S = { sm: 'px-3 py-1.5 text-sm', md: 'px-5 py-2.5 text-sm font-semibold', lg: 'px-6 py-3 font-semibold' };
export const btn = (v = 'primary', s = 'md') => `inline-flex items-center justify-center gap-2 rounded-lg transition-colors disabled:cursor-not-allowed disabled:opacity-40 ${V[v]} ${S[s]}`;
export const inp = 'w-full rounded-lg border border-line bg-bg px-3 py-2.5 placeholder:text-muted/60 focus:border-accent disabled:opacity-50';
export const Card = ({ className = '', ...p }) => <div className={`rounded-2xl border border-line bg-surface ${className}`} {...p} />;
const T = { neutral: 'border-line text-muted', success: 'border-accent/40 bg-accent/10 text-accent', warning: 'border-yellow-400/40 bg-yellow-400/10 text-yellow-300' };
export const Badge = ({ tone = 'neutral', children }) => <span className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-medium ${T[tone]}`}>{children}</span>;
export const Field = ({ label, id, ...p }) => <div><label htmlFor={id} className="text-sm font-medium">{label}</label><input id={id} className={`mt-1 ${inp}`} {...p} /></div>;
export const Err = ({ children }) => children ? <p role="alert" className="mt-3 text-sm text-danger">{children}</p> : null;

export function Logo() {
  return (
    <Link href="/" className="flex items-center gap-2.5 text-lg font-semibold tracking-tight" aria-label="Auru home">
      <svg width="28" height="28" viewBox="0 0 28 28" aria-hidden="true">
        <rect x="1" y="1" width="26" height="26" rx="7" fill="#101a26" stroke="#34d399" strokeWidth="1.5" />
        <path d="M8 20l6-12 6 12M10.5 16h7" fill="none" stroke="#34d399" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>Auru
    </Link>
  );
}

export function Public({ children }) {
  const [open, setOpen] = useState(false), [s, setS] = useState(null);
  useEffect(() => setS(getSession()), []);
  const links = [['/#how', 'How it works'], ['/#services', 'Services'], ['/#faq', 'Questions']];
  const cta = s ? [['/dashboard', 'My dashboard']] : [['/login', 'Log in'], ['/signup', 'Create account']];
  return (<>
    <header className="sticky top-0 z-40 border-b border-line bg-bg/85 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5">
        <Logo />
        <nav aria-label="Main" className="hidden items-center gap-7 md:flex">
          {links.map(([h, l]) => <Link key={h} href={h} className="text-sm text-muted hover:text-text">{l}</Link>)}
          {cta.map(([h, l], i) => <Link key={h} href={h} className={btn(i === cta.length - 1 ? 'primary' : 'secondary')}>{l}</Link>)}
        </nav>
        <button className="rounded-md p-2 text-muted md:hidden" aria-label="Menu" aria-expanded={open} onClick={() => setOpen(!open)}>{open ? <X size={22} /> : <Menu size={22} />}</button>
      </div>
      {open && <nav className="border-t border-line px-5 py-3 md:hidden">{[...links, ...cta].map(([h, l]) => <Link key={h} href={h} onClick={() => setOpen(false)} className="block py-2.5 text-muted hover:text-text">{l}</Link>)}</nav>}
    </header>
    <main className="flex-1">{children}</main>
    <footer className="border-t border-line"><div className="mx-auto flex max-w-6xl flex-col gap-4 px-5 py-10 sm:flex-row sm:items-center sm:justify-between">
      <div><Logo /><p className="mt-2 text-sm text-muted">Request, approve and download public documents.</p></div>
      <nav className="flex gap-6 text-sm text-muted"><Link href="/login" className="hover:text-text">Log in</Link><Link href="/signup" className="hover:text-text">Create account</Link></nav>
    </div></footer>
  </>);
}
