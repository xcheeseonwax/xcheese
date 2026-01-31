

## Add 1% Deposit Fee to Increase Backing

### Overview

Add a 1% fee on all CHEESE deposits that goes directly to backing, benefiting existing xCHEESE holders by immediately increasing the exchange rate.

### How It Works

| Step | Current Behavior | New Behavior |
|------|------------------|--------------|
| User deposits 1000 CHEESE | All 1000 used for xCHEESE calculation | 990 CHEESE used for xCHEESE calculation |
| Fee | None | 10 CHEESE (1%) added to backing |
| Backing increase | +1000 CHEESE | +1000 CHEESE (includes fee) |
| xCHEESE minted | Based on 1000 CHEESE value | Based on 990 CHEESE value |

**Result**: Existing holders see an immediate boost to their xCHEESE value since the fee increases backing without minting corresponding xCHEESE.

### Summary of Changes

| File | Change |
|------|--------|
| `contracts/xcheese/xcheese.hpp` | Add `DEPOSIT_FEE_PERCENT` constant (1%) |
| `contracts/xcheese/xcheese.cpp` | Calculate xCHEESE based on 99% of deposit, add full amount to backing |

---

### Technical Details

#### 1. Add constant in `xcheese.hpp`

```cpp
static constexpr uint8_t DEPOSIT_FEE_PERCENT = 1;  // 1% deposit fee
```

#### 2. Update staking logic in `xcheese.cpp`

```cpp
if (memo == "stake") {
    // Calculate 1% deposit fee
    int64_t fee_amount = (quantity.amount * DEPOSIT_FEE_PERCENT) / 100;
    int64_t user_amount = quantity.amount - fee_amount;
    
    asset user_deposit = asset(user_amount, CHEESE_SYMBOL);
    
    // Calculate xCHEESE based on user's portion (99%)
    // Fee stays in backing, boosting ratio for existing holders
    asset xcheese_to_mint = calculate_xcheese_for_cheese(user_deposit, cfg);
    check(xcheese_to_mint.amount > 0, "Amount too small to stake");
    
    // Split user's portion: 70% to faucet, 30% to liquid reserve
    int64_t to_faucet = (user_amount * FAUCET_PERCENT) / 100;
    int64_t to_reserve = user_amount - to_faucet;
    
    // Fee goes entirely to liquid reserve (immediately available)
    to_reserve += fee_amount;
    
    asset faucet_amount = asset(to_faucet, CHEESE_SYMBOL);
    asset reserve_amount = asset(to_reserve, CHEESE_SYMBOL);
    
    // Full deposit (including fee) goes to backing
    cfg.cheese_backing += quantity;
    cfg.liquid_reserve += reserve_amount;
    cfg.staked_to_faucet += faucet_amount;
    cfg.xcheese_supply += xcheese_to_mint;
    
    // ... rest unchanged
}
```

---

### Example Calculation

**Scenario**: Pool has 10,000 CHEESE backing and 10,000 xCHEESE supply (1:1 ratio). User deposits 1,000 CHEESE.

| Metric | Before | After Deposit |
|--------|--------|---------------|
| Deposit | - | 1,000 CHEESE |
| Fee (1%) | - | 10 CHEESE |
| xCHEESE minted | - | 990 xCHEESE |
| Total backing | 10,000 | 11,000 CHEESE |
| Total xCHEESE | 10,000 | 10,990 xCHEESE |
| Exchange rate | 1.0000 | 1.0009 |

The fee creates an immediate ~0.09% gain for all existing holders.

