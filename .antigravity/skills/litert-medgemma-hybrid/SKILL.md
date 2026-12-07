---
name: litert-medgemma-hybrid
description: Zero-wait progressive loading for MedGemma 2 E4B (.litertlm) WebGPU + Pyodide deterministic math
---

# Zero-Wait Hybrid Inference Pattern

Never block the UI behind the 4.69 GB `.litertlm` download.
1. **Tier 0 (Instant, 0 MB):** Pure JS rules + lazy-loaded Pyodide (`calc_homa_ir`, `calc_fib4`, `calc_egfr_2021`, `calc_lipid_ratios`).
2. **Tier 1 (On-Device Private AI, 4.69 GB):** Stream `medgemma-2-e4b-it-q4.litertlm` into `CacheStorage` via `ReadableStream`.
3. **Modality Adapters:** Resample audio to 16 kHz mono `Float32Array`; downscale images to max 1024px JPEG.
