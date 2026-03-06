# xCHEESE — Liquid Staking for CHEESE on WAX

## What is xCHEESE?

xCHEESE is a **liquid staking token** for CHEESE on the WAX blockchain. It works similarly to how [LSWAX](https://waxdao.io) wraps WAX — you deposit CHEESE and receive xCHEESE in return. Your xCHEESE represents a share of a growing pool of CHEESE backing, so over time each xCHEESE becomes redeemable for more and more CHEESE.

### Key Principle: 1 xCHEESE < 1 CHEESE (by design)

Just like LSWAX trades at less than 1 WAX, **1 xCHEESE will always be worth less than 1 CHEESE**. This is intentional and correct. The xCHEESE supply is minted at a ratio based on the current backing, and as yield compounds into the backing pool, fewer xCHEESE are minted per CHEESE deposited. Early stakers get more xCHEESE per CHEESE, and their xCHEESE appreciates in CHEESE-value over time.

**Example:** If you deposit 100 CHEESE when the ratio is 1 xCHEESE = 1.5 CHEESE, you receive ~65.34 xCHEESE (after the 1.5% deposit fee). Months later, if the ratio grows to 1 xCHEESE = 2.0 CHEESE, your 65.34 xCHEESE is now worth ~130.68 CHEESE.

---

## How It Works

### Staking (CHEESE → xCHEESE)

1. You send CHEESE to the `xcheeseliqst` contract with memo `stake`
2. A **1.5% deposit fee** is applied:
   - **1.0%** goes to the backing pool (boosts the ratio for all existing holders)
   - **0.5%** is burned (sent to `eosio.null`)
3. You receive xCHEESE tokens based on the current exchange rate
4. Your deposited CHEESE is split: **70%** staked to `cheesecheese` (faucet) for yield, **30%** kept liquid for instant unstakes

### Unstaking (xCHEESE → CHEESE)

There are two ways to unstake:

#### Standard Unstake (72-hour cooldown)
- Send xCHEESE to the contract with memo `unstake`
- A **0.5% burn fee** is deducted and sent to `eosio.null`
- Your CHEESE is locked for 72 hours, then claimable via `claimunstake`
- No penalty beyond the burn fee

#### Instant Unstake (immediate, 5% penalty)
- Send xCHEESE with memo `instantunstake`
- **5% penalty** applied to the CHEESE value:
  - **4%** stays in the backing pool (benefits all remaining holders)
  - **1%** burned to `eosio.null`
- Requires sufficient liquid reserves
- You receive CHEESE immediately

---

## Triple Yield Sources

xCHEESE earns yield from three sources, all auto-compounded into the backing:

1. **Faucet Rewards** — 70% of deposited CHEESE is staked to `cheesecheese`, earning daily faucet distributions. Rewards are automatically claimed at **00:15 UTC daily** via the `claimfaucet` action (internal, triggered by a cron bot)
2. **WaxDAO Escrow Drip** — Inflation rewards claimed via `claimescrow` (anyone can call)
3. **Protocol Fees** — Deposit fees (1% backing portion), instant unstake penalties (4% backing portion), and external CHEESE donations

---

## Liquidity Management

The protocol maintains a **70/30 split**: 70% of CHEESE backing is staked to `cheesecheese` for yield, 30% is kept liquid for instant unstakes.

### Rebalance Down (Emergency Unstake)
If liquid reserves drop below **10%** of backing (due to many instant unstakes), the contract triggers an emergency unstake from `cheesecheese`. After 72 hours, anyone can call `processemerg` to complete the rebalance.

### Rebalance Up (Auto-Stake Surplus)
If liquid reserves exceed **32%** of backing (30% target + 2% buffer), the surplus is automatically staked to `cheesecheese` to maximize yield. The 2% buffer prevents frequent small stake actions from minor fee accumulation.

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
| Deposit (stake) | 1.5% total | 1.0% → backing pool, 0.5% → burned |
| Standard Unstake | 0.5% burn | 0.5% → burned (`eosio.null`) |
| Instant Unstake | 5% penalty | 4% → backing pool, 1% → burned |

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
