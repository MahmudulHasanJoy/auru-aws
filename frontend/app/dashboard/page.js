'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Building2, Download, FileCheck2, FileText, Layers, LayoutDashboard, LogOut, Menu, Pencil, Trash2, Users, X, Clock } from 'lucide-react';
import { api, getSession, setSession, fileBlob, saveBlob, docName } from '../../lib/api';
import { Card, Badge, Field, Err, Logo, btn, inp } from '../../components/ui';

const NAV = {
  citizen: [['request', 'Request a document', FileCheck2], ['docs', 'My documents', FileText]],
  authority: [['requests', 'Requests', FileText]],
  government: [['overview', 'Overview', LayoutDashboard], ['types', 'Document types', Layers], ['auths', 'Authorities', Building2]],
};
const th = 'px-4 py-3 text-left font-medium text-muted', td = 'border-t border-line px-4 py-3 align-middle';
const sm = (v) => btn(v, 'sm');
const Table = ({ head, children }) => <div className="overflow-x-auto"><table className="w-full text-sm"><thead><tr>{head.map((h) => <th key={h} className={th}>{h}</th>)}</tr></thead><tbody>{children}</tbody></table></div>;
const Section = ({ title, children }) => <Card className="mb-6"><h2 className="border-b border-line px-5 py-4 font-semibold tracking-tight">{title}</h2>{children}</Card>;
const Empty = ({ children }) => <p className="px-5 py-6 text-sm text-muted">{children}</p>;
const Status = ({ v }) => <Badge tone={v === 'Approved' ? 'success' : 'warning'}>{v}</Badge>;

