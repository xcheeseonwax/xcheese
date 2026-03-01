

# Rebalance Implementation Plan (WaxFusion-Inspired) — Final

## WaxFusion Alignment

This plan follows the same core pattern as WaxFusion:
- Liquid pool for instant redemptions
- Threshold-triggered rebalancing (10% trigger, 30% target)
- Single unstake in-flight guard (prevents cheesecheese timer reset)
- Overshoot strategy (unstake everything, instantly re-stake surplus)

The only difference is CHEESE uses a flat 72h unstake vs WAX's epoch cycling — simpler but same principle.

## Critical Security Fix: Double-Counting Bug

**The problem:** When `processemerg()` calls `refund` on cheesecheese, CHEESE is sent back to our contract. The current transfer handler's compound/fallback path (the `else` branch) adds incoming CHEESE to **both** `cheese_backing` and `liquid_reserve`. But this CHEESE was already tracked in `cheese_backing` as `staked_to_faucet`. This would **inflate the backing**, making xCHEESE appear more valuable than it is.

**The fix:** In `on_cheese_transfer`, check if `from == STAKING_CONTRACT`. If so, only add to `liquid_reserve` (the CHEESE is returning from staking — it's already counted in backing). Don't touch `cheese_backing`.

```text
} else if (from == STAKING_CONTRACT) {
    // Refund from cheesecheese -- already tracked in backing
    // Only move to liquid reserve
    cfg.liquid_reserve += quantity;
} else {
    // External donation/yield -- new backing
    cfg.cheese_backing += quantity;
    cfg.liquid_reserve += quantity;
}
```

## Other Security Considerations (All Clear)

- **Timer reset protection**: `emergency_unstake_pending` flag strictly prevents a second unstake call. Safe.
- **Overflow**: `int128_t` math in ratio calculations prevents overflow. Safe.
- **Dust attacks**: 1.0000 minimums remain in place. Safe.
- **RAM abuse**: 256-byte memo limit unchanged. Safe.
- **Reentrancy**: EOSIO's deferred action model prevents reentrancy. Safe.
- **claimunstake liquidity**: If processemerg hasn't been called yet, `claimunstake` will revert with "Insufficient liquidity." Not ideal UX but safe — no funds at risk.

---

## Implementation Details

### File: `contracts/xcheese/xcheese.hpp`

1. Add constant: `REBALANCE_THRESHOLD_PERCENT = 10`
2. Add private method declaration: `void check_and_rebalance(config_s& cfg)`

### File: `contracts/xcheese/xcheese.cpp`

#### 1. New helper: `check_and_rebalance(config_s& cfg)`

```text
if emergency_unstake_pending: return
threshold = cheese_backing * 10 / 100
if liquid_reserve >= threshold: return
to_unstake = staked_to_faucet (unstake EVERYTHING — overshoot)
if to_unstake > 0:
    unstake_from_faucet(to_unstake)
    emergency_unstake_pending = true
    emergency_unstake_time = now
    staked_to_faucet = 0
```

#### 2. Fix `on_cheese_transfer` compound path (SECURITY FIX)

Replace the `else` branch (lines 100-105) with a check for `from == STAKING_CONTRACT`:
- If from cheesecheese: add to `liquid_reserve` only (already in backing)
- If from anyone else: add to both `cheese_backing` and `liquid_reserve` (new yield/donation)

#### 3. Standard unstake (`memo == "unstake"`)

- Replace emergency check block (lines 152-163) with `check_and_rebalance(cfg)`
- Everything else stays the same

#### 4. Instant unstake (`memo == "instantunstake"`)

- Add `check_and_rebalance(cfg)` after state update, before `config.set()`

#### 5. `processemerg()`

- Change action from `"claim"` to `"refund"` on `STAKING_CONTRACT`
- After claiming, calculate target: `cheese_backing * 30 / 100`
- If `liquid_reserve > target`: re-stake surplus via `stake_to_faucet()`, update `staked_to_faucet` and `liquid_reserve`
- Clear `emergency_unstake_pending` and `emergency_unstake_time`

#### 6. `claimunstake()`

- After paying user, call `check_and_rebalance(cfg)` to check if another rebalance is needed

### File: `src/components/xcheese/EmergencyStatus.tsx`

- Update description to reflect 10% rebalancing threshold

