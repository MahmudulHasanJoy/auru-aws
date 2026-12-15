// All data now comes from the Express API (proxied through Next.js at /api).
export const getSession = () => { try { return JSON.parse(sessionStorage.getItem('aura_s')); } catch { return null; } };
export const setSession = (s) => (s ? sessionStorage.setItem('aura_s', JSON.stringify(s)) : sessionStorage.removeItem('aura_s'));
export const docName = (db, code) => db.docTypes.find((d) => d.code === code)?.name || code;

const authHeader = () => { const s = getSession(); return s?.token ? { Authorization: `Bearer ${s.token}` } : {}; };

export async function api(path, { method = 'GET', body } = {}) {
  const headers = authHeader();
  let payload = body;
  if (body && !(body instanceof FormData)) { headers['Content-Type'] = 'application/json'; payload = JSON.stringify(body); }
  const res = await fetch(`/api${path}`, { method, headers, body: payload });
  const data = res.headers.get('content-type')?.includes('json') ? await res.json() : null;
  if (!res.ok) throw new Error(data?.error || 'Something went wrong. Please try again.');
  return data;
}

// Decrypted document bytes for a request, for previews and downloads.
export async function fileBlob(id) {
  const res = await fetch(`/api/requests/${id}/file`, { headers: authHeader() });
  if (!res.ok) throw new Error('Could not open the document.');
  return res.blob();
}
export async function saveBlob(q) {
  try {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(await fileBlob(q.id));
    a.download = q.file.name; a.click(); URL.revokeObjectURL(a.href);
  } catch (e) { alert(e.message); }
}
