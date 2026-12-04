// One account for app.cakesandcore.com and cakesandcore.com. The account lives here; the website is
// told who you are with a short-lived token signed with CC_SSO_SECRET (the same secret is saved in the
// website's admin). Without the secret this is off and each site behaves on its own.
import crypto from 'crypto';

const secret = () => (process.env.CC_SSO_SECRET || '').trim();
export const ssoOn = () => secret().length >= 32;
export const siteUrl = () => (process.env.SITE_URL || 'https://cakesandcore.com').trim().replace(/\/+$/, '');
const mac = (body) => crypto.createHmac('sha256', secret()).update(body).digest('base64url');

export function signToken(purpose, data = {}, seconds = 90) {
  const body = Buffer.from(JSON.stringify({ ...data, p: purpose, exp: Math.floor(Date.now() / 1000) + seconds, jti: crypto.randomBytes(16).toString('hex') })).toString('base64url');
  return `${body}.${mac(body)}`;
}
export function readToken(purpose, token) {
  if (!ssoOn()) return null;
  const [body, sig] = String(token || '').split('.'); if (!body || !sig) return null;
  const a = Buffer.from(mac(body)), b = Buffer.from(sig); if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  try { const d = JSON.parse(Buffer.from(body, 'base64url').toString()); return d.p === purpose && d.exp > Date.now() / 1000 ? d : null; } catch { return null; }
}

// Only paths on this app: "/x", never "//host", "/\host" or a full address.
export const safePath = (v) => { const s = String(v || ''); return /^\/(?![\/\\])[^\\\u0000-\u001f]*$/.test(s) ? s : ''; };

// Where the browser goes after signing in. With one account on, it passes through the website so both are signed in.
export function afterAuth(origin, path) {
  if (!ssoOn() || path.startsWith('/sso')) return path;
  return `${siteUrl()}/?cc_signin=1&to=${encodeURIComponent(origin + path)}`;
}
export const afterSignOut = (uid) => (ssoOn() ? `${siteUrl()}/?cc_signout=${encodeURIComponent(signToken('signout-site', { uid }))}` : '/');
