---
description: Browser Agent verification of zero PHI egress, instant free hooks, and tamper-proof paywall enforcement
---

# Workflow: `/audit-conversion-and-privacy`
1. Serve locally and open in Antigravity Browser Agent.
2. Verify every submodule produces a useful Free Hook output in < 2 seconds without downloading the 4.69 GB model.
3. Attempt to bypass Pro via `?pro_token=true` or `?session_id=fake` and assert Pro remains locked.
4. Submit synthetic health data across all 6 modules and assert 0 outbound network requests contain user health inputs.
