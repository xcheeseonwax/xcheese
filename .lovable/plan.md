

# xCHEESE Protocol Simulation — 10 Days, 5 Actors

## Actors

| Actor | Profile | Deposit |
|-------|---------|---------|
| A1 | Whale, early depositor | 500,000 CHEESE |
| A2 | Medium depositor; later standard-unstakes ~250k xCHEESE (triggers rebalance) | 300,000 CHEESE |
| A3 | Small depositor; instant-unstakes part of holdings | 150,000 CHEESE |
| A4 | Deposits during emergency rebalance period | 200,000 CHEESE |
| A5 | Late depositor; small instant unstake | 100,000 CHEESE |

**Drip rate:** 35,000 CHEESE/year ≈ 96 CHEESE/day (claimed manually).

**Fee schedule:**
- Deposit: 1.5% total (1% to backing, 0.5% burned)
- Standard unstake: 0.5% burn fee, 72h cooldown
- Instant unstake: 5% penalty (4% stays in backing, 1% burned)

**Split:** 70% of net deposit → cheesecheese faucet, 30% → liquid reserve (during normal ops).

**Notation:** B = Backing, S = Supply (xCHEESE), L = Liquid reserve, St = Staked to faucet, P = Pending unstake claims, R = Rate (B/S).

All amounts in CHEESE (4 decimal places) unless noted. Integer arithmetic (truncation, no rounding).

---

## Day 1 — Genesis deposits

### A1 deposits 500,000 CHEESE

- Total fee: 500,000 × 1.5% = **7,500** (burn: 2,500 | backing: 5,000)
- Net deposit (user_amount): 500,000 − 7,500 = **492,500**
- First deposit → 1:1 ratio → Mint: **492,500 xCHEESE**
- Backing added: user_amount + backing_fee = 492,500 + 5,000 = **497,500**
- Faucet (70%): 492,500 × 70% = **344,750**
- Reserve (30% + backing_fee): 492,500 − 344,750 + 5,000 = **152,750**

| B | S | L | St | P | R |
|---|---|---|---|---|---|
| 497,500 | 492,500 | 152,750 | 344,750 | 0 | 1.01015 |

A1 holds: **492,500 xCHEESE**

### A2 deposits 300,000 CHEESE

- Fee: 300,000 × 1.5% = **4,500** (burn: 1,500 | backing: 3,000)
- Net: 300,000 − 4,500 = **295,500**
- Mint: 295,500 × 492,500 / 497,500 = **292,530 xCHEESE**
- Backing added: 295,500 + 3,000 = **298,500**
- Faucet: 295,500 × 70% = **206,850**
- Reserve: 295,500 − 206,850 + 3,000 = **91,650**

| B | S | L | St | P | R |
|---|---|---|---|---|---|
| 796,000 | 785,030 | 244,400 | 551,600 | 0 | 1.01396 |

A2 holds: **292,530 xCHEESE**

---

## Day 2 — A3 deposits

### A3 deposits 150,000 CHEESE

- Fee: 150,000 × 1.5% = **2,250** (burn: 750 | backing: 1,500)
- Net: 147,750
- Mint: 147,750 × 785,030 / 796,000 = **145,721 xCHEESE**
- Backing added: 147,750 + 1,500 = 149,250
- Faucet: 147,750 × 70% = 103,425
- Reserve: 147,750 − 103,425 + 1,500 = 45,825

| B | S | L | St | P | R |
|---|---|---|---|---|---|
| 945,250 | 930,751 | 290,225 | 655,025 | 0 | 1.01558 |

A3 holds: **145,721 xCHEESE**

---

## Day 3 — Drip + A3 instant unstake

### Drip claimed: 288 CHEESE (3 days accumulated)

External donation branch: B += 288, L += 288.

Rebalance-up check: 32% of B = 32% × 945,538 = 302,572. L = 290,513. L < buffer → no rebalance-up.

| B | S | L | St | P | R |
|---|---|---|---|---|---|
| 945,538 | 930,751 | 290,513 | 655,025 | 0 | 1.01589 |

