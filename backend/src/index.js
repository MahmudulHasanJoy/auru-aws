import express from 'express';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import multer from 'multer';
import crypto from 'node:crypto';
import { PrismaClient } from '@prisma/client';

const { JWT_SECRET, DOC_KEY, DATABASE_URL, PORT = 4000 } = process.env;
const KEY = Buffer.from(DOC_KEY || '', 'hex');
if (!JWT_SECRET || !DATABASE_URL || KEY.length !== 32) {
  console.error('Set DATABASE_URL, JWT_SECRET and DOC_KEY (64 hex characters) in the environment.');
  process.exit(1);
}

const prisma = new PrismaClient();
const app = express();
app.use(express.json());
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 10 * 1024 * 1024 } });

const OTP = '1234'; // mock OTP for every phone number
const DEFAULT_HASH = bcrypt.hashSync('1234', 10); // default password for every role
const fail = (status, message) => Object.assign(new Error(message), { status });
const wrap = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

// ---------- helpers ----------
const encrypt = (buf) => {
  const iv = crypto.randomBytes(12), c = crypto.createCipheriv('aes-256-gcm', KEY, iv);
  const data = Buffer.concat([c.update(buf), c.final()]);
  return { iv, data, authTag: c.getAuthTag() };
};
const decrypt = (d) => {
  const c = crypto.createDecipheriv('aes-256-gcm', KEY, Buffer.from(d.iv));
  c.setAuthTag(Buffer.from(d.authTag));
  return Buffer.concat([c.update(Buffer.from(d.data)), c.final()]);
};
const auth = (role) => (req, _res, next) => {
  try {
    const p = jwt.verify((req.headers.authorization || '').replace('Bearer ', ''), JWT_SECRET);
    if (role && p.role !== role) throw new Error('role');
    req.auth = p; next();
  } catch { next(fail(401, 'Please log in again.')); }
};
const token = (role, sub) => jwt.sign({ role, sub }, JWT_SECRET, { expiresIn: '12h' });

const reqInclude = { docType: true, user: true, document: { select: { fileName: true, mimeType: true } } };
const reqOut = (q) => ({
  id: q.id, doc: q.docType.code, status: q.status === 'APPROVED' ? 'Approved' : 'Pending', date: q.createdAt.toISOString().slice(0, 10),
  phone: q.user.phone, user: { name: q.user.name, nid: q.user.nid, phone: q.user.phone },
  file: q.document ? { name: q.document.fileName, type: q.document.mimeType } : null,
});
const typeOut = ({ id, code, name }) => ({ id, code, name });
const authOut = (a) => ({ id: a.id, name: a.name, code: a.code, docType: a.docType.code });
const catalog = async () => {
  const [t, a] = await Promise.all([
    prisma.docType.findMany({ orderBy: { createdAt: 'asc' } }),
    prisma.authority.findMany({ include: { docType: true }, orderBy: { createdAt: 'asc' } }),
  ]);
  return { docTypes: t.map(typeOut), authorities: a.map(authOut), _a: a };
};

// ---------- public + auth ----------
app.get('/api/health', (_q, res) => res.json({ ok: true }));
app.get('/api/public/catalog', wrap(async (_q, res) => { const { _a, ...c } = await catalog(); res.json(c); }));

app.post('/api/auth/login', wrap(async (req, res) => {
  const { role, username = '', password = '' } = req.body;
  const u = String(username).trim();
  let acc, name, id;
  if (role === 'government') { acc = await prisma.admin.findUnique({ where: { username: u } }); name = 'Government'; id = u; }
  else if (role === 'authority') { acc = await prisma.authority.findUnique({ where: { code: u.toUpperCase() } }); name = acc?.name; id = acc?.code; }
  else if (role === 'citizen') { acc = await prisma.user.findUnique({ where: { phone: u } }); name = acc?.name; id = acc?.phone; }
  if (!acc || !(await bcrypt.compare(String(password), acc.passwordHash))) throw fail(401, 'Wrong username or password for this login type.');
  res.json({ token: token(role, acc.id), role, id, name });
}));

