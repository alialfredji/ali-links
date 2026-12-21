/**
 * Second lock for production: check the token Cloudflare Access signs for
 * every request (Cf-Access-Jwt-Assertion). A request that reaches the port
 * another way, without a valid token, is refused.
 *
 * Env: ACCESS_TEAM_DOMAIN (e.g. alfredji.cloudflareaccess.com),
 *      ACCESS_AUD (the Access application's audience tag),
 *      ACCESS_EMAILS (optional, comma separated allowlist).
 */
import crypto from 'node:crypto';

export function accessConfig(env = process.env) {
  const team = String(env.ACCESS_TEAM_DOMAIN || '')
    .replace(/^https?:\/\//, '')
    .replace(/\/$/, '');
  const aud = String(env.ACCESS_AUD || '').trim();
  if (!team || !aud) return null;
  const emails = String(env.ACCESS_EMAILS || '')
    .split(',')
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
  return { team, aud, emails, issuer: `https://${team}` };
}

const b64 = (s) => Buffer.from(s, 'base64url');

export function createAccessCheck(conf, { fetchImpl = fetch } = {}) {
  let keys = new Map();
  let fetchedAt = 0;

  async function loadKeys(force = false) {
    const age = Date.now() - fetchedAt;
    // Unknown key ids refetch at most once a minute.
    if (keys.size && age < (force ? 60 * 1000 : 60 * 60 * 1000)) return;
    const res = await fetchImpl(`${conf.issuer}/cdn-cgi/access/certs`);
    if (!res.ok) throw new Error('Could not load the Access signing keys.');
    const { keys: list = [] } = await res.json();
    keys = new Map(
      list.map((jwk) => [
        jwk.kid,
        crypto.createPublicKey({ key: jwk, format: 'jwk' }),
      ]),
    );
    fetchedAt = Date.now();
  }

  /** Returns the email on success, throws on any problem. */
  return async function check(token) {
    if (!token) throw new Error('No Access token.');
    const [h, p, sig] = String(token).split('.');
    if (!h || !p || !sig) throw new Error('Bad token.');
    const header = JSON.parse(b64(h).toString('utf8'));
    if (header.alg !== 'RS256') throw new Error('Bad token algorithm.');
    if (!keys.has(header.kid)) await loadKeys(true);
    else await loadKeys();
    const key = keys.get(header.kid);
    if (!key) throw new Error('Unknown signing key.');
    const ok = crypto.verify(
      'RSA-SHA256',
      Buffer.from(`${h}.${p}`),
      key,
      b64(sig),
    );
    if (!ok) throw new Error('Bad signature.');
    const claims = JSON.parse(b64(p).toString('utf8'));
    const now = Date.now() / 1000;
    if (claims.iss !== conf.issuer) throw new Error('Wrong issuer.');
    const aud = Array.isArray(claims.aud) ? claims.aud : [claims.aud];
    if (!aud.includes(conf.aud)) throw new Error('Wrong audience.');
    if (!(claims.exp > now) || (claims.nbf && claims.nbf > now + 60))
      throw new Error('Token expired.');
    const email = String(claims.email || '').toLowerCase();
    if (conf.emails.length && !conf.emails.includes(email))
      throw new Error('This email is not allowed.');
    return email;
  };
}
