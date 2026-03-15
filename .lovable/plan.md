
# xCHEESE xSOV-Style Restructure — Completed

All changes implemented. The protocol now follows the xSOV model:

- **100% liquid reserves** — no cheesecheese staking
- **Instant redemption** — no 72h cooldown, no lockups
- **1.5% deposit fee** (1% backing + 0.5% burned)
- **0.5% redemption burn fee**
- **Vote rewards** via `claimrewards` → `claimgbmvote` → Alcor swap → auto-compound

## Vote Reward Pipeline (cheeseburner pattern)

1. Anyone calls `claimrewards` on xcheeseliqst
2. Contract calls `eosio::claimgbmvote` to claim WAX vote rewards
3. WAX arrives via `on_wax_transfer`:
   - 20% self-delegated to CPU (maintains vote weight)
   - 80% swapped to CHEESE via Alcor (`swap.alcor`, pool 1252)
4. CHEESE arrives via `on_cheese_transfer` without "stake" memo → auto-compounds into backing

## Frontend Transactions

All three actions now use real WharfKit `session.transact()`:
- **Stake**: `buildStakeAction` → CHEESE transfer with "stake" memo
- **Unstake**: `buildUnstakeAction` → xCHEESE transfer with "unstake" memo  
- **Claim Rewards**: `buildClaimRewardsAction` → calls `claimrewards` on contract

## Files Changed
- `contracts/xcheese/xcheese.hpp` — Added WAX/Alcor constants, `on_wax_transfer`, `setpoolid`, `alcor_pool_id` in config
- `contracts/xcheese/xcheese.cpp` — Implemented `claimrewards`, `on_wax_transfer`, `setpoolid`, Alcor swap logic
- `src/lib/xcheese.ts` — Refactored with `fetchTableRows` helper, added Alcor config
- `src/pages/XCheese.tsx` — Real WharfKit transactions with toast notifications
- `src/hooks/useXCheeseBalance.ts` — Already has refetch capability
