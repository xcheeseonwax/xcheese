# Current tasks

- [x] Add public liquid WAX balance and 50 WAX progress with operator-only swap approval.
- [x] Verify threshold, operator permission, price floor, and public display in tests and the running app (simulated wallet approval; no real swap sent).

- [x] Replace the circled Mint and Redeem ratios with the relevant wallet balance, retaining estimated output.
- [x] Verify both balance labels in the running app with controlled wallet balances.
- [x] Set the app up to publish on GitHub Pages (xcheese.github.io/xcheeseonwax).
- [x] Switch the repository's Pages source to "GitHub Actions" — owner confirmed.

- [x] Re-audit protocol contributions on-chain, add CHEESERam and CHEESECrypt, and refresh every baseline (snapshot 2026-12-18T22:57:48Z).
- [x] Show rambo.chz as its own seventh contributor tile (owner's choice).
- [x] Make live contribution updates robust: several history services in parallel, highest verified total wins, 5-minute refresh.

- [x] Add comprehensive xCHEESE terms, risk acknowledgments and Mint/Redeem gate.
- [x] Test unaccepted, accepted, cancelled and wallet-change behaviour; verify desktop/mobile terms in the running app with a simulated wallet (no real transactions).
- [x] Keep the operator identity undisclosed, as requested; do not invent an entity or jurisdiction.
- [ ] Qualified legal review of terms, enforceability and any required operator disclosures — requires independent legal review.

- [x] Disclose key custody and the immutability roadmap in Terms section 16 (v1.1) and on About.
- [ ] Remove person-held keys from xcheeseliqst (owner → null key, active → eosio.code only) after the observation period — waits on the owner; set up `swapper` first (launch plan 1k).
