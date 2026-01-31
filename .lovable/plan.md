
# Remove Faucet Claiming from xCHEESE Protocol

## Overview

The xCHEESE protocol will no longer claim CHEESE rewards from the `cheesefaucet` contract. Instead, backing will increase through:
1. **WAX vote rewards** - claimed and swapped to CHEESE via Alcor
2. **External donations** - other smart contracts randomly sending CHEESE to increase backing

The protocol will continue to **stake CHEESE to the cheesecheese staking contract** at the 70/30 split ratio.

---

## Summary of Changes

| Area | File | Changes |
|------|------|---------|
| Smart Contract | `xcheese.hpp` | Remove `MIN_FAUCET_STAKE`, `SECONDS_PER_DAY`, `FAUCET_CONTRACT`, `last_faucet_claim`, `get_utc_day()` declaration. Update comments. |
| Smart Contract | `xcheese.cpp` | Remove faucet claim logic from `claimyield()`, remove `get_utc_day()` function. Update comments. |
| Frontend Lib | `src/lib/xcheese.ts` | Remove `minFaucetStake`, `last_faucet_claim`, faucet-related functions. Update APY comments. |
| Hook | `src/hooks/useXCheeseStats.ts` | Remove `canClaimYield`, `nextClaimCountdown` logic and countdown timer. |
| UI Stats | `src/components/xcheese/XCheeseStats.tsx` | Remove "Next Yield Claim" card, change grid to 3 columns. |
| UI Staking | `src/components/xcheese/XCheeseStaking.tsx` | Remove "Claim Yield" card, remove related props. Update APY info text. |
| Page | `src/pages/XCheese.tsx` | Remove claim yield handler/state, update yield sources from 3 to 2. |

---

## Detailed Changes

### 1. Smart Contract Header (`contracts/xcheese/xcheese.hpp`)

**Remove constants:**
- Line 20-21: `MIN_FAUCET_STAKE` (no longer needed)
- Line 30-31: `SECONDS_PER_DAY` (only used for UTC day calculation)
- Line 40: `FAUCET_CONTRACT` constant

**Remove from `config_s` struct:**
- Line 73-74: `last_faucet_claim` field

**Remove from private functions:**
- Line 198: `get_utc_day()` declaration

**Update comments:**
- Line 22-23: Change "Split ratios (70% to faucet, 30% liquid)" to "Split ratios (70% staked, 30% liquid)"
- Line 63-64: Change "CHEESE currently staked to cheesecheese faucet" to "CHEESE currently staked to cheesecheese"
- Line 172-174: Update `claimyield` comment to remove faucet claim reference

---

### 2. Smart Contract Implementation (`contracts/xcheese/xcheese.cpp`)

**Update `claimyield()` action (lines 277-340):**
- Remove STEP 1 entirely (lines 287-303) - the faucet claim logic
- Update comment to reflect only WAX rewards + swap
- Renumber remaining steps

**Before (claimyield):**
```cpp
// STEP 1: Claim CHEESE from cheesefaucet
uint32_t current_day = get_utc_day(now);
uint32_t last_claim_day = get_utc_day(cfg.last_faucet_claim);

if (current_day > last_claim_day && cfg.staked_to_faucet.amount >= MIN_FAUCET_STAKE) {
    action(...FAUCET_CONTRACT, "claim"...).send();
    cfg.last_faucet_claim = now;
}

// STEP 2: Claim WAX vote rewards
// STEP 3: Swap WAX -> CHEESE
```

**After (claimyield):**
```cpp
// STEP 1: Claim WAX vote rewards
action(...SYSTEM_CONTRACT, "claimgbmvote"...).send();

// STEP 2: Swap WAX -> CHEESE via Alcor V2
// ... (same as before)
```

**Remove helper function:**
- Lines 421-423: Remove `get_utc_day()` function entirely

**Update comments:**
- Line 338: Change "from faucet + swap" to "from swap + external donations"
- Line 53: Update comment about 70% going to "cheesecheese" (not "faucet")

---

### 3. Frontend Library (`src/lib/xcheese.ts`)

**Remove from config (line 21):**
```typescript
// DELETE: minFaucetStake: 50000000,
```

**Remove from interface (line 46):**
```typescript
// DELETE: last_faucet_claim: number;
```

**Remove functions:**
- Lines 171-180: `getUtcMidnight()` - no longer needed
- Lines 182-186: `getSecondsUntilUtcMidnight()` - no longer needed
- Lines 208-220: `canClaimFaucet()` - no longer needed

**Update APY comment (lines 450-454):**
```typescript
// Default estimated APY based on WAX vote rewards + external donations
export function getEstimatedAPY(): number {
  // Estimate based on WAX vote rewards and external CHEESE donations
  // This is a placeholder - real APY should be calculated from historical data
  return 12.0; // Conservative estimate without faucet
}
```

---

### 4. Stats Hook (`src/hooks/useXCheeseStats.ts`)

