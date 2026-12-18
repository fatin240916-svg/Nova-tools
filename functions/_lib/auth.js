// Autentikasi untuk Cloudflare Pages Functions (Web Crypto, tanpa node:crypto).
const enc = new TextEncoder();
const dec = new TextDecoder();

export const b64u = {
  enc(bytes) {
    let s = '';
    new Uint8Array(bytes).forEach((b) => (s += String.fromCharCode(b)));
    return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  },
  dec(str) {
    const s = str.replace(/-/g, '+').replace(/_/g, '/');
    const bin = atob(s + '='.repeat((4 - (s.length % 4)) % 4));
    return Uint8Array.from(bin, (c) => c.charCodeAt(0));
  },
};
const hex = (buf) => [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');

const secretOf = (env) => {
  const s = (env && env.AUTH_SECRET) || '';
  if (s.length < 16) throw new Error('AUTH_SECRET belum diisi (minimal 16 karakter).');
  return s;
};
export const hasSecret = (env) => ((env && env.AUTH_SECRET) || '').length >= 16;

async function hmac(env, data) {
  const key = await crypto.subtle.importKey('raw', enc.encode(secretOf(env)), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return b64u.enc(await crypto.subtle.sign('HMAC', key, enc.encode(data)));
}

export function getUsers(env) {
  const raw = (env && env.USERS) || '';
  const map = {};
  raw.split(',').forEach((p) => {
    const i = p.indexOf(':');
    if (i > 0) map[p.slice(0, i).trim().toLowerCase()] = p.slice(i + 1);
  });
  return map;
}

export async function safeEqual(a, b) {
  const x = new Uint8Array(await crypto.subtle.digest('SHA-256', enc.encode(String(a))));
  const y = new Uint8Array(await crypto.subtle.digest('SHA-256', enc.encode(String(b))));
  let d = 0;
  for (let i = 0; i < x.length; i++) d |= x[i] ^ y[i];
  return d === 0;
}

export async function sign(env, user) {
  const p = b64u.enc(enc.encode(JSON.stringify({ u: user, e: Date.now() + 7 * 864e5 })));
  return p + '.' + (await hmac(env, p));
}

export async function verify(env, token) {
  if (!token || !token.includes('.') || !hasSecret(env)) return null;
  const [p, s] = token.split('.');
  if (!(await safeEqual(s, await hmac(env, p)))) return null;
  try {
    const d = JSON.parse(dec.decode(b64u.dec(p)));
    return d.e > Date.now() ? d.u : null;
  } catch { return null; }
}

// Token dari header Authorization atau query ?t= (untuk tombol download)
export async function authUser(request, env) {
  const h = request.headers.get('authorization') || '';
  const t = h.startsWith('Bearer ') ? h.slice(7) : new URL(request.url).searchParams.get('t') || '';
  return verify(env, t);
}

export const json = (obj, status = 200) =>
  new Response(JSON.stringify(obj), { status, headers: { 'content-type': 'application/json; charset=utf-8' } });

// Mengembalikan nama user, atau Response 401 jika belum login.
export async function guard(request, env) {
  const u = await authUser(request, env);
  return u ? { user: u } : { fail: json({ error: 'Belum login atau sesi habis.' }, 401) };
}

// Password akun daftar disimpan sebagai hash PBKDF2, bukan teks asli.
export async function hashPassword(pw, salt) {
  if (!salt) salt = hex(crypto.getRandomValues(new Uint8Array(16)));
  const key = await crypto.subtle.importKey('raw', enc.encode(String(pw)), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: enc.encode(salt), iterations: 100000 }, key, 256);
  return { salt, hash: hex(bits) };
}
