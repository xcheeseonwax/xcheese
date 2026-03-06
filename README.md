# xCHEESE — Liquid Staking for CHEESE on WAX

## What is xCHEESE?

xCHEESE is a **liquid staking token** for CHEESE on the WAX blockchain. It works similarly to how [LSWAX](https://waxdao.io) wraps WAX — you deposit CHEESE and receive xCHEESE in return. Your xCHEESE represents a share of a growing pool of CHEESE backing, so over time each xCHEESE becomes redeemable for more and more CHEESE.

### Key Principle: 1 xCHEESE > 1 CHEESE (always)

Just like 1 LSWAX is always worth more than 1 WAX, **1 xCHEESE will always be worth more than 1 CHEESE**. This is by design. As yield compounds into the backing pool, each xCHEESE becomes redeemable for increasingly more CHEESE. Fewer xCHEESE are minted per CHEESE deposited over time, so the price of xCHEESE in CHEESE terms only goes up.

**Example:** If you deposit 100 CHEESE when the ratio is 1 xCHEESE = 1.5 CHEESE, you receive ~65.68 xCHEESE (after the 1.5% deposit fee). Months later, if the ratio grows to 1 xCHEESE = 2.0 CHEESE, your 65.68 xCHEESE is now redeemable for ~131.36 CHEESE.

---

## How It Works

### Staking (CHEESE → xCHEESE)

1. You send CHEESE to the `xcheeseliqst` contract with memo `stake`
2. A **1.5% deposit fee** is applied:
   - **1.0%** goes to the backing pool (boosts the ratio for all existing holders)
   - **0.5%** is nulled (sent to `eosio.null`)
3. You receive xCHEESE tokens based on the current exchange rate
4. Your deposited CHEESE is split: **70%** staked to `cheesecheese`, **30%** kept liquid for instant unstakes

### Unstaking (xCHEESE → CHEESE)

There are two ways to unstake:

#### Standard Unstake (72-hour cooldown)
- Send xCHEESE to the contract with memo `unstake`
- A **0.5% null fee** is deducted and sent to `eosio.null`
- Your CHEESE is locked for 72 hours, then claimable via `claimunstake`
- No penalty beyond the null fee

#### Instant Unstake (immediate, 5% penalty)
- Send xCHEESE with memo `instantunstake`
- **5% penalty** applied to the CHEESE value:
  - **4%** stays in the backing pool (benefits all remaining holders)
  - **1%** nulled to `eosio.null`
- Requires sufficient liquid reserves
- You receive CHEESE immediately

---

## Yield Sources

xCHEESE earns yield from three sources, all auto-compounded into the backing:

1. **Cheese Drip** — Funded by 5% of annual CHEESE token inflation, distributed via escrow. This guarantees the xCHEESE backing constantly increases regardless of protocol or CheeseHub activity. Anyone can call `claimescrow` to compound it.
2. **CheeseHub Revenue** — Revenue from CheeseHub ecosystem contracts flows into the backing, boosting APY above the drip floor: `cheesefeefee` (34% of revenue), `cheeseads` (16% of revenue), `cheeseburner` (10% of revenue).
3. **Protocol Fees** — Deposit fees (1% backing portion), instant unstake penalties (4% backing portion), and external CHEESE donations

---

## Liquidity Management

The protocol maintains a **70/30 split**: 70% of CHEESE backing is staked to `cheesecheese` for yield, 30% is kept liquid for instant unstakes.

### Rebalance Down (Emergency Unstake)
If liquid reserves drop below **10%** of backing, **or** if pending unstake claims exceed available liquidity, the contract triggers an emergency unstake from `cheesecheese`. After 72 hours, anyone can call `processemerg` to complete the rebalance. When re-staking surplus after emergency resolution, the contract ensures enough liquidity is retained to cover all pending claims.

**Emergency Guard:** While an emergency unstake is pending, **all unstaking is disabled** — both standard and instant. This prevents the liquidity crisis from worsening while the 72-hour cooldown completes. Deposits are kept fully liquid and the rebalance-up mechanism is disabled to avoid resetting the `cheesecheese` unstake timer. The surplus is automatically re-staked when `processemerg` resolves the emergency.

### Rebalance Up (Auto-Stake Surplus)
If liquid reserves exceed **32%** of backing (30% target + 2% buffer), the surplus is automatically staked to `cheesecheese` to maximize yield. The 2% buffer prevents frequent small stake actions from minor fee accumulation. This mechanism is disabled during an active emergency unstake.

---

## Smart Contracts

| Contract | Account | Description |
|----------|---------|-------------|
| **xCHEESE Staking** | `xcheeseliqst` | Main liquid staking logic |
| **xCHEESE Token** | `xcheestoken` | Standard `eosio.token` for xCHEESE |
| **CHEESE Token** | `cheeseburger` | The underlying CHEESE token |
| **Faucet Staking** | `cheesecheese` | CHEESE faucet/staking contract |

---

## Fee Summary

| Action | Fee | Destination |
|--------|-----|-------------|
| Deposit (stake) | 1.5% total | 1.0% → backing pool, 0.5% → nulled |
| Standard Unstake | 0.5% null | 0.5% → nulled (`eosio.null`) |
| Instant Unstake | 5% penalty | 4% → backing pool, 1% → nulled |

---

## Security

- **No admin keys** — All yield claims are permissionless (anyone can call `claimescrow` and `processemerg`)
- **Minimum amounts** — 1.0000 CHEESE minimum deposit, 1.0000 xCHEESE minimum unstake (prevents dust attacks)
- **Memo length limits** — 256 byte max to prevent RAM abuse
- **Overflow protection** — `int128_t` used for ratio calculations
- **Single emergency** — Only one emergency unstake can be in-flight at a time

---

## Development

```bash
# Frontend
npm install
npm run dev

# Smart contracts (requires EOSIO CDT)
cd contracts/xcheese
make
cd ../xcheestoken
make
```

---

## Links

- **App**: [xCHEESE Staking Interface](/)
- **About**: [How xCHEESE Works](/about)
- **CHEESE**: Built on the WAX blockchain
