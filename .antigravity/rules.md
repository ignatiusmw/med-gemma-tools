# Antigravity Workspace Rules — Consumer Health Bench (Monetization-First)

## 1. Business & Monetization Mandate
- **Goal:** Ship a rapidly monetizable suite of 6 offline-first consumer health tools powered by MedGemma 2 E4B at $0 marginal inference cost.
- **Pricing Model:**
  - **Free Tier:** Instant deterministic tools + 2 local AI runs/day (Visit Recorder & Symptom Coach).
  - **Pro Pass ($29 Lifetime or $9.99/mo via Stripe Payment Link):** Unlocks unlimited runs, Vision/Audio multimodal processing, encrypted longitudinal vault, and clean PDF/Print exports across all 6 submodules.
  - **Pay-Per-Audit ($9.99 one-time):** Direct fast-path unlock inside the Medical Bill Auditor.
- **No Spoofable Paywalls:** Never trust raw URL flags. All Pro unlocks must verify a Stripe `session_id` through `worker/license-gate.js` and store a signed HMAC-SHA256 token.

## 2. Zero-Cost, Zero-Build Tech Stack
- **Frontend:** Vanilla HTML5, CSS3, ES6+ JS (`type="module"`). Zero build step—strictly no `npm`, `node_modules`, React, Vite, TypeScript, or Tailwind.
- **Hosting & Edge:** Cloudflare Pages (static frontend + `_headers`) + Cloudflare Workers + Cloudflare KV (`LICENSES_KV`) for license verification.
- **Analytics:** Cloudflare Web Analytics (free, zero-cookie).
- **Privacy Guarantee:** 100% of health data stays in browser `IndexedDB` and local WebGPU memory. The Cloudflare Worker ONLY sees Stripe `session_id` and license tokens—never PHI.
