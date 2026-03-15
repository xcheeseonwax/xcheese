

# Restructure xCHEESE: xSOV-Style Model (Updated Fees)

## Fee Structure Update

The user wants to keep the 0.5% burn fee on both deposit and redemption:

```text
DEPOSIT:  1.0% to backing + 0.5% burned to eosio.null = 1.5% total
REDEEM:   0.5% burned to eosio.null (deducted from CHEESE payout)
```

This is the only change from the previously approved plan. Everything else remains the same — no lockups, no cheesecheese staking, no emergency rebalance, no WaxDAO drip, instant redemption.

## Summary of All Changes (12 files)

| Action | File | What changes |
|--------|------|-------------|
| Rewrite | `contracts/xcheese/xcheese.hpp` | Remove cooldown/staking/emergency constants & tables. Keep `DEPOSIT_BACKING_FEE_BPS=100`, `DEPOSIT_BURN_FEE_BPS=50`, `UNSTAKE_BURN_FEE_BPS=50`. Remove `unstakes_table`, simplify `config_s` to just `cheese_backing` + `xcheese_supply`. Remove `claimunstake`, `processemerg`, `claimescrow` actions. Add `claimrewards`. |
| Rewrite | `contracts/xcheese/xcheese.cpp` | Deposit: 1% backing + 0.5% burn, mint xCHEESE for remainder. Redeem: calculate CHEESE at ratio, deduct 0.5% burn, send rest instantly. Add `claimrewards` (claims WAX vote rewards → swaps to CHEESE → adds to backing). Remove all cooldown/staking/emergency/escrow logic. |
| No change | `contracts/xcheestoken/` | Token contract unchanged. |
| Update | `src/lib/xcheese.ts` | Remove cooldown/instant-unstake/emergency config & types. Keep `depositBurnFeePercent: 0.5` and `unstakeBurnFeePercent: 0.5`. Remove `UnstakeRecord`, `fetchUserUnstakes`, cooldown helpers, instant unstake helpers. Simplify `calculateCheeseForXCheese` to apply 0.5% burn. Replace action builders with simple stake/unstake/claimRewards. |
| Update | `src/hooks/useXCheeseStats.ts` | Remove emergency/liquid/staked state and countdown timers. |
| Delete | `src/hooks/useXCheesePendingUnstakes.ts` | No pending unstakes anymore. |
| Update | `src/components/xcheese/XCheeseStaking.tsx` | 2 tabs (Stake/Unstake). Stake shows "1.5% fee (1% backing, 0.5% burned)". Unstake shows "0.5% burn fee" and instant redemption. Remove instant unstake toggle, pending tab. |
| Update | `src/components/xcheese/XCheeseStats.tsx` | Remove Liquid Reserve, Est. APY. Keep Exchange Rate, TVL, Supply. |
| Delete | `src/components/xcheese/EmergencyStatus.tsx` | No emergency system. |
| Delete | `src/components/xcheese/PendingUnstakes.tsx` | No pending unstakes. |
| Rename+Update | `ClaimDrip.tsx` → `ClaimRewards.tsx` | "Claim WAX vote rewards" instead of "Claim Drip". Calls `claimrewards` action. |
| Update | `src/components/xcheese/SimulationPopup.tsx` | Remove emergency/drip/instant-penalty references. Show fee-driven rate growth only. |
| Update | `src/pages/XCheese.tsx` | Remove emergency/pending unstake handlers & state. Rename drip → rewards. Update feature list. |

