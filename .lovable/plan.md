
## Security Improvements from xSOV Reference

After analyzing the xSOV contract that has been running securely on EOS for years, I've identified several security patterns we can adopt to strengthen xCHEESE.

### Comparison Summary

| Security Pattern | xSOV | xCHEESE Current | Action |
|-----------------|------|-----------------|--------|
| Minimum deposit | 1 SOV (10000 units) | None | Add |
| Minimum unstake | 1 XSOV (10000 units) | None | Add |
| Zero-output check | Yes | No | Add |
| Explicit refill memo | Yes | Implicit | Optional |
| 1% deposit fee | Yes | Yes | Already done |
| int128 for math | No (uses long double) | Yes | Keep ours |
| Memo length check | Yes (256 bytes) | No | Add |

### Recommended Changes

| File | Change | Security Benefit |
|------|--------|------------------|
| `contracts/xcheese/xcheese.hpp` | Add `MIN_DEPOSIT` and `MIN_UNSTAKE` constants | Prevents dust attacks |
| `contracts/xcheese/xcheese.cpp` | Add minimum amount checks in transfer handlers | Prevents rounding exploits |
| `contracts/xcheese/xcheese.cpp` | Add zero-output validation before transfers | Prevents failed transactions |
| `contracts/xcheese/xcheese.cpp` | Add memo length validation (256 bytes max) | Prevents RAM abuse |
| `src/lib/xcheese.ts` | Add minimum amounts to frontend validation | Better UX |

---

### Technical Details

#### 1. Add Constants in `xcheese.hpp`

```cpp
// Minimum amounts (prevent dust attacks and rounding exploits)
static constexpr int64_t MIN_DEPOSIT_AMOUNT = 10000;  // 1.0000 CHEESE
static constexpr int64_t MIN_UNSTAKE_AMOUNT = 10000;  // 1.0000 xCHEESE

// Memo length limit
static constexpr uint32_t MAX_MEMO_LENGTH = 256;
```

#### 2. Update `on_cheese_transfer` (Staking)

Add at the start of the stake handler:

```cpp
if (memo == "stake") {
    // New: Validate memo length
    check(memo.size() <= MAX_MEMO_LENGTH, "Memo exceeds 256 bytes");
    
    // New: Enforce minimum deposit
    check(quantity.amount >= MIN_DEPOSIT_AMOUNT, 
          "Minimum deposit is 1.0000 CHEESE");
    
    // ... existing logic ...
    
    // New: Validate output before issuing
    check(xcheese_to_mint.amount > 0, "Output too small after fees");
}
```

#### 3. Update `on_xcheese_transfer` (Unstaking)

Add at the start of unstake handlers:

```cpp
if (memo == "unstake" || memo == "instantunstake") {
    // New: Validate memo length
    check(memo.size() <= MAX_MEMO_LENGTH, "Memo exceeds 256 bytes");
    
    // New: Enforce minimum unstake
    check(quantity.amount >= MIN_UNSTAKE_AMOUNT, 
          "Minimum unstake is 1.0000 xCHEESE");
    
    // ... existing logic ...
}

// For standard unstake
if (memo == "unstake") {
    asset cheese_owed = calculate_cheese_for_xcheese(quantity, cfg);
    
    // New: Validate output
    check(cheese_owed.amount > 0, "Withdrawal amount too small");
    
    // ... existing logic ...
}

// For instant unstake
if (memo == "instantunstake") {
    // ... existing calculation ...
    
    // New: Validate output after penalty
    check(user_payout.amount > 0, "Payout too small after penalty");
    
    // ... existing logic ...
}
```

#### 4. Update Frontend Validation

```typescript
// In XCHEESE_CONFIG
minDeposit: 1.0,       // 1.0000 CHEESE minimum
minUnstake: 1.0,       // 1.0000 xCHEESE minimum

// In XCheeseStaking.tsx
const isValidStakeAmount = stakeAmountNum >= XCHEESE_CONFIG.minDeposit;
const isValidUnstakeAmount = unstakeAmountNum >= XCHEESE_CONFIG.minUnstake;

// Show warning if below minimum
{stakeAmountNum > 0 && stakeAmountNum < XCHEESE_CONFIG.minDeposit && (
  <p className="text-xs text-destructive text-center">
    Minimum deposit is {XCHEESE_CONFIG.minDeposit} CHEESE
  </p>
)}
```

---

### Why These Matter

1. **Minimum amounts**: Prevent attackers from exploiting integer division rounding by depositing tiny amounts repeatedly

2. **Zero-output checks**: Prevent wasted transactions that would fail anyway, improving UX

3. **Memo length limits**: Prevent RAM exhaustion attacks where attackers pass very long memos

4. **Note on math precision**: xSOV uses `long double` for calculations which can lose precision. xCHEESE already uses `int128_t` which is safer for financial calculations - keep this approach

---

### What We're NOT Adopting from xSOV

| Pattern | Reason to Skip |
|---------|----------------|
| Single contract | Separated architecture better for DEX trading |
| `long double` math | `int128_t` is more precise for assets |
| `xtransfer` action | Not needed - standard `transfer` works fine |
| Memo-based user routing in retire | Our `on_notify` pattern is cleaner |
