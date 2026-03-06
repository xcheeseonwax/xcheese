

# Add 2% Buffer to Rebalance-Up Threshold

## Problem

Currently, the rebalance-up triggers whenever `liquid_reserve` exceeds exactly 30% of `cheese_backing`. With frequent small incoming fees, this could fire a `stake_to_faucet` action on nearly every transfer — unnecessary overhead.

## Solution

Change the rebalance-up check from 30% to 32%. Only stake the surplus above 30% once the buffer is breached. This means small fee deposits accumulate in liquid reserve until it crosses 32%, then the excess above 30% gets staked in one action.

## Changes

### `contracts/xcheese/xcheese.cpp`

Update the rebalance-up block in `on_cheese_transfer` (around line 110):

```text
// Rebalance-up: stake surplus once liquid exceeds 32% (2% buffer)
int64_t buffer_threshold = (cfg.cheese_backing.amount * (LIQUID_PERCENT + 2)) / 100;
if (cfg.liquid_reserve.amount > buffer_threshold) {
    // Stake everything above the 30% target
    int64_t target_liquid = (cfg.cheese_backing.amount * LIQUID_PERCENT) / 100;
    int64_t surplus = cfg.liquid_reserve.amount - target_liquid;
    ...
}
```

Only the trigger threshold changes to 32%. The actual stake amount still brings liquid back down to 30%, so the reserve ratio stays optimal.

No other files need changes.