app.post('/api/auth/otp/send', wrap(async (req, res) => {
  const phone = String(req.body.phone || '');
  if (!/^\d{10,15}$/.test(phone)) throw fail(400, 'Enter a phone number with digits only.');
  if (await prisma.user.findUnique({ where: { phone } })) throw fail(409, 'This phone number already has an account.');
  res.json({ ok: true });
}));
app.post('/api/auth/otp/verify', (req, res, next) => (req.body.otp === OTP ? res.json({ ok: true }) : next(fail(400, 'Wrong code. Try again.'))));
app.post('/api/auth/signup', wrap(async (req, res) => {
  const { phone = '', otp, name = '', nid = '' } = req.body;
  if (otp !== OTP) throw fail(400, 'Wrong code. Try again.');
  if (!/^\d{10,15}$/.test(phone) || !String(name).trim() || !String(nid).trim()) throw fail(400, 'Phone, name and NID are required.');
  const u = await prisma.user.create({ data: { phone, name: String(name).trim(), nid: String(nid).trim(), passwordHash: DEFAULT_HASH } });
  res.json({ token: token('citizen', u.id), role: 'citizen', id: u.phone, name: u.name });
}));

// ---------- dashboard data (shape depends on the role) ----------
app.get('/api/bootstrap', auth(), wrap(async (req, res) => {
  const { role, sub } = req.auth;
  const { _a, ...base } = await catalog();
  if (role === 'citizen') {
    const me = await prisma.user.findUnique({ where: { id: sub } });
    if (!me) throw fail(401, 'Please log in again.');
    const rs = await prisma.request.findMany({ where: { userId: sub }, include: reqInclude, orderBy: { createdAt: 'desc' } });
    return res.json({ ...base, users: [{ name: me.name, nid: me.nid, phone: me.phone }], requests: rs.map(reqOut) });
  }
  if (role === 'authority') {
    const a = _a.find((x) => x.id === sub);
    if (!a) return res.json({ ...base, authorities: [], users: [], requests: [] });
    const rs = await prisma.request.findMany({ where: { docTypeId: a.docTypeId }, include: reqInclude, orderBy: { createdAt: 'desc' } });
    return res.json({ ...base, authorities: [authOut(a)], users: [], requests: rs.map(reqOut) });
  }
  const [users, rs] = await Promise.all([prisma.user.count(), prisma.request.findMany({ select: { status: true } })]);
  res.json({ ...base, users: Array(users).fill(0), requests: rs.map((r) => ({ status: r.status === 'APPROVED' ? 'Approved' : 'Pending' })) });
}));

// ---------- citizen ----------
app.post('/api/requests', auth('citizen'), wrap(async (req, res) => {
  const t = await prisma.docType.findUnique({ where: { code: String(req.body.doc || '') } });
  if (!t) throw fail(404, 'Unknown document type.');
  if (!(await prisma.authority.findFirst({ where: { docTypeId: t.id } }))) throw fail(400, 'No authority issues this document yet.');
  if (await prisma.request.findFirst({ where: { userId: req.auth.sub, docTypeId: t.id, status: 'PENDING' } })) throw fail(409, 'You already have a pending request for this document.');
  await prisma.request.create({ data: { userId: req.auth.sub, docTypeId: t.id } });
  res.json({ ok: true });
}));
app.delete('/api/requests/:id', auth('citizen'), wrap(async (req, res) => {
  const r = await prisma.request.deleteMany({ where: { id: req.params.id, userId: req.auth.sub, status: 'PENDING' } });
  if (!r.count) throw fail(404, 'Pending request not found.');
  res.json({ ok: true });
}));
app.get('/api/requests/:id/file', auth('citizen'), wrap(async (req, res) => {
  const d = await prisma.document.findFirst({ where: { requestId: req.params.id, request: { userId: req.auth.sub } } });
  if (!d) throw fail(404, 'Document not found.');
  res.type(d.mimeType || 'application/octet-stream').send(decrypt(d));
}));

