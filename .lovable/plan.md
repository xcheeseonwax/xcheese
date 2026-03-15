

# Merged Plan: Security Fixes + Vote Reward Cooldown Timer

## 1. Input Sanitization & Precision (`src/lib/xcheese.ts`)
- Add `sanitizeAmount(amount: number): number` — validates positive, finite, ≤ 21M, truncates to 4 decimals via `Math.floor(amount * 10000) / 10000`
- Apply in `buildMintAction` and `buildRedeemAction` before `formatAsset`
- Fix `formatAsset` to truncate before `toFixed` to prevent floating-point over-rounding
- Add `fetchVoterInfo(account)` — fetches `eosio::voters` table for `xcheeseliqst` to get `last_claim_time`
- Add `CLAIM_COOLDOWN_MS = 24 * 60 * 60 * 1000`, `getTimeUntilNextClaim()`, `formatCountdown()` helpers

## 2. Fix Input Clear & MAX Button (`src/components/xcheese/XCheeseStaking.tsx`)
- Change `onMint`/`onRedeem` props to return `Promise<boolean>` — only clear input on success
- Remove `/1.015` from `handleMaxMint` — fee is deducted internally by contract, user sends full balance (truncated to 4 decimals)
- Add `min="0"` and `step="0.0001"` to number inputs

## 3. Amount Validation (`src/pages/XCheese.tsx`)
- Add guards at top of `handleMint`/`handleRedeem`: `isFinite`, `> 0`, `≤ 21000000`
- Make handlers return `Promise<boolean>` so staking component knows success/failure for input clearing
- Already has confirmation dialogs and fresh data fetching from previous implementation

## 4. Claim Cooldown Timer (new: `src/hooks/useClaimCooldown.ts`)
- Fetch voter info for `xcheeseliqst` on 30s interval
- Run 1-second countdown via `setInterval`
- Expose: `canClaim`, `formattedCountdown`, `isLoading`

## 5. ClaimRewards UI Update (`src/components/xcheese/ClaimRewards.tsx`)
- Use `useClaimCooldown` hook
- Disable button when `!canClaim`
- Show "Next claim in: Xh Xm Xs" or "Ready!" below the description

## 6. Update `.lovable/plan.md`
- Document all security fixes and cooldown timer as completed items

