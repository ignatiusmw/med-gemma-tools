# Execution Plan — Consumer Health Bench

## Phase 1: Infrastructure & Paywall (Day 1)
- [ ] Create Cloudflare KV namespace `LICENSES_KV` and update `worker/wrangler.toml`.
- [ ] Set Worker secrets: `STRIPE_SECRET_KEY` and `HMAC_SECRET`.
- [ ] Deploy `worker/license-gate.js` via `wrangler deploy`.
- [ ] Create 2 Stripe Payment Links ($29 Pro Lifetime, $9.99 Single Bill Audit) with redirect URL `https://<your-domain>.pages.dev/?session_id={CHECKOUT_SESSION_ID}`.
- [ ] Paste live Worker URL and Stripe links into `index.html`.

## Phase 2: Antigravity QA & Privacy Audit (Day 2)
- [ ] Run `/audit-conversion-and-privacy` in Antigravity Browser Agent.
- [ ] Verify 0 outbound PHI requests across all 6 submodules.
- [ ] Verify `?pro_token=true` and `?session_id=fake` cannot bypass the paywall.
- [ ] Verify `@media print` layouts for Dispute Letter, Clinician Brief, and Med Schedule.

## Phase 3: Zero-Cost Launch & Distribution (Days 3–7)
- [ ] Connect `ignatiusmw/med-gemma-tools` to Cloudflare Pages (no build command, output `/`).
- [ ] Launch Medical Bill Auditor hook on r/personalfinance, r/HealthInsurance, and Hacker News.
- [ ] Launch Longevity Lab Dashboard hook on r/Biohackers and r/PeterAttia.
- [ ] Track conversions via Stripe Dashboard + Cloudflare Web Analytics.
