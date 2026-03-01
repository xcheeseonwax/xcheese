

# Rebalance-Up: Auto-Stake Surplus on Incoming CHEESE

## Problem

When external CHEESE (fees from other contracts, donations, yield) arrives, it's added to `liquid_reserve` and `cheese_backing`. Over time this can push the liquid reserve well above the 30% target, leaving CHEESE idle instead of earning yield in `cheesecheese`.

## Solution

Add a "rebalance-up" check in the `on_cheese_transfer` handler's external donation path. After adding to `liquid_reserve`, if `liquid_reserve` exceeds 30% of `cheese_backing`, instantly stake the surplus to `cheesecheese`.

## Changes

### `contracts/xcheese/xcheese.cpp`

In `on_cheese_transfer`, update the external donation `else` branch (around line 97-101):

```text
} else {
    // External donation/yield -- new backing
    cfg.cheese_backing += quantity;
    cfg.liquid_reserve += quantity;
    
    // Rebalance-up: stake surplus above 30% target
    int64_t target_liquid = (cfg.cheese_backing.amount * LIQUID_PERCENT) / 100;
    if (cfg.liquid_reserve.amount > target_liquid) {
        int64_t surplus = cfg.liquid_reserve.amount - target_liquid;
        asset surplus_amount = asset(surplus, CHEESE_SYMBOL);
        stake_to_faucet(surplus_amount);
        cfg.liquid_reserve -= surplus_amount;
        cfg.staked_to_faucet += surplus_amount;
    }
    
    config.set(cfg, get_self());
}
```

This is safe because staking to `cheesecheese` is instant -- no cooldown, no state flag needed. It mirrors the same surplus re-stake logic already used in `processemerg()`.

No other files need changes.

