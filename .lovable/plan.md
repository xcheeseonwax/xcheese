

# Implement Real Transactions Using cheeseburner Pattern

## What the cheese.null Contract Does

The `cheeseburner` contract (deployed on the cheese.null project) handles the full WAX vote reward → CHEESE pipeline:

1. **`burn(caller)`** — Claims WAX vote rewards via `claimgbmvote` on `eosio`
2. **WAX arrives** → 20% staked as CPU, 5% to `cheesepowerz`, 75% swapped via Alcor (`swap.alcor` pool 1252)
3. **CHEESE arrives from Alcor** → 85% burned to `eosio.null`, 15% sent to `xcheeseliqst`

The 15% sent to `xcheeseliqst` auto-compounds into backing (the `on_cheese_transfer` handler treats it as a donation since there is no "stake" memo).

## What Needs to Change

The xcheese smart contract's `claimrewards` action needs to implement the same pattern — claim vote rewards, handle WAX, swap via Alcor, and let the incoming CHEESE auto-compound. The frontend needs real WharfKit transaction signing instead of placeholder `console.log` calls.

---

## Smart Contract Changes

### 1. `contracts/xcheese/xcheese.hpp`

- Add WAX-related constants: `EOSIO_CONTRACT`, `EOSIO_TOKEN`, `WAX_SYMBOL`, `ALCOR_SWAP_CONTRACT`
- Add `config_s` field: `uint64_t alcor_pool_id` (default 1252) for the WAX/CHEESE Alcor pool
- Add `on_wax_transfer` notification handler (`eosio.token::transfer`) to process incoming WAX from vote rewards — stakes 20% CPU, swaps 80% via Alcor
- The existing `on_cheese_transfer` already handles the auto-compound (non-"stake" memo → donation to backing)
- Add `setpoolid` admin action to update the Alcor pool ID
- Add private helper: `void swap_wax_to_cheese(asset wax_amount, const config_s& cfg)`

### 2. `contracts/xcheese/xcheese.cpp`

- **`claimrewards()`**: Remove the `check(false, ...)` stub. Implement: call `eosio::claimgbmvote` inline action (same as cheeseburner). The resulting WAX triggers `on_wax_transfer`.
- **`on_wax_transfer()`**: New handler. Only process WAX from vote reward sources (`eosio.voters`, `eosio.vpay`, `eosio.bpay`). Split: 20% delegated to CPU (increases vote weight), 80% swapped to CHEESE via Alcor using memo format `swapexactin#POOL_ID#CONTRACT#0.0000 CHEESE@cheeseburger#0`. The resulting CHEESE arrives via `on_cheese_transfer` and auto-compounds (no "stake" memo = donation).
- **`setpoolid()`**: Admin action to set `alcor_pool_id` in config.
- **`init()`**: Set default `alcor_pool_id = 1252`.

### 3. No changes to `contracts/xcheestoken/`

---

## Frontend Changes

### 4. `src/lib/xcheese.ts`

- Add `cheeseburnerContract: 'cheeseburner'` to config (the cheese.null contract account name — need to confirm the actual deployed account)
- Add `alcorPoolId: 1252` to config
- Update `buildClaimRewardsAction` — this already points to the xCHEESE contract's `claimrewards` action, which is correct since the contract itself now handles the full pipeline
- All action builders are already correct (stake = CHEESE transfer with "stake" memo, unstake = xCHEESE transfer with "unstake" memo, claimRewards = calls claimrewards on contract)

### 5. `src/pages/XCheese.tsx`

- Wire up real WharfKit transactions using `session.transact()` from `useWallet()`:
  - `handleStake`: Build action via `buildStakeAction()`, sign with `session.transact()`
  - `handleUnstake`: Build action via `buildUnstakeAction()`, sign with `session.transact()`
  - `handleClaimRewards`: Build action via `buildClaimRewardsAction()`, sign with `session.transact()`
- Add toast notifications for success/failure using the existing toast system
- Refresh balances after successful transactions

### 6. `src/hooks/useXCheeseBalance.ts`

- Add a `refetch()` function to allow manual refresh after transactions

---

## Files Summary

| Action | File |
|--------|------|
| Update | `contracts/xcheese/xcheese.hpp` — add WAX/Alcor constants, `on_wax_transfer` handler, `setpoolid` action, `alcor_pool_id` in config |
| Update | `contracts/xcheese/xcheese.cpp` — implement `claimrewards`, `on_wax_transfer`, `setpoolid`, WAX→CHEESE swap logic |
| Update | `src/lib/xcheese.ts` — minor config additions |
| Update | `src/pages/XCheese.tsx` — wire real WharfKit transactions for stake/unstake/claimRewards |
| Update | `src/hooks/useXCheeseBalance.ts` — add refetch capability |

