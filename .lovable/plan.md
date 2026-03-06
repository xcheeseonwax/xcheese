

# Rewrite the xCHEESE Simulation in plan.md

The simulation was previously presented in chat but never saved to the plan file. It also had a logical error: A6 unstaked far more than they deposited.

## What changes

Rewrite the simulation with **5 actors** where every unstake is bounded by what the actor actually staked. The revised actor list:

| Actor | Action Profile | Deposit |
|-------|---------------|---------|
| A1 | Whale depositor | 500,000 CHEESE |
| A2 | Medium depositor, later does large standard unstake (triggers rebalance) | 300,000 CHEESE |
| A3 | Small depositor, instant unstakes part of holdings | 150,000 CHEESE |
| A4 | Deposits during rebalance period | 200,000 CHEESE |
| A5 | Late depositor, small instant unstake | 100,000 CHEESE |

Key fix: A2 deposits 300k on Day 1, then requests a standard unstake of ~250k xCHEESE on Day 4 (within their holdings). This is large enough relative to the liquid reserve to trigger a rebalance, but logically consistent with their deposit.

## What gets written

The full simulation (Days 1-10) plus the Bug 3 discovery, DEX arbitrage analysis, and summary table will be appended to `.lovable/plan.md` after the existing security audit content. All math will be recomputed from scratch with the corrected actor set.

## Scope

- Single file edit: `.lovable/plan.md`
- Append the simulation section after the existing audit content
- Correct all running totals (B, S, L, St, P, R) step by step
- Include the Bug 3 finding (donation branch ignoring `pending_unstake_total`)
- Include DEX arbitrage band analysis

