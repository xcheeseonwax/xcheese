

## Update Frontend to Reflect 1% Deposit Fee

### Problem

The frontend currently shows users will receive 100 xCHEESE for 100 CHEESE, but with the 1% deposit fee implemented in the smart contract, they should actually receive ~99 xCHEESE.

### Root Cause

The `calculateXCheeseForCheese` function in `src/lib/xcheese.ts` doesn't account for the deposit fee:

```typescript
// Current (incorrect)
export function calculateXCheeseForCheese(
  cheeseAmount: number,
  config: XCheeseConfig | null
): number {
  const rate = calculateExchangeRate(config);
  return cheeseAmount * rate.xcheesePerCheese;  // No fee deduction
}
```

### Solution

Update the calculation to deduct the 1% fee before applying the exchange rate, matching the smart contract logic.

### Summary of Changes

| File | Change |
|------|--------|
| `src/lib/xcheese.ts` | Add `depositFeePercent` to config, update `calculateXCheeseForCheese` to deduct fee |
| `src/components/xcheese/XCheeseStaking.tsx` | Add fee info text below the preview |

---

### Technical Details

#### 1. Add deposit fee constant to config

```typescript
// In XCHEESE_CONFIG
depositFeePercent: 1, // 1% deposit fee goes to backing
```

#### 2. Update calculateXCheeseForCheese function

```typescript
export function calculateXCheeseForCheese(
  cheeseAmount: number,
  config: XCheeseConfig | null
): number {
  const rate = calculateExchangeRate(config);
  
  // Apply 1% deposit fee (fee stays in backing, user gets xCHEESE for 99%)
  const feePercent = XCHEESE_CONFIG.depositFeePercent / 100;
  const amountAfterFee = cheeseAmount * (1 - feePercent);
  
  return amountAfterFee * rate.xcheesePerCheese;
}
```

#### 3. Update staking UI to show fee info

Add a small info line in the stake tab showing the fee breakdown:

```tsx
{stakeAmountNum > 0 && (
  <p className="text-xs text-muted-foreground text-center">
    1% fee ({(stakeAmountNum * 0.01).toFixed(4)} CHEESE) goes to backing
  </p>
)}
```

---

### Example Calculation

**Input**: User stakes 100 CHEESE at 1:1 ratio

| Step | Value |
|------|-------|
| Deposit | 100 CHEESE |
| Fee (1%) | 1 CHEESE |
| Amount for xCHEESE | 99 CHEESE |
| xCHEESE received | 99 xCHEESE |

The UI will now correctly show "99 xCHEESE" instead of "100 xCHEESE".

