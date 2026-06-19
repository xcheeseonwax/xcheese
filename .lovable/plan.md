# Fee Update: Entry 1% backing only, Redemption 0.5% null

## New fee structure
- **Entry (mint)**: 1.0% total → all to backing. No null portion.
- **Redemption**: 0.5% null fee (up from 0.1%).

## Smart Contract

### `contracts/xcheese/xcheese.hpp`
- Remove `DEPOSIT_NULL_FEE_BPS` (50).
- `DEPOSIT_BACKING_FEE_BPS`: 100 (unchanged).
- `DEPOSIT_TOTAL_FEE_BPS`: 150 → 100.
- `REDEEM_NULL_FEE_BPS`: 10 → 50 (0.5%).
- Update header comments ("1.5% total (1% backing + 0.5% null)" → "1.0% to backing"; "0.1% nulled" → "0.5% nulled").

### `contracts/xcheese/xcheese.cpp`
- Remove the inline null-transfer on deposit (the 0.5% to `eosio.null`).
- Recalculate deposit math using single 1% backing fee.
- Update redemption null transfer to use new 50 bps.
- Update any comments / memos referencing old percentages.

## Frontend

### `src/lib/xcheese.ts` (`XCHEESE_CONFIG`)
- `depositFeePercent`: 1.5 → 1.0
- `depositBackingFeePercent`: 1.0 (unchanged)
- Remove `depositNullFeePercent` (or set to 0 — will remove to keep config clean; update all usages).
- `redeemNullFeePercent`: 0.1 → 0.5
- `calculateXCheeseForCheese`: fee calc becomes just `depositBackingFeePercent / 100`.

### `src/pages/XCheese.tsx`
- Mint confirm dialog: remove backing/null split line, show single "1% fee to backing".
- Key Features list:
  - "1.5% entry fee (1% backing + 0.5% nulled)..." → "1% entry fee to backing — boosts rate for holders"
  - "0.1% null fee on redemption" → "0.5% null fee on redemption"

### `src/components/xcheese/XCheeseStaking.tsx`
- Fee descriptions for mint and redeem updated to match new values.

### `src/pages/About.tsx`
- All references to 1.5%, 1% backing + 0.5% null, and 0.1% redeem fee updated to 1% backing-only entry and 0.5% redeem null fee.

## Out of scope
No changes to conversion-rate logic, claimrewards, or UI structure — values and copy only.
