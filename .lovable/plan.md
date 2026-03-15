

# Rename "burn" → "null" (CHEESE) and "retire" (xCHEESE)

## Changes

### Smart Contract

**`contracts/xcheese/xcheese.hpp`**
- Comments: "burn" → "null" for CHEESE references
- Rename `DEPOSIT_BURN_FEE_BPS` → `DEPOSIT_NULL_FEE_BPS`
- Rename `REDEEM_BURN_FEE_BPS` → `REDEEM_NULL_FEE_BPS`
- `BURN_ACCOUNT` → `NULL_ACCOUNT`

**`contracts/xcheese/xcheese.cpp`**
- All comments: CHEESE "burn" → "null", xCHEESE "burn" → "retire"
- Variable names: `burn_fee` → `null_fee`, `burn_amount` → `null_amount`, `burn_fee_amount` → `null_fee_amount`
- Memo strings: `"xCHEESE deposit burn"` → `"xCHEESE deposit null"`, `"xCHEESE redemption burn fee"` → `"xCHEESE redemption null fee"`, `"xCHEESE redeem burn"` → `"xCHEESE redeem retire"`

### Frontend

**`src/lib/xcheese.ts`**
- `depositBurnFeePercent` → `depositNullFeePercent`
- `redeemBurnFeePercent` → `redeemNullFeePercent`
- `burnFee` variable → `nullFee`

**`src/pages/XCheese.tsx`**
- Confirmation dialogs: "burned" → "nulled"
- Key Features list: "burned" → "nulled", "burn fee" → "null fee"

**`src/components/xcheese/XCheeseStaking.tsx`**
- Fee descriptions: "burned" → "nulled", "burn fee" → "null fee"

**`src/pages/About.tsx`**
- "burn fee" → "null fee", "burn" → "nulled"

