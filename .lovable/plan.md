
# xCHEESE xSOV-Style — Completed

## Architecture

- **100% liquid reserves** — no cheesecheese staking
- **Instant redemption** — no 72h cooldown, no lockups
- **1.5% deposit fee** (1% backing + 0.5% burned)
- **0.5% redemption burn fee**
- **Vote rewards** via `claimrewards` → `claimgbmvote` → Alcor swap → auto-compound

## Security Fixes Applied

### Input Sanitization & Precision
- `sanitizeAmount()` validates: positive, finite, ≤ 21M, truncates to 4 decimals
- Applied in `buildMintAction` and `buildRedeemAction` before formatting
- `formatAsset` uses `Math.floor` truncation before `toFixed` to prevent floating-point over-rounding
- Number inputs have `min="0"` and `step="0.0001"` HTML attributes

### Input Clear on Success Only
- `onMint`/`onRedeem` now return `Promise<boolean>`
- Staking component only clears input fields when the transaction succeeds
- Prevents user confusion from premature field clearing

### MAX Button Fix
- Removed incorrect `/1.015` fee adjustment — contract deducts fee internally
- MAX now sends full balance truncated to 4 decimals

### Amount Validation
- `handleMint`/`handleRedeem` in XCheese.tsx validate via `sanitizeAmount` before any transaction
- Shows toast error for invalid amounts

## Vote Reward Cooldown Timer
- `claimrewards` has a natural 24h cooldown via `eosio::claimgbmvote` (not a security issue)
- Frontend fetches `last_claim_time` from `eosio::voters` table (cheese.null pattern)
- `useClaimCooldown` hook provides 1-second countdown timer
- ClaimRewards component shows "Next claim in: Xh Xm Xs" or "Ready!"
- Button disabled when cooldown is active

## Known Contract-Level Issue
- Alcor swap in `swap_wax_to_cheese` has hardcoded `0.0000 CHEESE` minimum output (no slippage protection)
- Requires contract update to add minimum output calculation based on price floor
