---
description: Deploy Cloudflare Worker license gate and Cloudflare Pages frontend at $0/month
---

# Workflow: `/deploy-zero-cost`
1. Create Cloudflare KV namespace `LICENSES_KV` and set Worker secrets: `STRIPE_SECRET_KEY` and `HMAC_SECRET`.
2. Deploy `worker/license-gate.js` to Cloudflare Workers.
3. Set Stripe Payment Link redirect URL to `https://<your-domain>.pages.dev/?session_id={CHECKOUT_SESSION_ID}`.
4. Deploy root directory to Cloudflare Pages (Build command: none, Output directory: `/`) with `_headers` enabled.