### A3 instant-unstakes 80,000 xCHEESE (out of 145,721)

- Full CHEESE value: 80,000 × 1.01589 = **81,271 CHEESE**
- Liquidity check: L = 290,513 ≥ 81,271 ✓
- 5% penalty: 81,271 × 5% = **4,063** (backing: 3,250 | burn: 813)
- User receives: 81,271 − 4,063 = **77,208 CHEESE**
- B reduced by user_receives + burn = 77,208 + 813 = **78,021**
- L reduced by user_receives + burn = **78,021**
- S reduced by 80,000

| B | S | L | St | P | R |
|---|---|---|---|---|---|
| 867,517 | 850,751 | 212,492 | 655,025 | 0 | 1.01971 |

Rate climbs from 1.01589 → 1.01971. The 4% backing penalty (3,250 CHEESE) stays in backing, boosting rate for remaining holders.

A3 now holds: 145,721 − 80,000 = **65,721 xCHEESE**

---

## Day 4 — A2 standard unstake triggers rebalance

### A2 requests standard unstake: 250,000 xCHEESE (out of 292,530)

- Full CHEESE value: 250,000 × 1.01971 = **254,927 CHEESE**
- 0.5% burn fee: 254,927 × 0.5% = **1,274**
- cheese_owed (A2 gets after 72h): 254,927 − 1,274 = **253,653 CHEESE**
- xCHEESE burned immediately: S -= 250,000
- B reduced by full value: B -= 254,927
- L reduced by burn fee only: L -= 1,274
- P increased: P += 253,653

| B | S | L | St | P | R |
|---|---|---|---|---|---|
| 612,590 | 600,751 | 211,218 | 655,025 | 253,653 | 1.01971 |

Rate unchanged — standard unstake burns xCHEESE and removes backing at the exact ratio.

A2 now holds: 292,530 − 250,000 = **42,530 xCHEESE** (plus pending claim of 253,653 CHEESE)

### check_and_rebalance fires:

- 10% of B = 61,259. L = 211,218 (above 10% ✓)
- But L (211,218) < P (253,653) — **cannot cover pending claims!**
- **Emergency rebalance triggered:** unstake entire 655,025 from cheesecheese
- 72h cooldown begins. All unstaking blocked.

| B | S | L | St | P | R |
|---|---|---|---|---|---|
| 612,590 | 600,751 | 211,218 | 0 (pending refund) | 253,653 | 1.01971 |

### Drip: 96 CHEESE (emergency mode — 100% liquid)

B += 96, L += 96. No rebalance-up during emergency.

| B | S | L | St | P | R |
|---|---|---|---|---|---|
| 612,686 | 600,751 | 211,314 | 0 | 253,653 | 1.01987 |

---

## Day 5 — Deposit during emergency

### A4 deposits 200,000 CHEESE (emergency mode: 100% liquid)

- Fee: 200,000 × 1.5% = **3,000** (burn: 1,000 | backing: 2,000)
- Net: 197,000
- Mint: 197,000 × 600,751 / 612,686 = **193,237 xCHEESE**
- Emergency mode: all goes liquid. Reserve: 197,000 + 2,000 = **199,000**
- Backing added: 199,000

| B | S | L | St | P | R |
|---|---|---|---|---|---|
| 811,686 | 793,988 | 410,314 | 0 | 253,653 | 1.02229 |

A4 holds: **193,237 xCHEESE**

### Drip: 96 CHEESE (100% liquid)

| B | S | L | St | P | R |
|---|---|---|---|---|---|
| 811,782 | 793,988 | 410,410 | 0 | 253,653 | 1.02241 |

---

## Day 6 — More drip, waiting for rebalance

### Drip: 96 CHEESE (100% liquid)

| B | S | L | St | P | R |
|---|---|---|---|---|---|
| 811,878 | 793,988 | 410,506 | 0 | 253,653 | 1.02253 |

---

## Day 7 — Finalize rebalance (72h elapsed from Day 4)

### Someone calls processemerg

