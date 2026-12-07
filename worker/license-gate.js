export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const cors = {
      'Access-Control-Allow-Origin': env.ALLOWED_ORIGIN || '*',
      'Access-Control-Allow-Methods': 'GET, OPTIONS',
      'Content-Type': 'application/json'
    };
    if (request.method === 'OPTIONS') return new Response(null, { headers: cors });

    if (url.pathname === '/api/verify') {
      const sessionId = url.searchParams.get('session_id');
      if (!sessionId || !sessionId.startsWith('cs_')) {
        return new Response(JSON.stringify({ error: 'Invalid session_id' }), { status: 400, headers: cors });
      }
      const stripeRes = await fetch(`https://api.stripe.com/v1/checkout/sessions/${sessionId}`, {
        headers: { Authorization: `Bearer ${env.STRIPE_SECRET_KEY}` }
      });
      const session = await stripeRes.json();
      if (!stripeRes.ok || session.payment_status !== 'paid') {
        return new Response(JSON.stringify({ error: 'Payment not completed' }), { status: 402, headers: cors });
      }
      const payload = btoa(JSON.stringify({
        email: session.customer_details?.email || 'pro-user',
        tier: 'pro_lifetime',
        sid: sessionId,
        iat: Date.now()
      }));
      const sig = await signHmac(payload, env.HMAC_SECRET);
      const licenseKey = `${payload}.${sig}`;
      await env.LICENSES_KV.put(sessionId, licenseKey);
      return new Response(JSON.stringify({ ok: true, licenseKey, tier: 'pro_lifetime' }), { headers: cors });
    }

    if (url.pathname === '/api/check') {
      const key = url.searchParams.get('key') || '';
      const [payload, sig] = key.split('.');
      if (!payload || !sig) return new Response(JSON.stringify({ valid: false }), { status: 401, headers: cors });
      const expected = await signHmac(payload, env.HMAC_SECRET);
      const valid = sig === expected;
      return new Response(JSON.stringify({ valid, data: valid ? JSON.parse(atob(payload)) : null }), { headers: cors });
    }

    return new Response(JSON.stringify({ error: 'Not found' }), { status: 404, headers: cors });
  }
};

async function signHmac(message, secret) {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey('raw', enc.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const sigBuf = await crypto.subtle.sign('HMAC', key, enc.encode(message));
  return btoa(String.fromCharCode(...new Uint8Array(sigBuf))).replace(/=+$/, '');
}
