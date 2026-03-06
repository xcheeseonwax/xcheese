

# Add Public Claim Drip Button + Update Bot Schedule

## What's Changing

1. **Add a "Claim Drip" button** to the main xCHEESE page that anyone can press to compound the Cheese Drip rewards. This is a permissionless action (`claimescrow`) — if there are pending rewards, pressing it compounds them into the backing pool, increasing the xCHEESE exchange rate for everyone.

2. **Update the About page** to mention the bot claims every 6 hours (not hourly), and that users can manually claim anytime via the button.

3. **Fix stale fee text** on the XCheese main page — the "Key Features" section still says "1% entry fee (0.5% backing + 0.5% burned)" which should be "1.5% entry fee (1% backing + 0.5% nulled)" and "burned" references need to become "nulled".

## Technical Details

### `src/pages/XCheese.tsx`
- Add `isClaimingDrip` state and `handleClaimDrip` handler (calls `claimescrow` action)
- Add a new `ClaimDrip` component or inline card between the Stats and Staking sections with a "Claim Drip" button
- Fix the Key Features text: update fee percentages and replace "burned" with "nulled"

### New component: `src/components/xcheese/ClaimDrip.tsx`
- Card with a brief explanation: "Compound pending Cheese Drip rewards into the backing pool"
- A button labeled "CLAIM DRIP" that triggers `claimescrow`
- Loading state while transaction processes
- No wallet required to display the card, but wallet needed to sign the transaction

### `src/pages/About.tsx`
- Update the Cheese Drip description to mention the bot compounds every 6 hours, but anyone can claim manually at any time via the dApp
- Update the "No Admin Keys" security card to reference the public claim button

