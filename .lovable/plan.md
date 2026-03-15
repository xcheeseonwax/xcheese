
# xCHEESE xSOV-Style Restructure — Completed

All changes implemented. The protocol now follows the xSOV model:

- **100% liquid reserves** — no cheesecheese staking
- **Instant redemption** — no 72h cooldown, no lockups
- **1.5% deposit fee** (1% backing + 0.5% burned)
- **0.5% redemption burn fee**
- **Vote rewards** replace WaxDAO drip (claimrewards action — swap logic TBD)

## Files Changed
- `contracts/xcheese/xcheese.hpp` — Rewritten (removed lockups/staking/emergency)
- `contracts/xcheese/xcheese.cpp` — Rewritten (simplified deposit/redeem + claimrewards stub)
- `src/lib/xcheese.ts` — Simplified (removed cooldown/instant-unstake/emergency types & helpers)
- `src/hooks/useXCheeseStats.ts` — Simplified (removed emergency/liquid/staked state)
- `src/components/xcheese/XCheeseStaking.tsx` — 2 tabs (Stake/Unstake), instant redemption
- `src/components/xcheese/XCheeseStats.tsx` — Removed APY & Liquid Reserve stats
- `src/components/xcheese/SimulationPopup.tsx` — Updated for fee-only model
- `src/components/xcheese/ClaimRewards.tsx` — New (replaces ClaimDrip)
- `src/pages/XCheese.tsx` — Simplified handlers & feature list

## Files Deleted
- `src/hooks/useXCheesePendingUnstakes.ts`
- `src/components/xcheese/EmergencyStatus.tsx`
- `src/components/xcheese/PendingUnstakes.tsx`
- `src/components/xcheese/ClaimDrip.tsx`
