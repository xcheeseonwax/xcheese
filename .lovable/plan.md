## Goal

Stop swapping WAX vote rewards automatically with no price protection. Instead:
1. `claimrewards` (still public) claims WAX, delegates 20% to CPU, and **leaves the other 80% sitting in the contract**.
2. A new `swaprewards` action converts that WAX to CHEESE **only with a minimum-output price you choose**, so a sandwich bot cannot squeeze the swap.

## How it works (plain terms)

```text
claimrewards (anyone)       swaprewards (you / your keeper key)
  WAX arrives                 you pick: swap X WAX, want at least Y CHEESE
  20% -> CPU (vote weight)    Alcor swap runs with Y as the floor
  80% -> waits in contract    price moved too much? whole swap cancels, WAX stays safe
                              CHEESE arrives -> added to backing
```

## Smart contract changes

### `xcheese.hpp`
- Declare `[[eosio::action]] void swaprewards(asset wax_to_swap, asset min_cheese_out);`
- Change helper to `swap_wax_to_cheese(asset wax_amount, asset min_out, uint64_t pool_id)`.
- Add `MAX_SWAP_SLIPPAGE`-free design: no oracle, the floor comes from the caller.

### `xcheese.cpp`
- `on_wax_transfer`: keep the 20% `delegatebw`; **remove** the automatic swap. Ignore WAX not coming from vote reward accounts (`eosio.vpay`, `eosio.bpay`, `eosio.voters`, or whatever `claimgbmvote` actually pays from — verify on a testnet/explorer before deploy) so random WAX deposits don't trigger CPU delegation.
- New `swaprewards`:
  - `require_auth(get_self())` — in Anchor you'll sign with a dedicated `xcheeseliqst@swapper` permission (see Setup), never owner.
  - Checks: config exists; `wax_to_swap` is WAX, > 0, and <= the contract's liquid WAX balance (read from `eosio.token` accounts table); `min_cheese_out` is CHEESE and > 0 (zero floor is rejected).
  - Sends WAX to `swap.alcor` with memo `swapexactin#<pool>#xcheeseliqst#<min_out> CHEESE@cheeseburger#0`.
- Arriving CHEESE still hits the existing donation path → backing grows. No change to Mint/Redeem.

### Bug to fix at the same time (needs your attention)
The current swap memo puts `cheeseburger` in the recipient slot. On Alcor that slot is who receives the CHEESE, so swapped CHEESE would go to the CHEESE token contract account instead of the vault. The new memo uses `xcheeseliqst` as recipient. I'll confirm the exact Alcor memo format against Alcor's docs / a real swap on waxblock.io before writing it.

## Frontend changes

- `src/lib/xcheese.ts`
  - `fetchContractWaxBalance()` — liquid WAX waiting in xcheeseliqst (5s timeout, fallback RPCs).
  - `fetchAlcorQuote(waxAmount)` — reads pool 1252 reserves and estimates CHEESE out.
  - `buildSwapRewardsAction(wax, minCheese)` — authorization `xcheeseliqst@swapper`.
- `ClaimRewards.tsx`: show "WAX waiting to convert: N WAX".
- New small "Convert rewards" panel, shown only when the connected wallet is `xcheeseliqst` (swapper permission): amount input, live quote, slippage choice (0.5% / 1% / 2%, default 1%), computed minimum, confirm dialog, then sign. Re-fetch the quote right before building the transaction (same rule as Mint/Redeem).
- About page: update "permissionless" wording — claiming stays open to anyone; conversion is done with a price floor by the operator.

## Setup after deploy (no CLI, Anchor/waxblock.io)
1. `updateauth` on xcheeseliqst: new permission `swapper`, parent `active`, key on a separate wallet.
2. `linkauth`: link `xcheeseliqst::swaprewards` to `swapper` (that key can do nothing else).
3. Add these steps to the archived launch plan.

## Things to flag
- `swaprewards` is no longer permissionless: swaps depend on you (or a keeper you run) being active. WAX just waits safely if nobody acts — no loss, only delay.
- Holding that keeper key is operational responsibility only; it cannot touch CHEESE backing or user funds (it can only trigger a WAX→CHEESE swap into the vault with a floor).
- Keeper bounty is out of scope here; it can be layered on later.

## Files
- edit `contracts/xcheese/xcheese.hpp`, `contracts/xcheese/xcheese.cpp`
- edit `src/lib/xcheese.ts`, `src/components/xcheese/ClaimRewards.tsx`, `src/pages/XCheese.tsx`, `src/pages/About.tsx`
- new `src/components/xcheese/ConvertRewards.tsx`
- edit `.lovable/launch-plan.md` (swapper permission steps)
- add test for min-output calculation (slippage math) in `src/test/`

Contract must be recompiled and redeployed afterwards (not yet deployed, so no migration).
