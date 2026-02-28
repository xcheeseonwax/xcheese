

## Split Deposit Fee: 0.5% Backing + 0.5% Burn to eosio.null

Change the 1% deposit fee from fully compounding into backing to a 50/50 split: half stays in backing (boosting the exchange rate for holders) and half is permanently burned by sending to `eosio.null`, reducing total CHEESE supply.

### Smart Contract Changes

**`contracts/xcheese/xcheese.hpp`**
- Add constant: `static constexpr name BURN_ACCOUNT = "eosio.null"_n;`
- Split `DEPOSIT_FEE_PERCENT` into two constants:
  - `DEPOSIT_BACKING_FEE_PERCENT = 1` (0.5% of deposit, stored as "half of 1%")
  - Or simpler: keep `DEPOSIT_FEE_PERCENT = 1` and split the calculated fee amount 50/50 in the code

**`contracts/xcheese/xcheese.cpp`** -- `on_cheese_transfer` stake logic (lines 42-88)
- Current: the full 1% fee goes to `liquid_reserve` (backing)
- New: split the `fee_amount` into two halves:
  - `backing_fee = fee_amount / 2` -- stays in `cheese_backing` and `liquid_reserve` (same as before)
  - `burn_fee = fee_amount - backing_fee` -- transferred to `eosio.null`
- Add inline transfer action to send `burn_fee` to `eosio.null`:
  ```text
  if (burn_fee > 0) {
      action(
          permission_level{get_self(), "active"_n},
          CHEESE_CONTRACT,
          "transfer"_n,
          std::make_tuple(get_self(), BURN_ACCOUNT, burn_amount,
                          string("xCHEESE deposit burn"))
      ).send();
  }
  ```
- Adjust `cheese_backing` to only include the backing portion of the fee (not the burned portion)
- The burned CHEESE leaves the contract entirely, so `cheese_backing += user_deposit + backing_amount` instead of `cheese_backing += quantity`

### Frontend Changes

**`src/lib/xcheese.ts`**
- Add `depositBurnPercent: 0.5` and change `depositFeePercent` to `1` (total stays 1%, but clarify the split)
- Or add `depositBackingFeePercent: 0.5` and `depositBurnFeePercent: 0.5`
- Update `calculateXCheeseForCheese` -- the user still pays 1% total, so xCHEESE output calculation stays the same

**`src/components/xcheese/XCheeseStaking.tsx`** (line 168)
- Update the fee description from "1% fee goes to backing" to "1% fee (0.5% to backing, 0.5% burned)"

**`src/pages/XCheese.tsx`** (line 132)
- Update the Key Features bullet from "1% entry fee and 1% exit fee compound into backing" to "1% entry fee (0.5% backing + 0.5% burned) and 1% exit fee compounds into backing"

### Technical Details

The fee math in the contract:
```text
// Total 1% fee (unchanged for user)
int64_t fee_amount = (quantity.amount * DEPOSIT_FEE_PERCENT) / 100;
int64_t user_amount = quantity.amount - fee_amount;

// Split fee 50/50
int64_t backing_fee = fee_amount / 2;
int64_t burn_fee = fee_amount - backing_fee; // handles odd amounts

// backing now = user_amount + backing_fee (not full quantity)
cfg.cheese_backing += asset(user_amount + backing_fee, CHEESE_SYMBOL);
// liquid_reserve gets its share minus burn
int64_t to_reserve = user_amount - to_faucet + backing_fee;
cfg.liquid_reserve += asset(to_reserve, CHEESE_SYMBOL);

// Burn the other half
action(...transfer to eosio.null...).send();
```

### What stays the same
- Exit fees (1% on unstake) remain fully in backing -- no burn on exit
- Instant unstake penalty (14%) remains fully in backing
- User experience: still pays 1% total on deposit, receives same xCHEESE amount
- The only difference: half the entry fee is permanently destroyed instead of compounding

