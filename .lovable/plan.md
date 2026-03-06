

# Rewrite About Page & README with Correct Information

## Errors to Fix

1. **Exchange rate direction is backwards** — 1 xCHEESE is worth **more** than 1 CHEESE (not less), just like 1 LSWAX is worth more than 1 WAX. The ratio grows over time, meaning each xCHEESE redeems for increasingly more CHEESE.

2. **"Faucet Rewards" yield source doesn't exist** — There is no faucet yield. Remove entirely.

3. **"WaxDAO Escrow Drip" is misnamed and misdescribed** — Should be called **"Cheese Drip"**. It's fueled by CHEESE inflation (not WaxDAO inflation). This provides an **APY floor** that is guaranteed regardless of protocol activity.

4. **Missing CheeseHub revenue sources** — The APY floor from the Cheese Drip can be increased by revenue from CheeseHub smart contracts:
   - `cheesefeefee` — 34% of revenue
   - `cheeseads` — 16% of revenue  
   - `cheeseburner` — 10% of revenue

5. **Stale comments in xcheese.ts** — The `buildInstantUnstakeAction` comment says "1% fee + 14% penalty = 15% total" which is wrong (it's 5% penalty).

## Files to Edit

### `src/pages/About.tsx`
- **Hero section**: Keep intro but fix the "grows in value" framing to be correct
- **Key Principle card**: Change heading to "1 xCHEESE > 1 CHEESE" and rewrite explanation — as yield compounds, each xCHEESE becomes redeemable for more CHEESE. Fewer xCHEESE are minted per CHEESE over time, so the price of xCHEESE in CHEESE terms rises. Fix the example to reflect this correctly.
- **Yield Sources section**: Replace 3 cards with:
  1. **Cheese Drip** — CHEESE inflation distributed via escrow. Provides a guaranteed APY floor. Anyone can call `claimescrow` to compound it.
  2. **CheeseHub Revenue** — Revenue from CheeseHub ecosystem contracts flows into the backing: `cheesefeefee` (34%), `cheeseads` (16%), `cheeseburner` (10%). This boosts APY above the drip floor.
  3. **Protocol Fees** — Deposit fees (1% backing), instant unstake penalties (4% backing), and external CHEESE donations all compound into the pool.
- Fix step 4 in deposit flow: remove "for yield" from faucet reference since there's no faucet yield

### `README.md`
- Fix "Key Principle" section: 1 xCHEESE > 1 CHEESE
- Replace "Triple Yield Sources" with corrected yield sources (Cheese Drip, CheeseHub Revenue, Protocol Fees)
- Fix all references to faucet yield

### `src/lib/xcheese.ts`
- Fix stale comment on `buildInstantUnstakeAction` (line 440: says "1% fee + 14% penalty = 15% total")

