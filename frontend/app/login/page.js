'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { api, setSession } from '../../lib/api';
import { Card, Field, Err, Logo, btn, inp } from '../../components/ui';

const ROLES = [['citizen', 'User'], ['authority', 'Authority'], ['government', 'Admin']];

export default function Login() {
  const r = useRouter();
  const [role, setRole] = useState('citizen'), [auths, setAuths] = useState([]);
  const [u, setU] = useState(''), [p, setP] = useState(''), [err, setErr] = useState('');
  useEffect(() => { api('/public/catalog').then((c) => setAuths(c.authorities)).catch(() => {}); }, []);
  const pick = (k) => { setRole(k); setErr(''); setU(k === 'government' ? 'admin' : k === 'authority' ? auths[0]?.code || '' : ''); };
  const submit = async (e) => {
    e.preventDefault();
    try { setSession(await api('/auth/login', { method: 'POST', body: { role, username: u, password: p } })); r.push('/dashboard'); }
    catch (x) { setErr(x.message); }
  };
  return (
    <main className="mx-auto w-full max-w-md px-5 py-14">
      <div className="mb-6 flex justify-center"><Logo /></div>
      <Card className="p-6">
        <h1 className="text-xl font-semibold tracking-tight">Log in</h1>
        <div className="mt-4 grid grid-cols-3 gap-1 rounded-lg border border-line bg-bg p-1">{ROLES.map(([k, v]) =>
          <button key={k} type="button" onClick={() => pick(k)} className={`rounded-md py-2 text-sm font-medium ${role === k ? 'bg-accent text-bg' : 'text-muted hover:text-text'}`}>{v}</button>)}</div>
        <form onSubmit={submit} className="mt-5 space-y-4">
          {role === 'authority' ? <div><label htmlFor="u" className="text-sm font-medium">Authority</label>
            <select id="u" className={`mt-1 ${inp}`} value={u} onChange={(e) => setU(e.target.value)}><option value="">Select your office</option>
              {auths.map((a) => <option key={a.code} value={a.code}>{a.name} ({a.code})</option>)}</select></div>
          : <Field id="u" label={role === 'government' ? 'Username' : 'Phone number'} value={u} onChange={(e) => setU(e.target.value)} readOnly={role === 'government'} inputMode={role === 'citizen' ? 'numeric' : undefined} />}
          <Field id="p" label="Password" type="password" value={p} onChange={(e) => setP(e.target.value)} />
          <Err>{err}</Err>
          <button className={`${btn('primary', 'lg')} w-full`}>Log in</button>
        </form>
        <p className="mt-5 text-center text-sm text-muted">New here? <Link href="/signup" className="text-accent hover:underline">Create an account</Link></p>
      </Card>
      <p className="mt-4 text-center text-xs text-muted">Demo password: 1234</p>
    </main>
  );
}
