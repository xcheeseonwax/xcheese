

# xSOV vs xCHEESE Frontend Safety Comparison

## Analysis

After reviewing the xSOV frontend (`main.js`), here's what they do and how we compare:

### What xSOV Does (Safety Precautions)

1. **Confirmation dialogs before every transaction** -- `confirm("Deposit X SOV to receive Y XSOV...")` shown before mint, and `confirm("Destroy X XSOV to withdraw Y SOV...")` before redeem. User sees exact amounts and fees before signing.

2. **Fresh on-chain data before every transaction** -- Both `mintXsov()` and `burnXsov()` re-fetch the `stat` table and backing balance *inside* the transaction function, right before building the action. This prevents stale exchange rates.

3. **Preview of exact output** -- The confirmation shows the calculated conversion amount so the user knows what they'll receive before the wallet prompt.

4. **Max send capped to account for fees** -- `sovMaxSend = sovBalance / 1.01` prevents users from trying to send their full balance when a 1% fee would cause the tx to fail.

5. **Node failover** -- User can manually switch RPC nodes if one is down.

### What xCHEESE Currently Does

| Feature | xSOV | xCHEESE | Status |
|---------|------|---------|--------|
| Confirmation before tx | `confirm()` dialog with amounts | None -- button click goes straight to wallet | **Missing** |
| Fresh data before tx | Re-fetches stat/backing in tx function | Uses cached hook data (could be stale) | **Missing** |
| Preview output amounts | Yes, in confirm dialog | Yes, in UI preview box | OK |
| Max amount fee adjustment | `balance / 1.01` | Raw balance (no fee adjustment) | **Missing** |
| Node failover | Manual dropdown | Auto-fallback across 4 endpoints | OK (better) |
| Error handling | `alert(err)` | Toast with error message | OK |
| Session restore | N/A (Scatter auto) | `kit.restore()` on mount | OK |

### What We Should Add

1. **Confirmation dialog before mint/redeem** -- Show a summary modal: "You are depositing X CHEESE. After the 1.5% fee, you will receive ~Y xCHEESE. Proceed?" Same for redeem. This is the biggest safety gap.

2. **Fresh exchange rate fetch before transaction** -- In `handleMint`/`handleRedeem`, fetch the current config from chain *before* building the action, and use it for the confirmation amounts. Don't rely on the cached hook value.

3. **Adjust max mint for deposit fee** -- The MAX button for minting should set `balance / 1.015` (accounting for the 1.5% fee) so the full-balance transaction doesn't fail or produce unexpected results.

## Plan

### File: `src/pages/XCheese.tsx`
- In `handleMint`: fetch fresh config via `fetchXCheeseConfig()`, calculate expected output, then show a confirmation (we can use the existing `AlertDialog` or a `window.confirm` for simplicity matching xSOV)
- In `handleRedeem`: same pattern -- fresh fetch, calculate, confirm
- Pass the fee-adjusted max to the staking component

### File: `src/components/xcheese/XCheeseStaking.tsx`
- Adjust `handleMaxMint` to divide by 1.015 (accounting for 1.5% deposit fee)
- Add confirmation callback pattern: instead of calling `onMint` directly, call a new `onConfirmMint` that returns a promise (or we handle confirmation in the parent)

### Approach
The simplest approach matching xSOV's pattern: use `window.confirm()` in the transaction handlers with a clear summary string. This is exactly what xSOV does and it's proven safe. If you prefer a styled modal instead, we can use the existing `AlertDialog` component.

