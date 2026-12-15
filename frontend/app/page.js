'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Building2, FileCheck2, Landmark, Lock, ScanFace, Download, Users } from 'lucide-react';
import { Public, Card, btn } from '../components/ui';
import { api } from '../lib/api';

const ROLES = [
  [Landmark, 'The government', 'Creates document types and authorities, and keeps the whole registry up to date.'],
  [Building2, 'Authorities', 'Each office sees only the requests for the document it issues, approves them and uploads the file.'],
  [Users, 'Citizens', 'Request any available document, follow its status and download it from your account.'],
];
const STEPS = [
  [ScanFace, 'Sign up', 'Confirm your phone with a one-time code, then a face check.'],
  [FileCheck2, 'Request', 'Pick a document. It goes straight to the right authority.'],
  [Building2, 'Review', 'The authority checks your request and approves it.'],
  [Lock, 'Stored encrypted', 'The uploaded document is converted to encrypted binary.'],
  [Download, 'Download', 'It appears in your account, ready to download.'],
];
const FAQ = [
  ['Who can add new documents or authorities?', 'Only the government administrator. New ones appear for every citizen straight away.'],
  ['How do I sign up?', 'Enter your phone number, type the one-time code, and complete the face check. Then add your name and NID.'],
  ['Where do I find my document?', 'Approved documents appear in My documents in your dashboard, where you can download them.'],
  ['Is this an official service?', 'No. This is a demonstration build with mock verification.'],
];

export default function Home() {
  const [db, setDb] = useState(null);
  useEffect(() => { api('/public/catalog').then(setDb).catch(() => {}); }, []);
  const auth = (c) => db?.authorities.find((a) => a.docType === c);
  return (<Public>
    <section className="mx-auto grid max-w-6xl gap-12 px-5 py-16 md:py-24 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
      <div>
        <h1 className="text-4xl font-semibold leading-[1.1] tracking-tight sm:text-5xl lg:text-6xl">Official documents, delivered online.</h1>
        <p className="mt-6 max-w-xl text-lg text-muted">Aura connects citizens with public offices. Request a birth certificate, national ID, e-passport or driving license, and download it once the issuing authority approves.</p>
        <div className="mt-9 flex flex-wrap gap-3"><Link href="/signup" className={btn('primary', 'lg')}>Create account</Link><Link href="/login" className={btn('secondary', 'lg')}>Log in</Link></div>
      </div>
      <Card className="p-5">
        <p className="mb-4 text-sm text-muted">Documents you can request today</p>
        <ul className="divide-y divide-line">
          {db?.docTypes.map((d) => <li key={d.code} className="flex items-center justify-between gap-3 py-3">
            <div><p className="font-medium">{d.name}</p><p className="text-xs text-muted">{auth(d.code)?.name || 'No authority yet'}</p></div>
            <span className="rounded-md bg-accent/10 px-2 py-1 font-mono text-xs text-accent">{d.code}</span></li>)}
        </ul>
      </Card>
    </section>
    <section className="border-y border-line bg-surface/50"><div className="mx-auto max-w-6xl px-5 py-16">
      <h2 className="text-2xl font-semibold tracking-tight">One platform, three roles</h2>
      <div className="mt-10 grid gap-8 md:grid-cols-3">{ROLES.map(([I, t, d]) => <div key={t}><I size={22} className="text-accent" /><h3 className="mt-3 font-medium">{t}</h3><p className="mt-1 text-sm text-muted">{d}</p></div>)}</div>
    </div></section>
    <section id="how" className="mx-auto max-w-6xl scroll-mt-20 px-5 py-16">
      <h2 className="text-2xl font-semibold tracking-tight">How a document reaches you</h2>
      <ol className="mt-10 grid gap-5 md:grid-cols-5">{STEPS.map(([I, t, d], i) => <li key={t} className="rounded-xl border border-line bg-surface p-5">
        <span className="font-mono text-xs text-accent">0{i + 1}</span><I size={20} className="mt-3 text-accent" /><h3 className="mt-3 font-medium">{t}</h3><p className="mt-1 text-sm text-muted">{d}</p></li>)}</ol>
    </section>
    <section id="services" className="scroll-mt-20 border-t border-line bg-surface/50"><div className="mx-auto max-w-6xl px-5 py-16">
      <h2 className="text-2xl font-semibold tracking-tight">Issuing authorities</h2>
      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{db?.authorities.map((a) => <Card key={a.code} className="p-5">
        <h3 className="font-medium">{a.name}</h3><p className="mt-1 text-sm text-muted">Issues {db.docTypes.find((d) => d.code === a.docType)?.name}</p></Card>)}</div>
    </div></section>
    <section id="faq" className="mx-auto max-w-3xl scroll-mt-20 px-5 py-16">
      <h2 className="text-2xl font-semibold tracking-tight">Questions</h2>
      <div className="mt-8 divide-y divide-line border-y border-line">{FAQ.map(([q, a]) => <details key={q} className="py-4"><summary className="cursor-pointer font-medium">{q}</summary><p className="mt-2 text-sm text-muted">{a}</p></details>)}</div>
    </section>
  </Public>);
}
