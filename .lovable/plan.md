

## Add 1% Unstake Exit Fee + Reduce Instant Unstake Penalty to 14%

All unstakes (both standard 72h and instant) will now have a 1% exit fee that stays in the backing, boosting the exchange rate for remaining holders. The instant unstake penalty is reduced from 25% to 14%, so combined with the 1% exit fee, instant unstake users lose exactly 15% total.

### Fee Math Summary

| Unstake Type | Before | After |
|---|---|---|
| Standard (72h) | 0% fee | 1% exit fee |
| Instant | 25% penalty | 14% penalty + 1% exit fee = 15% total |

### Files to Change

**1. Smart Contract: `contracts/xcheese/xcheese.hpp`**
- Change `INSTANT_UNSTAKE_PENALTY_PERCENT` from `25` to `14`
- Add new constant: `UNSTAKE_FEE_PERCENT = 1`

**2. Smart Contract: `contracts/xcheese/xcheese.cpp`**
- **Standard unstake** (memo `"unstake"`, ~line 111): After calculating `cheese_owed`, apply 1% fee. Store `cheese_owed_after_fee` in the unstake record instead of `cheese_owed`. The fee amount stays in `cheese_backing` (never subtracted).
- **Instant unstake** (memo `"instantunstake"`, ~line 156): Apply 1% exit fee first, then 14% penalty on the full value. The order: `full_value` -> `fee = full_value * 1%` -> `penalty = full_value * 14%` -> `user_receives = full_value - fee - penalty` (85% of full value). Both fee and penalty stay in backing.
- Update transfer memo strings to reflect new percentages.

**3. Frontend: `src/lib/xcheese.ts`**
- Change `instantUnstakePenaltyPercent` from `25` to `14`
- Add `unstakeFeePercent: 1` to `XCHEESE_CONFIG`
- Update `calculateCheeseForXCheese` to apply the 1% exit fee (return 99% of the raw value)
- Update `calculateInstantUnstakeReceive` to show fee + penalty separately: fee is 1%, penalty is 14%, user gets 85%

**4. Frontend: `src/components/xcheese/XCheeseStaking.tsx`**
- **Standard unstake preview**: Show the 1% exit fee deduction below the CHEESE receive preview (similar to how the deposit fee is shown on the stake tab)
- **Instant unstake section**: Update badge from "-25% fee" to "-15% total". Show breakdown: 1% exit fee + 14% penalty. Update "Insufficient Liquidity" and other labels.

**5. Frontend: `src/pages/XCheese.tsx`**
- Update console log on line 44 from "25% penalty" to "15% total (1% fee + 14% penalty)"
- Remove the "Increase Backing" card (lines 123-162), `useVoteRewardStatus` hook, `handleIncreaseBacking` handler, `isClaimingYield` state, and related imports
- Update "Key Features" bullet about "Public increase backing action" to mention the 1% exit fee instead

**6. Frontend: `src/pages/Index.tsx`**
- Update "Triple Yield" card (Step 02) text — replace WAX vote rewards messaging with yield from faucet rewards, CHEESE donations, and entry/exit fees compounding

**7. Delete: `src/hooks/useVoteRewardStatus.ts`**

**8. Smart Contract cleanup: `contracts/xcheese/xcheese.cpp` and `xcheese.hpp`**
- Remove `claimyield` action, `on_wax_transfer` handler, `get_wax_balance` helper
- Remove `ALCOR_CONTRACT`, `WAX_CONTRACT`, `WAX_SYMBOL`, `SYSTEM_CONTRACT` constants
- Remove `alcor_pool_id` from `config_s` and `init` action
- Remove `buildClaimYieldAction` from `src/lib/xcheese.ts`
- Remove `alcor_pool_id` from `XCheeseConfig` interface and `XCHEESE_CONFIG`

### Technical Details

**Standard unstake fee calculation (contract):**
```text
cheese_owed = xcheese_in * (cheese_backing / xcheese_supply)
fee = cheese_owed * 1 / 100
cheese_after_fee = cheese_owed - fee
// Store cheese_after_fee in unstake record
// Subtract only cheese_after_fee from cheese_backing (fee stays)
// pending_unstake_total += cheese_after_fee
```

**Instant unstake fee calculation (contract):**
```text
full_value = xcheese_in * (cheese_backing / xcheese_supply)
fee = full_value * 1 / 100
penalty = full_value * 14 / 100
user_receives = full_value - fee - penalty  // 85% of full_value
// Subtract only user_receives from cheese_backing (fee + penalty stay)
```

**Frontend preview functions:**
- `calculateCheeseForXCheese` will return the amount after the 1% fee (what user actually receives for standard unstake)
- `calculateInstantUnstakeReceive` will return `{ receive, fee, penalty, fullValue }` with the updated breakdown

