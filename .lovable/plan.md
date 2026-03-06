

# Guard Against Staking During Emergency Unstake

## Problem

Any interaction with `cheesecheese` (staking or unstaking) resets the 72-hour unstake timer. During an emergency unstake period (`emergency_unstake_pending == true`), two code paths can still call `stake_to_faucet`:

1. **User deposits (memo "stake")** — Line 83: stakes 70% of deposit to cheesecheese
2. **External donations/yield** — Line 115: rebalance-up stakes surplus when liquid > 32%

Both would reset the emergency unstake timer, potentially indefinitely blocking the refund.

## Solution

When `emergency_unstake_pending` is true, skip all `stake_to_faucet` calls and keep incoming CHEESE in the liquid reserve instead.

### Changes to `contracts/xcheese/xcheese.cpp`

**Deposit path (lines 61-85):** When emergency is pending, add the full user amount to `liquid_reserve` instead of splitting 70/30 and staking.

```cpp
// Split user's portion: 70% to faucet, 30% to liquid reserve
// GUARD: During emergency, keep everything liquid to avoid resetting cheesecheese timer
if (cfg.emergency_unstake_pending) {
    // All goes to liquid reserve
    int64_t to_reserve = user_amount + backing_fee;
    cfg.cheese_backing += asset(user_amount + backing_fee, CHEESE_SYMBOL);
    cfg.liquid_reserve += asset(to_reserve, CHEESE_SYMBOL);
    cfg.xcheese_supply += xcheese_to_mint;
} else {
    // Normal 70/30 split
    int64_t to_faucet = (user_amount * FAUCET_PERCENT) / 100;
    int64_t to_reserve = user_amount - to_faucet;
    to_reserve += backing_fee;
    
    cfg.cheese_backing += asset(user_amount + backing_fee, CHEESE_SYMBOL);
    cfg.liquid_reserve += asset(to_reserve, CHEESE_SYMBOL);
    cfg.staked_to_faucet += asset(to_faucet, CHEESE_SYMBOL);
    cfg.xcheese_supply += xcheese_to_mint;
    
    if (to_faucet > 0) {
        stake_to_faucet(asset(to_faucet, CHEESE_SYMBOL));
    }
}
```

**External donation path (lines 108-118):** Wrap the rebalance-up block with the same emergency guard.

```cpp
// Rebalance-up: stake surplus once liquid exceeds 32% (2% buffer)
// GUARD: Skip during emergency to avoid resetting cheesecheese timer
if (!cfg.emergency_unstake_pending) {
    int64_t buffer_threshold = ...
    // existing rebalance logic
}
```

**Note on processemerg (line 326-333):** The re-stake in `processemerg` is correct — it runs after the emergency is resolved (flag is cleared on line 336), and re-staking is instant. No change needed here. However, the flag is cleared *after* the re-stake on line 336. We should move the re-stake logic after the flag clear, or simply note that this re-stake happens in the same transaction where the refund is claimed, so it's safe — staking is instant, only unstaking has a timer.

### Documentation updates

**`src/pages/About.tsx`** — Add a note in the emergency section mentioning that deposits during emergency mode are kept fully liquid to protect the unstake timer.

**`README.md`** — Add a note under the rebalance strategy explaining the emergency guard.

### Frontend — no changes needed

The `XCheese.tsx` page already has the `EmergencyStatus` component. No UI changes required since staking still works for users — they just get their CHEESE held in the liquid reserve instead of staked to cheesecheese. The surplus will be re-staked when the emergency resolves via `processemerg`.

