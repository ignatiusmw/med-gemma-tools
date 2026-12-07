# Consumer Health Bench (MedGemma 2 E4B)

Zero-cost, zero-build, 100% offline-first consumer health suite powered by **MedGemma 2 E4B** (`.litertlm` WebGPU) and **Pyodide** (deterministic Python MedCalc sandbox).

## Quick Start
1. Open this repo in **Google Antigravity**.
2. Run locally: `python3 -m http.server 8080`
3. Deploy `worker/license-gate.js` to Cloudflare Workers with `LICENSES_KV`, `STRIPE_SECRET_KEY`, and `HMAC_SECRET`.
4. Deploy root directory to Cloudflare Pages (no build command).
