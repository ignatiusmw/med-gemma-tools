const enc = new TextEncoder();
const dec = new TextDecoder();
const SESSION_ID_RE = /^cs_[a-zA-Z0-9_]+$/;
const VALID_TIERS = new Set(['pro_lifetime', 'bill_audit']);

export default {
  async fetch(request, env) {
    const cors = buildCorsHeaders(request, env);

    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: cors });
    }
    if (request.method !== 'GET') {
      return jsonResponse({ error: 'Method not allowed' }, 405, { ...cors, Allow: 'GET, OPTIONS' });
    }

    const url = new URL(request.url);

    if (url.pathname === '/api/verify') {
      return handleVerify(url, env, cors);
    }
    if (url.pathname === '/api/check') {
      return handleCheck(url, env, cors);
    }

    return jsonResponse({ error: 'Not found' }, 404, cors);
  }
};

async function handleVerify(url, env, cors) {
  const sessionId = url.searchParams.get('session_id') || '';
  if (!SESSION_ID_RE.test(sessionId)) {
    return jsonResponse({ error: 'Invalid session_id' }, 400, cors);
  }

  const cachedKey = env.LICENSES_KV ? await env.LICENSES_KV.get(sessionId) : null;
  if (cachedKey) {
    const cachedData = await verifyAndDecodeLicense(cachedKey, env.HMAC_SECRET);
    if (cachedData) {
      return jsonResponse({
        ok: true,
        licenseKey: cachedKey,
        tier: cachedData.tier || 'pro_lifetime'
      }, 200, cors);
    }
  }

  const stripeRes = await fetch(`https://api.stripe.com/v1/checkout/sessions/${encodeURIComponent(sessionId)}`, {
    headers: { Authorization: `Bearer ${env.STRIPE_SECRET_KEY}` }
  });
  const session = stripeRes.ok ? await stripeRes.json().catch(() => null) : null;
  if (!stripeRes.ok || !session || session.payment_status !== 'paid') {
    return jsonResponse({ error: 'Payment not completed' }, 402, cors);
  }

  const tier = resolveTier(session, env);
  const payloadObj = {
    email: session.customer_details?.email || 'customer',
    tier,
    sid: sessionId,
    iat: Date.now()
  };
  const payloadB64 = toBase64Url(enc.encode(JSON.stringify(payloadObj)));
  const sig = await signHmac(payloadB64, env.HMAC_SECRET);
  const licenseKey = `${payloadB64}.${sig}`;

  if (env.LICENSES_KV) {
    await env.LICENSES_KV.put(sessionId, licenseKey);
  }

  return jsonResponse({ ok: true, licenseKey, tier }, 200, cors);
}

async function handleCheck(url, env, cors) {
  const key = (url.searchParams.get('key') || '').trim();
  const parsed = await verifyAndDecodeLicense(key, env.HMAC_SECRET);
  if (!parsed) {
    return jsonResponse({ valid: false }, 401, cors);
  }
  return jsonResponse({
    valid: true,
    tier: parsed.tier || 'pro_lifetime',
    data: parsed
  }, 200, cors);
}

function resolveTier(session, env) {
  const explicit = session.metadata?.tier;
  if (VALID_TIERS.has(explicit)) {
    return explicit;
  }
  const minProCents = Number(env.PRO_MIN_AMOUNT_CENTS || 2900);
  const amountTotal = Number(session.amount_total || 0);
  return amountTotal >= minProCents ? 'pro_lifetime' : 'bill_audit';
}

function buildCorsHeaders(request, env) {
  const rawAllowed = (env.ALLOWED_ORIGIN || '*').trim();
  const headers = {
    'Access-Control-Allow-Methods': 'GET, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Content-Type': 'application/json',
    'Cache-Control': 'no-store'
  };

  if (rawAllowed === '*') {
    headers['Access-Control-Allow-Origin'] = '*';
    return headers;
  }

  const allowedList = rawAllowed.split(',').map((origin) => origin.trim()).filter(Boolean);
  const reqOrigin = request.headers.get('Origin');
  headers['Access-Control-Allow-Origin'] = (reqOrigin && allowedList.includes(reqOrigin))
    ? reqOrigin
    : (allowedList[0] || '*');
  headers['Vary'] = 'Origin';
  return headers;
}

function jsonResponse(body, status, headers) {
  return new Response(JSON.stringify(body), { status, headers });
}

async function importHmacKey(secret, usages) {
  return crypto.subtle.importKey(
    'raw',
    enc.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    usages
  );
}

async function signHmac(message, secret) {
  if (!secret) throw new Error('Missing HMAC_SECRET');
  const key = await importHmacKey(secret, ['sign']);
  const sigBuf = await crypto.subtle.sign('HMAC', key, enc.encode(message));
  return toBase64Url(new Uint8Array(sigBuf));
}

async function verifyHmac(message, sigB64, secret) {
  if (!secret || !sigB64) return false;
  const sigBytes = fromBase64Url(sigB64);
  if (!sigBytes) return false;
  const key = await importHmacKey(secret, ['verify']);
  return crypto.subtle.verify('HMAC', key, sigBytes, enc.encode(message));
}

async function verifyAndDecodeLicense(keyStr, secret) {
  if (!keyStr) return null;
  const parts = keyStr.split('.');
  if (parts.length !== 2 || !parts[0] || !parts[1]) return null;
  const [payloadB64, sigB64] = parts;
  const valid = await verifyHmac(payloadB64, sigB64, secret);
  if (!valid) return null;
  const bytes = fromBase64Url(payloadB64);
  if (!bytes) return null;
  try {
    const parsed = JSON.parse(dec.decode(bytes));
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

function toBase64Url(bytes) {
  let bin = '';
  for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function fromBase64Url(str) {
  if (!/^[A-Za-z0-9_-]+$/.test(str)) return null;
  const pad = (4 - (str.length % 4)) % 4;
  const b64 = str.replace(/-/g, '+').replace(/_/g, '/') + '='.repeat(pad);
  try {
    const bin = atob(b64);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return bytes;
  } catch {
    return null;
  }
}