1. Contract clears emergency flag, sets staked_to_faucet = 0
2. Calls `refund` on cheesecheese → **655,025 CHEESE** returns
3. Transfer notification fires (STAKING_CONTRACT branch):
   - L += 655,025 → **1,065,531**
   - target = max(30% × 811,878, 253,653) = max(243,563, 253,653) = **253,653**
   - surplus = 1,065,531 − 253,653 = **811,878**
   - Re-stake 811,878 to faucet

| B | S | L | St | P | R |
|---|---|---|---|---|---|
| 811,878 | 793,988 | 253,653 | 811,878 | 253,653 | 1.02253 |

L exactly equals P. Claims are covered.

### A2 claims 253,653 CHEESE (cooldown elapsed from Day 4)

- L -= 253,653
- P -= 253,653
- check_and_rebalance: 10% of B = 81,188. L = 0 < 81,188 → **rebalance triggered again!**
- Unstake entire 811,878 from faucet. 72h cooldown begins.

| B | S | L | St | P | R |
|---|---|---|---|---|---|
| 811,878 | 793,988 | 0 | 0 (pending refund) | 0 | 1.02253 |

Note: L = 0 is dangerous but P = 0, so no one is owed anything. Instant unstakes are blocked during emergency anyway.

### Drip: 96 CHEESE (emergency mode, 100% liquid)

| B | S | L | St | P | R |
|---|---|---|---|---|---|
| 811,974 | 793,988 | 96 | 0 | 0 | 1.02265 |

---

## Day 8 — A5 deposits during second rebalance

### A5 deposits 100,000 CHEESE (emergency mode: 100% liquid)

- Fee: 100,000 × 1.5% = **1,500** (burn: 500 | backing: 1,000)
- Net: 98,500
- Mint: 98,500 × 793,988 / 811,974 = **96,321 xCHEESE**
- Reserve: 98,500 + 1,000 = **99,500** (100% liquid)

| B | S | L | St | P | R |
|---|---|---|---|---|---|
| 911,474 | 890,309 | 99,596 | 0 | 0 | 1.02377 |

A5 holds: **96,321 xCHEESE**

### Drip: 96 CHEESE

| B | S | L | St | P | R |
|---|---|---|---|---|---|
| 911,570 | 890,309 | 99,692 | 0 | 0 | 1.02388 |

---

## Day 9 — Drip

### Drip: 96 CHEESE (still in emergency)

| B | S | L | St | P | R |
|---|---|---|---|---|---|
| 911,666 | 890,309 | 99,788 | 0 | 0 | 1.02399 |

---

## Day 10 — Finalize second rebalance, final activity

### processemerg called (72h from Day 7 claim)

Refund: **811,878 CHEESE** returns.

- L += 811,878 → **911,666**
- target = max(30% × 911,666, 0) = **273,500**
- surplus = 911,666 − 273,500 = **638,166**
- Re-stake 638,166

| B | S | L | St | P | R |
|---|---|---|---|---|---|
| 911,666 | 890,309 | 273,500 | 638,166 | 0 | 1.02399 |

### A5 instant-unstakes 30,000 xCHEESE (out of 96,321)

- Full value: 30,000 × 1.02399 = **30,719 CHEESE**
- Liquidity check: 273,500 ≥ 30,719 ✓
- 5% penalty: 30,719 × 5% = **1,535** (backing: 1,228 | burn: 307)
- User receives: 30,719 − 1,535 = **29,184 CHEESE**
- B -= 29,184 + 307 = **29,491**
- L -= 29,491
- S -= 30,000

| B | S | L | St | P | R |
|---|---|---|---|---|---|
| 882,175 | 860,309 | 244,009 | 638,166 | 0 | 1.02541 |

A5 now holds: 96,321 − 30,000 = **66,321 xCHEESE**

### Drip: 96 CHEESE

Rebalance-up check: 32% × 882,271 = 282,327. L = 244,105 < buffer → no rebalance.

| B | S | L | St | P | R |
|---|---|---|---|---|---|
| 882,271 | 860,309 | 244,105 | 638,166 | 0 | 1.02552 |

