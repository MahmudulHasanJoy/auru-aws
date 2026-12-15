'use client';
import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ShieldCheck } from 'lucide-react';
import { api, setSession } from '../../lib/api';
import { Card, Field, Err, Logo, btn } from '../../components/ui';

export default function Signup() {
  const r = useRouter();
  const [step, setStep] = useState(1), [phone, setPhone] = useState(''), [otp, setOtp] = useState('');
  const [name, setName] = useState(''), [nid, setNid] = useState(''), [err, setErr] = useState('');
  const go = (n) => { setErr(''); setStep(n); };
  const run = (fn) => async (e) => { e.preventDefault(); try { await fn(); } catch (x) { setErr(x.message); } };
  const sendOtp = run(async () => { await api('/auth/otp/send', { method: 'POST', body: { phone } }); go(2); });
  const checkOtp = run(async () => { await api('/auth/otp/verify', { method: 'POST', body: { phone, otp } }); go(3); });
  const finish = run(async () => { setSession(await api('/auth/signup', { method: 'POST', body: { phone, otp, name, nid } })); r.push('/dashboard'); });
  const full = `${btn('primary', 'lg')} w-full`;
  return (
    <main className="mx-auto w-full max-w-md px-5 py-14">
      <div className="mb-6 flex justify-center"><Logo /></div>
      <Card className="p-6">
        <h1 className="text-xl font-semibold tracking-tight">Create your account</h1>
        <p className="mt-1 text-sm text-muted">Step {step} of 4</p>
        <div className="mt-5">
          {step === 1 && <form onSubmit={sendOtp} className="space-y-4"><Field id="ph" label="Phone number" value={phone} onChange={(e) => setPhone(e.target.value)} inputMode="numeric" /><Err>{err}</Err><button className={full}>Send code</button></form>}
          {step === 2 && <form onSubmit={checkOtp} className="space-y-4"><Field id="o" label={`Code sent to ${phone}`} value={otp} onChange={(e) => setOtp(e.target.value)} inputMode="numeric" /><Err>{err}</Err><button className={full}>Verify code</button></form>}
          {step === 3 && <div className="space-y-4"><div className="flex items-center gap-3 rounded-lg border border-accent/40 bg-accent/10 p-4 text-accent"><ShieldCheck size={22} /><div><p className="font-medium">Face verification</p><p className="text-sm">Verified</p></div></div><button className={full} onClick={() => go(4)}>Continue</button></div>}
          {step === 4 && <form onSubmit={finish} className="space-y-4"><Field id="n" label="Full name" required value={name} onChange={(e) => setName(e.target.value)} /><Field id="i" label="National ID number" required value={nid} onChange={(e) => setNid(e.target.value)} /><Err>{err}</Err><button className={full}>Create account</button></form>}
        </div>
        <p className="mt-5 text-center text-sm text-muted">Already registered? <Link href="/login" className="text-accent hover:underline">Log in</Link></p>
      </Card>
    </main>
  );
}
