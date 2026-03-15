

# Rename "Stake/Unstake" → "Mint/Redeem" Terminology

Yes — adopting xSOV's terminology is a smart move. "Mint" and "redeem" describe a mechanical token conversion, not a yield-bearing deposit. This reinforces the utility wrapper narrative and reduces regulatory surface.

I recommend "Mint" and "Redeem" (rather than "Burn") for the user-facing tabs, since "burn" could confuse users who associate it with permanent destruction. The smart contract memos can stay as `stake`/`unstake` or change to `mint`/`redeem` — your call. The on-chain memo is less visible to regulators than the UI.

## Changes

**Note**: The smart contract memos (`"stake"` and `"unstake"`) in `xcheese.cpp` would need to change too if you want full consistency, but that requires redeploying the contract. The frontend can be updated independently.

### UI & Frontend (7 files)

1. **`src/components/xcheese/XCheeseStaking.tsx`** — Rename component to `XCheeseMint` (or keep filename). Tab labels: "Mint" / "Redeem". All visible text: "Stake CHEESE" → "Deposit CHEESE", "Receive xCHEESE" → "Mint xCHEESE", "STAKING..." → "MINTING...", "STAKE" → "MINT", "Unstake xCHEESE" → "Redeem xCHEESE", "UNSTAKING..." → "REDEEMING...", "UNSTAKE" → "REDEEM". Props renamed: `onStake` → `onMint`, `onUnstake` → `onRedeem`, `isStaking` → `isMinting`, `isUnstaking` → `isRedeeming`.

2. **`src/pages/XCheese.tsx`** — Rename handlers: `handleStake` → `handleMint`, `handleUnstake` → `handleRedeem`. Toast messages: "Staked successfully" → "Minted successfully", "Unstaked successfully" → "Redeemed successfully". Update feature list text.

3. **`src/lib/xcheese.ts`** — Rename `buildStakeAction` → `buildMintAction`, `buildUnstakeAction` → `buildRedeemAction`. Update memo strings from `"stake"` → `"mint"` and `"unstake"` → `"redeem"` (if contract is redeployed) or keep old memos with new function names.

4. **`src/lib/tokenRegistry.ts`** — Change xCHEESE description from "stake CHEESE, earn yield automatically" to "wrapped CHEESE utility token".

5. **`src/pages/About.tsx`** — Replace all "stake/unstake" references with "mint/redeem". Remove "Standard Unstake" and "Instant Unstake" sections (those were already removed from the UI but About page may still reference them).

6. **`src/components/xcheese/SimulationPopup.tsx`** — Update any "stake/unstake" terminology in simulation descriptions.

7. **`src/components/xcheese/ClaimRewards.tsx`** — Check for any "stake" references in description text.

### Smart Contract (2 files, optional)

8. **`contracts/xcheese/xcheese.cpp`** — Change memo checks: `"stake"` → `"mint"`, `"unstake"` → `"redeem"`. This requires contract redeployment.

9. **`contracts/xcheese/xcheese.hpp`** — Update any comments referencing stake/unstake.

### Also remove "yield" language

While we're at it, scrub any remaining yield/APY/returns language:
- `tokenRegistry.ts`: "Yield-bearing" → remove
- `About.tsx`: Any "yield" or "returns" references
- `SimulationPopup.tsx`: Any "yield" references

