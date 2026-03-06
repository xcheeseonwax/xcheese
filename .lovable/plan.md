

# Block All Unstakes During Emergency Mode

## Problem

During emergency mode, standard 72hr unstakes still drain `liquid_reserve` (0.5% burn fee per unstake) and inflate `pending_unstake_total`. This can worsen the liquidity crisis the emergency was triggered to solve. Blocking all exits during the temporary 72hr window is simpler and prevents snowballing.

## Changes

### 1. `contracts/xcheese/xcheese.cpp` — Block both unstake paths

Add a guard at the top of `on_xcheese_transfer`, before the memo branching:

```cpp
// Block ALL unstakes during emergency — liquidity is reserved for resolution
check(!cfg.emergency_unstake_pending, 
      "Unstaking disabled during emergency rebalance - call processemerg after 72h");
```

This covers both `unstake` and `instantunstake` in one check. Users can still hold/transfer xCHEESE freely — they just can't burn it for CHEESE until the emergency resolves.

### 2. Documentation

Update `README.md` and `src/pages/About.tsx` to note that all unstaking is paused during emergency mode and resumes after `processemerg` is called.

### 3. No Supabase bot

`processemerg` is a WAX blockchain action requiring an on-chain transaction signature. A Supabase cron can't push this without storing a WAX private key (security risk). Since `processemerg` is public and self-incentivizing (everyone wants unstaking re-enabled), a prominent UI call-to-action on the xCHEESE page is sufficient — the `EmergencyStatus` component already exists for this.

