## Goal

Change fee structure:
- **Mint:** 1.5% total fee → 1% added to backing, 0.5% sent to `eosio.null` (burned). User's net deposit is 98.5%.
- **Redeem:** zero fee, zero null. User receives the full proportional CHEESE.

## Math (worked example)

User mints 100 CHEESE:

| Flow | Amount | Destination |
|---|---|---|
| Sent to null | 0.5 CHEESE | `eosio.null` (leaves contract) |
| Backing boost | 1.0 CHEESE | stays in contract, boosts rate |
| User's effective deposit | 98.5 CHEESE | stays in contract, backs new xCHEESE |
| xCHEESE minted | 98.5 × (supply/backing) at current rate | issued to user |
| `cheese_backing` delta | +99.5 CHEESE | (100 in − 0.5 out) |

User redeems X xCHEESE: receives full `X × (backing/supply)` CHEESE. `cheese_backing` and `xcheese_supply` both reduce proportionally. No null transfer.

## Smart contract changes

### `contracts/xcheese/xcheese.hpp`

Replace the fee constants:

```cpp
// Mint fee: 1.5% total
static constexpr uint16_t MINT_BACKING_FEE_BPS = 100;   // 1.0% to backing
static constexpr uint16_t MINT_NULL_FEE_BPS    = 50;    // 0.5% nulled
static constexpr uint16_t MINT_TOTAL_FEE_BPS   = 150;   // 1.5% total (sanity ref)

// Redeem: no fee
```

Delete `DEPOSIT_BACKING_FEE_BPS`, `DEPOSIT_TOTAL_FEE_BPS`, `REDEEM_NULL_FEE_BPS`.

### `contracts/xcheese/xcheese.cpp`

`on_cheese_transfer` (memo == "mint") becomes:

```cpp
int64_t null_fee    = (quantity.amount * MINT_NULL_FEE_BPS) / 10000;     // 0.5%
int64_t backing_fee = (quantity.amount * MINT_BACKING_FEE_BPS) / 10000;  // 1.0%
int64_t user_amount = quantity.amount - null_fee - backing_fee;          // 98.5%

asset user_deposit = asset(user_amount, CHEESE_SYMBOL);
asset xcheese_to_mint = calculate_xcheese_for_cheese(user_deposit, cfg);
check(xcheese_to_mint.amount > 0, "Output too small after fees");

// Backing keeps user_amount + backing_fee (null_fee leaves the contract)
cfg.cheese_backing += asset(user_amount + backing_fee, CHEESE_SYMBOL);
cfg.xcheese_supply += xcheese_to_mint;
config.set(cfg, get_self());

issue_xcheese(from, xcheese_to_mint);

// Null 0.5% of incoming CHEESE
if (null_fee > 0) {
    asset null_amount = asset(null_fee, CHEESE_SYMBOL);
    action(
        permission_level{get_self(), "active"_n},
        CHEESE_CONTRACT, "transfer"_n,
        std::make_tuple(get_self(), NULL_ACCOUNT, null_amount,
                        string("xCHEESE mint null fee"))
    ).send();
}
```

`on_xcheese_transfer` (redeem) becomes:

```cpp
asset cheese_payout = calculate_cheese_for_xcheese(quantity, cfg);
check(cheese_payout.amount > 0, "Withdrawal amount too small");

cfg.xcheese_supply -= quantity;
cfg.cheese_backing -= cheese_payout;
config.set(cfg, get_self());

retire_xcheese(quantity);

action(
    permission_level{get_self(), "active"_n},
    CHEESE_CONTRACT, "transfer"_n,
    std::make_tuple(get_self(), from, cheese_payout,
                    string("xCHEESE redemption"))
).send();
```

(Removes the null-fee block entirely.)

## Frontend changes

### `src/lib/xcheese.ts`

```ts
export const XCHEESE_CONFIG = {
  ...
  // Mint fees (total 1.5%)
  mintTotalFeePercent:   1.5,
  mintBackingFeePercent: 1.0,
  mintNullFeePercent:    0.5,

  // Redeem fees
  redeemFeePercent: 0,
  ...
};
```

Remove the old `depositFeePercent`, `depositBackingFeePercent`, `redeemNullFeePercent` keys.

Update calculators:

```ts
export function calculateXCheeseForCheese(cheeseAmount, config) {
  const rate = calculateConversionRate(config);
  const amountAfterFee = cheeseAmount * (1 - XCHEESE_CONFIG.mintTotalFeePercent / 100); // 98.5%
  return amountAfterFee * rate.xcheesePerCheese;
}

export function calculateCheeseForXCheese(xcheeseAmount, config) {
  const rate = calculateConversionRate(config);
  return xcheeseAmount * rate.cheesePerXCheese; // no fee
}
```

### `src/pages/XCheese.tsx`

- Mint confirm dialog text:
  `Fee: 1.5% total — 1% boosts backing for all holders, 0.5% nulled (deflationary on CHEESE).`
- Redeem confirm dialog text:
  `No fee, no cooldown — instant redemption at the current rate.`
- "Key Features" list:
  - `1.5% mint fee — 1% to backing (boosts rate), 0.5% nulled (deflationary)`
  - `Zero redeem fee — instant, no cooldown`
  - `WAX vote rewards converted to CHEESE backing via Alcor` (unchanged)
  - (Remove the standalone "0.5% null fee on redemption — deflationary" bullet.)

### `src/components/xcheese/XCheeseStaking.tsx`

- Mint preview footnote: `1.5% fee — 1% to backing, 0.5% nulled`
- Redeem preview footnote: `Instant — no fee, no cooldown`
- Update the keys referenced from `XCHEESE_CONFIG` to `mintTotalFeePercent` etc.

## Migration / deployment notes (for your awareness — no code action here)

- The contract change requires recompile + redeploy of `xcheeseliqst`.
- Existing xCHEESE holders are unaffected; only future mints/redeems use the new schedule.
- Since the dapp isn't operational yet (no mints have happened), there's no migration concern.

## Files

- **edit** `contracts/xcheese/xcheese.hpp` — fee constants.
- **edit** `contracts/xcheese/xcheese.cpp` — mint adds null transfer, redeem drops null transfer.
- **edit** `src/lib/xcheese.ts` — config keys + calculators.
- **edit** `src/pages/XCheese.tsx` — confirm dialogs + Key Features bullets.
- **edit** `src/components/xcheese/XCheeseStaking.tsx` — footnote text + config keys.

## Out of scope

- No registry/contributor changes.
- No UI restructure beyond text updates.
- No backend.