// ---------- authority ----------
app.post('/api/authority/requests/:id/approve', auth('authority'), upload.single('file'), wrap(async (req, res) => {
  const a = await prisma.authority.findUnique({ where: { id: req.auth.sub } });
  if (!a) throw fail(404, 'Authority not found.');
  if (!req.file) throw fail(400, 'Choose the document file first.');
  const q = await prisma.request.findFirst({ where: { id: req.params.id, docTypeId: a.docTypeId, status: 'PENDING' } });
  if (!q) throw fail(404, 'Pending request not found.');
  await prisma.request.update({
    where: { id: q.id },
    data: { status: 'APPROVED', document: { create: { fileName: req.file.originalname, mimeType: req.file.mimetype, ...encrypt(req.file.buffer) } } },
  });
  res.json({ ok: true });
}));

// ---------- government (admin) ----------
const gov = auth('government');
const codeOf = (v) => String(v || '').trim().toUpperCase();

app.post('/api/admin/doc-types', gov, wrap(async (req, res) => {
  const code = codeOf(req.body.code), name = String(req.body.name || '').trim();
  if (!/^[A-Z0-9]{2,6}$/.test(code)) throw fail(400, 'Code must be 2 to 6 letters or digits.');
  if (!name) throw fail(400, 'Name is required.');
  res.json(typeOut(await prisma.docType.create({ data: { code, name } })));
}));
app.put('/api/admin/doc-types/:id', gov, wrap(async (req, res) => {
  const name = String(req.body.name || '').trim();
  if (!name) throw fail(400, 'Name is required.');
  res.json(typeOut(await prisma.docType.update({ where: { id: req.params.id }, data: { name } })));
}));
app.delete('/api/admin/doc-types/:id', gov, wrap(async (req, res) => {
  const t = await prisma.docType.findUnique({ where: { id: req.params.id }, include: { _count: { select: { authorities: true, requests: true } } } });
  if (!t) throw fail(404, 'Document type not found.');
  if (t._count.authorities || t._count.requests) throw fail(400, `${t.code} is used by an authority or a request and cannot be deleted.`);
  await prisma.docType.delete({ where: { id: t.id } });
  res.json({ ok: true });
}));

const authorityData = async (b) => {
  const code = codeOf(b.code), name = String(b.name || '').trim();
  if (code === 'ADMIN' || /^\d+$/.test(code) || !code) throw fail(400, 'Choose a different code.');
  if (!name) throw fail(400, 'Name is required.');
  const t = await prisma.docType.findUnique({ where: { code: String(b.docType || '') } });
  if (!t) throw fail(400, 'Choose a document type.');
  return { code, name, docTypeId: t.id };
};
app.post('/api/admin/authorities', gov, wrap(async (req, res) => {
  const a = await prisma.authority.create({ data: { ...(await authorityData(req.body)), passwordHash: DEFAULT_HASH }, include: { docType: true } });
  res.json(authOut(a));
}));
app.put('/api/admin/authorities/:id', gov, wrap(async (req, res) => {
  const a = await prisma.authority.update({ where: { id: req.params.id }, data: await authorityData(req.body), include: { docType: true } });
  res.json(authOut(a));
}));
app.delete('/api/admin/authorities/:id', gov, wrap(async (req, res) => {
  await prisma.authority.delete({ where: { id: req.params.id } });
  res.json({ ok: true });
}));

// ---------- errors ----------
app.use((err, _req, res, _next) => {
  const status = err.status || (err.code === 'P2002' ? 409 : err.code === 'P2025' ? 404 : err.code === 'LIMIT_FILE_SIZE' ? 413 : 500);
  if (status === 500) console.error(err);
  const msg = { P2002: 'That code is already used.', P2025: 'Not found.', LIMIT_FILE_SIZE: 'File is larger than 10 MB.' }[err.code];
  res.status(status).json({ error: status === 500 ? 'Server error.' : err.status ? err.message : msg || err.message });
});

app.listen(PORT, () => console.log(`Aura API listening on ${PORT}`));
