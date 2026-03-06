

# Fix: Rebalance Should Account for Pending Claims

## Problem

`check_and_rebalance` only triggers emergency when `liquid_reserve < 10% of backing`. But it ignores `pending_unstake_total`. If liquid is 15% of backing but pending claims exceed that amount, claims fail with "Insufficient liquidity - try processemerg" yet no emergency exists.

## Changes

### 1. `contracts/xcheese/xcheese.cpp` — `check_and_rebalance`

Add a second trigger condition: also fire emergency if `liquid_reserve < pending_unstake_total`.

```cpp
void xcheese_contract::check_and_rebalance(config_s& cfg) {
    if (cfg.emergency_unstake_pending) return;
    
    int64_t threshold = (cfg.cheese_backing.amount * REBALANCE_THRESHOLD_PERCENT) / 100;
    
    // Trigger if liquid is below 10% OR below what's owed to pending claimants
    bool low_liquidity = cfg.liquid_reserve.amount < threshold;
    bool cant_cover_claims = cfg.liquid_reserve.amount < cfg.pending_unstake_total.amount;
    
    if (!low_liquidity && !cant_cover_claims) return;
    
    // ... existing overshoot unstake logic
}
```

### 2. `contracts/xcheese/xcheese.cpp` — `processemerg`

When calculating how much to re-stake, ensure we keep enough liquid to cover pending claims:

```cpp
int64_t target_liquid = std::max(
    (cfg.cheese_backing.amount * LIQUID_PERCENT) / 100,
    cfg.pending_unstake_total.amount
);
```

### 3. Documentation

Update `README.md` and `src/pages/About.tsx` to note that emergency rebalance also triggers when pending claims exceed available liquidity.