---

## Final Holdings

| Actor | xCHEESE held | CHEESE value (at R=1.02552) | Action summary |
|-------|-------------|----------------------------|----------------|
| A1 | 492,500 | 505,072 | Deposited 500k, held |
| A2 | 42,530 | 43,616 | Deposited 300k, unstaked 250k xCHEESE, claimed 253,653 CHEESE |
| A3 | 65,721 | 67,398 | Deposited 150k, instant-unstaked 80k xCHEESE for 77,208 CHEESE |
| A4 | 193,237 | 198,168 | Deposited 200k during emergency |
| A5 | 66,321 | 68,013 | Deposited 100k, instant-unstaked 30k xCHEESE for 29,184 CHEESE |

---

## 10-Day Summary

| Metric | Day 1 | Day 10 | Change |
|--------|-------|--------|--------|
| Rate (CHEESE/xCHEESE) | 1.01015 | 1.02552 | +1.52% |
| Total Backing | 497,500 | 882,271 | — |
| xCHEESE Supply | 492,500 | 860,309 | — |
| Rebalance Events | 0 | 2 | — |
| CHEESE burned (est.) | 2,500 | ~7,844 | Permanent deflation |

**Rate never decreases** — deposits, fees, instant-unstake penalties, and drip all push it upward. Standard unstakes and claims are rate-neutral.

---

## Bug 3 Discovery — HIGH Severity

### Problem

The external donation/drip branch (line 140 of `xcheese.cpp`) calculates rebalance-up target as:

```cpp
int64_t target_liquid = (cfg.cheese_backing.amount * LIQUID_PERCENT) / 100;
```

This ignores `pending_unstake_total`. If P > 30% of B, a drip can trigger a re-stake that drains liquidity below what's owed to pending claimants.

### How it manifests

After Day 7's processemerg, if the drip branch fired before A2 claimed, it would compute:

- target = 30% × 811,878 = 243,563
- But P = 253,653 (higher!)
- It would stake away liquidity below P, causing A2's claim to fail

### The STAKING_CONTRACT branch (line 115-117) does it correctly:

```cpp
int64_t target_liquid = std::max(
    (cfg.cheese_backing.amount * LIQUID_PERCENT) / 100,
    cfg.pending_unstake_total.amount
);
```

### Fix

Replace line 140 with the same `std::max(...)` pattern:

```cpp
int64_t target_liquid = std::max(
    (cfg.cheese_backing.amount * LIQUID_PERCENT) / 100,
    cfg.pending_unstake_total.amount
);
```

---

## DEX Arbitrage Dynamics

### Price floor (~0.95× protocol rate)

If DEX price < protocol rate × 0.95:
1. Buy xCHEESE cheaply on DEX
2. Instant-unstake at protocol rate minus 5% penalty
3. Profit = protocol_rate × 0.95 − DEX_price

At R = 1.025, floor ≈ **0.974 CHEESE/xCHEESE**.

### Soft ceiling (~1.015× protocol rate)

If DEX price > protocol rate × 1.015:
1. Deposit CHEESE into protocol (1.5% fee)
2. Sell minted xCHEESE on DEX at premium
3. Profit = DEX_price − protocol_rate × 1.015

At R = 1.025, ceiling ≈ **1.040 CHEESE/xCHEESE**.

### Impact on protocol

| Arbitrage direction | Protocol effect |
|--------------------|----------------|
| Floor buy (instant unstake) | 4% stays in backing, 1% burned → rate ↑ |
| Floor buy (standard unstake) | 0.5% burned → modest rate ↑ |
| Ceiling sell (deposit + sell) | 1% to backing, 0.5% burned → rate ↑ |

Every arbitrage interaction pays fees. The protocol benefits regardless of direction.

```
 DEX Price
    ^
    |  ~1.015× ----  Soft ceiling (deposit arbitrage)
    |  1.000× ----  Protocol rate (grows over time)
    |  ~0.950× ----  Hard floor (instant unstake arb)
    +----------------------------------------> Time
```