export default function Dashboard() {
  const r = useRouter();
  const [s, setS] = useState(null), [db, setDb] = useState(null), [tab, setTab] = useState(null), [open, setOpen] = useState(false);
  const load = () => api('/bootstrap').then(setDb);
  useEffect(() => {
    const x = getSession(); if (!x) return r.replace('/login');
    setS(x); setTab(NAV[x.role][0][0]);
    load().catch(() => { setSession(null); r.replace('/login'); });
  }, [r]);
  if (!s || !db) return null;
  const update = async (p) => { const v = await p; await load(); return v; };
  const out = () => { setSession(null); r.replace('/'); };
  const who = s.role === 'authority' ? `${s.name} (${s.id})` : s.name;
  const links = <ul className="space-y-1">{NAV[s.role].map(([k, l, I]) => <li key={k}><button onClick={() => { setTab(k); setOpen(false); }} aria-current={tab === k ? 'page' : undefined}
    className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm ${tab === k ? 'bg-accent/10 text-accent' : 'text-muted hover:bg-raised hover:text-text'}`}><I size={18} />{l}</button></li>)}</ul>;
  const label = { citizen: 'Citizen', authority: 'Authority', government: 'Government' }[s.role];
  return (
    <div className="mx-auto flex w-full max-w-7xl flex-1">
      <aside className="hidden w-60 shrink-0 border-r border-line p-4 lg:block"><div className="mb-5 px-3"><Logo /></div><p className="px-3 pb-2 text-xs font-medium text-muted">{label} portal</p>{links}</aside>
      {open && <div className="fixed inset-0 z-50 lg:hidden"><button aria-label="Close menu" className="absolute inset-0 bg-black/60" onClick={() => setOpen(false)} />
        <div className="absolute inset-y-0 left-0 w-72 bg-surface p-4"><div className="mb-4 flex items-center justify-between"><Logo /><button aria-label="Close" onClick={() => setOpen(false)} className="p-2 text-muted"><X size={20} /></button></div>{links}</div></div>}
      <div className="min-w-0 flex-1">
        <div className="flex items-center justify-between gap-3 border-b border-line px-5 py-3">
          <button className="rounded-md p-2 text-muted lg:hidden" aria-label="Open menu" onClick={() => setOpen(true)}><Menu size={20} /></button>
          <p className="ml-auto text-sm text-muted">{who}</p>
          <button onClick={out} className="inline-flex items-center gap-2 rounded-lg border border-line px-3 py-1.5 text-sm text-muted hover:border-danger hover:text-danger"><LogOut size={16} />Log out</button>
        </div>
        <div className="p-5 md:p-8">
          {s.role === 'citizen' && <Citizen s={s} db={db} update={update} tab={tab} />}
          {s.role === 'authority' && <Authority s={s} db={db} update={update} />}
          {s.role === 'government' && (tab === 'overview' ? <Overview db={db} /> : tab === 'types' ? <DocTypes db={db} update={update} /> : <Authorities db={db} update={update} />)}
        </div>
      </div>
    </div>
  );
}

function Citizen({ s, db, update, tab }) {
  const me = db.users.find((u) => u.phone === s.id);
  const mine = db.requests.filter((q) => q.phone === s.id);
  const issuer = (c) => db.authorities.find((a) => a.docType === c);
  const request = (c) => update(api('/requests', { method: 'POST', body: { doc: c } })).catch((e) => alert(e.message));
  const cancel = (id) => update(api(`/requests/${id}`, { method: 'DELETE' })).catch((e) => alert(e.message));
  return (<>
    <h1 className="text-2xl font-semibold tracking-tight">Hello, {me?.name}</h1>
    <p className="mb-6 mt-1 text-sm text-muted">NID {me?.nid}. Phone {me?.phone}.</p>
    {tab === 'request' && <Section title="Request a document"><div className="grid gap-3 p-5 sm:grid-cols-2 lg:grid-cols-3">
      {db.docTypes.map((t) => { const a = issuer(t.code), busy = mine.some((q) => q.doc === t.code && q.status === 'Pending');
        return <button key={t.code} disabled={!a || busy} onClick={() => request(t.code)} className="rounded-xl border border-line bg-bg p-4 text-left transition-colors hover:border-accent disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:border-line">
          <FileCheck2 size={20} className="text-accent" /><p className="mt-2 font-medium">{t.name}</p>
          <p className="text-xs text-muted">{busy ? 'Request pending' : a ? `Issued by ${a.name}` : 'No authority yet'}</p></button>; })}
    </div></Section>}
    {tab === 'docs' && (!mine.length ? <Card><Empty>No requests yet. Choose a document under Request a document.</Empty></Card> :
      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">{mine.map((q) => { const a = issuer(q.doc), ok = q.status === 'Approved'; return (
        <Card key={q.id} className="p-3">
          <DocPreview q={q} />
          <div className="px-2 pb-2">
            <div className="mt-4 flex flex-wrap gap-2"><Badge>{q.doc}</Badge><Status v={q.status} /></div>
            <h3 className="mt-3 text-lg font-semibold tracking-tight">{docName(db, q.doc)}</h3>
            <p className="text-sm text-muted">{a ? `Issued by ${a.name}` : 'Issuing authority removed'}. Requested {q.date}.</p>
            <div className="mt-4 flex gap-2">
              {ok && q.file && <button className={`${btn('primary')} flex-1`} onClick={() => saveBlob(q)}><Download size={16} />Download</button>}
              {!ok && <button className={`${btn('danger')} flex-1`} onClick={() => cancel(q.id)}>Cancel request</button>}
            </div>
          </div>
        </Card>); })}</div>)}
  </>);
}

function DocPreview({ q }) {
  const f = q.file, [url, setUrl] = useState(null);
  useEffect(() => {
    let u, dead = false;
    if (f?.type?.startsWith('image/')) fileBlob(q.id).then((b) => { if (!dead) { u = URL.createObjectURL(b); setUrl(u); } }).catch(() => {});
    return () => { dead = true; if (u) URL.revokeObjectURL(u); };
  }, [q.id, f?.type]);
  return (
    <div className="grid aspect-[4/3] place-items-center overflow-hidden rounded-xl bg-bg text-muted">
      {url ? <img src={url} alt={f.name} className="h-full w-full object-cover" />
        : f ? <div className="px-3 text-center"><FileText size={36} className="mx-auto text-accent" /><p className="mt-2 truncate text-sm">{f.name}</p></div>
        : <div className="text-center"><Clock size={32} className="mx-auto" /><p className="mt-2 text-sm">Awaiting approval</p></div>}
    </div>
  );
}

function Authority({ s, db, update }) {
  const [files, setFiles] = useState({});
  const a = db.authorities[0];
  if (!a) return <Empty>This authority no longer exists.</Empty>;
  const rows = db.requests.filter((q) => q.doc === a.docType);
  const approve = (q) => {
    const f = files[q.id];
    if (!f) return alert('Choose the document file first.');
    const fd = new FormData(); fd.append('file', f);
    update(api(`/authority/requests/${q.id}/approve`, { method: 'POST', body: fd })).catch((e) => alert(e.message));
  };
  return (<>
    <h1 className="mb-6 text-2xl font-semibold tracking-tight">{a.name}</h1>
    <Section title={`${docName(db, a.docType)} requests`}>{!rows.length ? <Empty>No requests yet.</Empty> :
      <Table head={['Citizen', 'NID', 'Phone', 'Status', 'Document']}>{rows.map((q) => { const u = q.user; return (
        <tr key={q.id}><td className={td}>{u?.name}</td><td className={td}>{u?.nid}</td><td className={td}>{q.phone}</td><td className={td}><Status v={q.status} /></td>
          <td className={td}>{q.status === 'Pending' ? <div className="flex flex-wrap items-center gap-2">
            <input type="file" aria-label="Document file" className="max-w-52 text-xs text-muted file:mr-2 file:rounded-md file:border-0 file:bg-raised file:px-3 file:py-1.5 file:text-text" onChange={(e) => setFiles({ ...files, [q.id]: e.target.files[0] })} />
            <button className={sm('primary')} onClick={() => approve(q)}>Approve and upload</button></div> : <span className="text-muted">Uploaded (encrypted)</span>}</td></tr>); })}</Table>}</Section>
  </>);
}

function Overview({ db }) {
  const stats = [['Citizens', db.users.length, Users], ['Document types', db.docTypes.length, Layers], ['Authorities', db.authorities.length, Building2],
    ['Requests', db.requests.length, FileText], ['Pending', db.requests.filter((q) => q.status === 'Pending').length, Clock]];
  return (<><h1 className="mb-6 text-2xl font-semibold tracking-tight">Overview</h1>
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{stats.map(([k, v, I]) => <Card key={k} className="p-5">
      <div className="flex items-center justify-between"><p className="text-sm text-muted">{k}</p><I size={18} className="text-accent" /></div><p className="mt-3 text-3xl font-semibold tracking-tight">{v}</p></Card>)}</div></>);
}

const RowActions = ({ onEdit, onDel }) => <div className="flex gap-2"><button className={sm('secondary')} onClick={onEdit}><Pencil size={14} />Edit</button><button className={sm('danger')} onClick={onDel}><Trash2 size={14} />Delete</button></div>;

function DocTypes({ db, update }) {
  const [f, setF] = useState({ code: '', name: '' }), [edit, setEdit] = useState(null), [err, setErr] = useState('');
  const reset = () => { setF({ code: '', name: '' }); setEdit(null); setErr(''); };
  const submit = async (e) => {
    e.preventDefault();
    try {
      if (edit) await update(api(`/admin/doc-types/${f.id}`, { method: 'PUT', body: { name: f.name } }));
      else await update(api('/admin/doc-types', { method: 'POST', body: { code: f.code, name: f.name } }));
      reset();
    } catch (x) { setErr(x.message); }
  };
  const del = (t) => update(api(`/admin/doc-types/${t.id}`, { method: 'DELETE' })).then(() => setErr('')).catch((x) => setErr(x.message));
  return (<>
    <h1 className="mb-6 text-2xl font-semibold tracking-tight">Document types</h1>
    <Section title={edit ? `Edit ${edit}` : 'Add a document type'}><form onSubmit={submit} className="p-5">
      <div className="grid gap-4 sm:grid-cols-[1fr_2fr]"><Field id="dc" label="Code" required disabled={!!edit} value={f.code} onChange={(e) => setF({ ...f, code: e.target.value })} /><Field id="dn" label="Name" required value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></div>
      <Err>{err}</Err><div className="mt-4 flex gap-2"><button className={btn()}>{edit ? 'Save' : 'Add document type'}</button>{edit && <button type="button" className={btn('secondary')} onClick={reset}>Cancel</button>}</div></form></Section>
    <Section title="All document types">{!db.docTypes.length ? <Empty>No document types yet. Add one above.</Empty> :
      <Table head={['Code', 'Name', '']}>{db.docTypes.map((t) => <tr key={t.code}><td className={`${td} font-mono text-accent`}>{t.code}</td><td className={td}>{t.name}</td>
        <td className={td}><RowActions onEdit={() => { setEdit(t.code); setF(t); setErr(''); }} onDel={() => del(t)} /></td></tr>)}</Table>}</Section>
  </>);
}

function Authorities({ db, update }) {
  const blank = { name: '', code: '', docType: db.docTypes[0]?.code || '' };
  const [f, setF] = useState(blank), [edit, setEdit] = useState(null), [err, setErr] = useState('');
  const reset = () => { setF(blank); setEdit(null); setErr(''); };
  const submit = async (e) => {
    e.preventDefault();
    const body = { name: f.name, code: f.code, docType: f.docType };
    try {
      await update(edit ? api(`/admin/authorities/${f.id}`, { method: 'PUT', body }) : api('/admin/authorities', { method: 'POST', body }));
      reset();
    } catch (x) { setErr(x.message); }
  };
  const del = (a) => update(api(`/admin/authorities/${a.id}`, { method: 'DELETE' })).catch((x) => setErr(x.message));
  return (<>
    <h1 className="mb-6 text-2xl font-semibold tracking-tight">Authorities</h1>
    <Section title={edit ? `Edit ${edit}` : 'Add an authority'}><form onSubmit={submit} className="p-5">
      <div className="grid gap-4 sm:grid-cols-3"><Field id="an" label="Name" required value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /><Field id="ac" label="Login code" required value={f.code} onChange={(e) => setF({ ...f, code: e.target.value })} />
        <div><label htmlFor="at" className="text-sm font-medium">Issues</label><select id="at" required className={`mt-1 ${inp}`} value={f.docType} onChange={(e) => setF({ ...f, docType: e.target.value })}>{db.docTypes.map((t) => <option key={t.code} value={t.code}>{t.name}</option>)}</select></div></div>
      <Err>{err}</Err><div className="mt-4 flex gap-2"><button className={btn()} disabled={!db.docTypes.length}>{edit ? 'Save' : 'Add authority'}</button>{edit && <button type="button" className={btn('secondary')} onClick={reset}>Cancel</button>}</div></form></Section>
    <Section title="All authorities">{!db.authorities.length ? <Empty>No authorities yet. Add one above.</Empty> :
      <Table head={['Name', 'Code', 'Issues', '']}>{db.authorities.map((a) => <tr key={a.code}><td className={td}>{a.name}</td><td className={`${td} font-mono text-accent`}>{a.code}</td><td className={td}>{docName(db, a.docType)}</td>
        <td className={td}><RowActions onEdit={() => { setEdit(a.code); setF(a); setErr(''); }} onDel={() => del(a)} /></td></tr>)}</Table>}</Section>
  </>);
}