**Remove imports (lines 7-8):**
```typescript
// DELETE: getSecondsUntilUtcMidnight,
// DELETE: canClaimFaucet,
```

**Remove from interface (lines 33-35):**
```typescript
// DELETE: canClaimYield: boolean;
// DELETE: nextClaimCountdown: number;
```

**Remove state (line 52):**
```typescript
// DELETE: const [nextClaimCountdown, setNextClaimCountdown] = useState(0);
```

**Remove from countdown timer effect (lines 77-79):**
```typescript
// DELETE: setNextClaimCountdown(getSecondsUntilUtcMidnight());
```

**Remove from return (lines 117-118):**
```typescript
// DELETE: canClaimYield: canClaimFaucet(config),
// DELETE: nextClaimCountdown,
```

---

### 5. Stats Component (`src/components/xcheese/XCheeseStats.tsx`)

**Remove import (line 5):**
```typescript
// Change: TrendingUp, Clock, PiggyBank, RefreshCw
// To: TrendingUp, PiggyBank, RefreshCw
```

**Remove import (line 2):**
```typescript
// DELETE: formatCountdown from '@/lib/xcheese'
```

**Change grid layout (line 12 and 36):**
```tsx
// Change: lg:grid-cols-4
// To: lg:grid-cols-3
```

**Change skeleton count (line 13):**
```tsx
// Change: [...Array(4)]
// To: [...Array(3)]
```

**Remove entire "Next Yield Claim" card (lines 91-113):**
Delete the entire fourth card that shows the yield claim countdown.

---

### 6. Staking Component (`src/components/xcheese/XCheeseStaking.tsx`)

**Remove props (lines 35, 39, 49, 53):**
```typescript
// DELETE: onClaimYield?: () => void;
// DELETE: isClaimingYield?: boolean;
// DELETE: onClaimYield,
// DELETE: isClaimingYield = false,
```

**Remove imports (line 9):**
```typescript
// DELETE: formatCountdown from imports
```

**Remove unused icon imports (lines 18-19):**
```typescript
// DELETE: Sparkles, Zap from imports (if only used in claim yield card)
```

**Remove entire "Claim Yield for Everyone" card (lines 104-154):**
Delete the entire prominent claim yield button/card section.

**Update APY info text (line 231):**
```tsx
// Change: "70% auto-staked to faucet, 30% liquid. All yield compounds automatically."
// To: "70% staked to cheesecheese, 30% liquid. Yield from WAX rewards & donations."
```

---

### 7. XCheese Page (`src/pages/XCheese.tsx`)

**Remove state (line 18):**
```typescript
// DELETE: const [isClaimingYield, setIsClaimingYield] = useState(false);
```

**Remove handler (lines 47-51):**
```typescript
// DELETE: const handleClaimYield = async () => { ... };
```

**Remove props from XCheeseStaking (around line 78):**
```typescript
// DELETE: onClaimYield={handleClaimYield}
// DELETE: isClaimingYield={isClaimingYield}
```

**Update Yield Sources info card (lines 83-95):**
- Change subtitle from "three sources" to "two sources"
- Remove item 01 (CHEESE from cheesefaucet)
- Renumber remaining items

**Before:**
```tsx
<li>01 - CHEESE from cheesefaucet (daily faucet rewards)</li>
<li>02 - WAX from vote rewards (staked WAX voting for a proxy)</li>
<li>03 - WAX → CHEESE conversion via Alcor V2 AMM</li>
```

**After:**
```tsx
<li>01 - WAX vote rewards (staked WAX voting for a proxy)</li>
<li>02 - WAX → CHEESE conversion via Alcor V2 AMM</li>
<li>03 - External CHEESE donations from partner contracts</li>
```

**Update Key Features card (around line 99):**
```tsx
// Change: "70/30 split: 70% earns faucet yield, 30% stays liquid"
// To: "70/30 split: 70% staked to cheesecheese, 30% stays liquid"
```

---

## How External Donations Work

The existing `on_cheese_transfer` handler already supports external backing donations. When CHEESE is sent to the contract **without** the "stake" memo, it goes directly to backing:

```cpp
} else {
    // Compound: just add to backing (yield from external donations + swaps)
    cfg.cheese_backing += quantity;
    cfg.liquid_reserve += quantity;
    config.set(cfg, get_self());
}
```

This means other contracts can send CHEESE with any memo (or empty memo) and it will:
1. Increase `cheese_backing` - benefiting all xCHEESE holders
2. Increase `liquid_reserve` - improving instant unstake availability

No code changes needed for this functionality - it's already implemented.

---

## Technical Notes

- The 70/30 split for new stakes remains unchanged (70% to cheesecheese staking, 30% liquid)
- The `claimyield` action is still public and useful for claiming WAX vote rewards + swapping
- Unstaking flow (72h cooldown, instant unstake, emergency) remains unchanged
- APY estimate reduced from 15.5% to 12% as a conservative estimate without faucet rewards
