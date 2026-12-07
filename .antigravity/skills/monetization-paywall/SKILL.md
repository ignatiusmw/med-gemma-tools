---
name: monetization-paywall
description: Implements Stripe Payment Link verification, Cloudflare Worker HMAC licensing, quota metering, and high-converting upgrade modals
---

# Monetization & Paywall Pattern

1. User clicks **Unlock Pro** -> opens Stripe Payment Link (`https://buy.stripe.com/...`).
2. Stripe redirects post-checkout to `https://your-domain.pages.dev/?session_id={CHECKOUT_SESSION_ID}`.
3. Frontend sends `GET /api/verify?session_id=...` to `worker/license-gate.js`.
4. Worker verifies `payment_status === 'paid'` against Stripe API, signs `{ email, tier, issuedAt }` with HMAC-SHA256, stores key in `LICENSES_KV`, and returns `{ licenseKey }`.
5. Frontend saves `licenseKey` in `localStorage` and unlocks all Pro submodules immediately.
