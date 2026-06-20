## Problem

Contributor tiles don't sum to the on-chain backing (10,208 CHEESE) because the Hyperion endpoint list contains several providers with incomplete history indexes:

| Endpoint | Returned total |
|---|---|
| api.waxsweden.org | 8,208 |
| wax.hivebp.io | 6,904 |
| **wax.cryptolions.io** | **10,206** (matches chain) |
| wax.eu.eosamsterdam.net | 404 (no Hyperion) |
| wax.eosrio.io | 502 today |

The registry of 4 dapps is correct. There is no fifth contributor — only a stray 5 CHEESE `waxdaoescrow` drip claim (noise, not a dapp fee).

Current code accepts the first endpoint that returns HTTP 200, so it silently uses truncated data.

## Fix

### 1. Replace Hyperion endpoint list with full-history providers

Edit `src/lib/cheeseDappContributors.ts`:

```ts
export const HYPERION_ENDPOINTS = [
  'https://wax.cryptolions.io',     // verified full history for xcheeseliqst
  'https://wax.eosrio.io',          // good when up
  'https://api.waxsweden.org',      // partial — last-resort fallback
  'https://wax.hivebp.io',          // partial — last-resort fallback
];
```

Order: try cryptolions first; only fall through to partial indexes if it's unreachable.

### 2. Sanity-check totals against on-chain backing

Extend `useProtocolContributions` to also read the live `cheese_backing` value from `useXCheeseStats` (or a passed prop) and compute a residual:

```
sumOfTiles = sum(totals)
backing    = config.cheese_backing
residual   = backing - sumOfTiles
```

If `residual > 1 CHEESE`, render a 5th tile labelled **"Other / Untracked"** showing `residual` in the same row. This guarantees the strip always reconciles to the actual backing, even if a new dapp starts contributing or Hyperion returns slightly stale data.

If `residual < -1 CHEESE` (sum exceeds backing, shouldn't happen unless mints/redeems start), show the residual as `0` and add a small warning icon with tooltip "Includes mint/redeem flow".

### 3. UI changes in `ProtocolContributions.tsx`

- Accept `backing: number | null` prop.
- Grid stays `grid-cols-2 sm:grid-cols-4`; when an "Other" tile is shown it becomes `sm:grid-cols-5` so all sit on one row at desktop width.
- "Other" tile uses muted styling (no `text-cheese`, plain `text-muted-foreground`) so it visually reads as a remainder, not a dapp.

### 4. Pass backing into the component from `XCheese.tsx`

`XCheeseStats` already calls `useXCheeseStats`. Either:
- (a) lift the hook to `XCheese.tsx` and pass `totalBacking` into both children, or
- (b) call `useXCheeseStats` independently inside `ProtocolContributions` (simpler, hook already auto-refreshes every 30s).

Go with (b) for minimal diff.

## Files

- **edit** `src/lib/cheeseDappContributors.ts` — reorder/replace Hyperion endpoints.
- **edit** `src/hooks/useProtocolContributions.ts` — no signature change (still returns totals/isLoading/refetch).
- **edit** `src/components/xcheese/ProtocolContributions.tsx` — read backing via `useXCheeseStats`, compute residual, conditionally render "Other" tile, switch grid to 5 columns when shown.

## Out of scope

- No registry expansion (no missing dapp exists).
- No backend changes.
- No change to how mints/redeems work.
