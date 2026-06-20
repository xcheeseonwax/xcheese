## Goal

Add a horizontal strip across the bottom of the xCHEESE page showing lifetime CHEESE sent to `xcheeseliqst` by each known cheese dapp.

## Tracked sources

| Sending account | Displayed as |
|---|---|
| `cheeseburner` | CHEESENull |
| `cheesenftwax` | CHEESEDrop |
| `cheesebannad` | CHEESEAds |
| `cheesefeefee` | cheesefarm |

Hardcoded in a small registry for easy extension.

## Data source

WAX RPC has no transfer history, so we use Hyperion v2 with a fallback list (same 5s `AbortController` pattern already used for RPC):

```
GET {hyperion}/v2/history/get_actions
  ?account=xcheeseliqst
  &act.name=transfer
  &act.account=cheeseburger
  &transfer.from=<dapp account>
  &transfer.to=xcheeseliqst
  &transfer.symbol=CHEESE
  &limit=1000
```

Sum `act.data.quantity` across all returned actions. Endpoint fallback order:

```
https://wax.eosrio.io
https://wax.eu.eosamsterdam.net
https://api.waxsweden.org
https://wax.hivebp.io
```

Per-dapp failures show `—`, not `0`, and don't block sibling rows. Results cached in React state; manual refresh button re-fetches.

## UI — horizontal strip

New component rendered at the bottom of `src/pages/XCheese.tsx`, full-width inside the page's max-width column, as a single row of equally-sized tiles. Wraps to two rows on narrow screens.

```text
┌──────────────────────────────────────────────────────────────────────┐
│  PROTOCOL CONTRIBUTIONS                                          ⟳   │
│  ┌──────────┬──────────┬──────────┬──────────┐                       │
│  │CHEESENull│CHEESEDrop│CHEESEAds │cheesefarm│                       │
│  │  9,800   │   300    │   100    │    34    │                       │
│  │  CHEESE  │  CHEESE  │  CHEESE  │  CHEESE  │                       │
│  └──────────┴──────────┴──────────┴──────────┘                       │
└──────────────────────────────────────────────────────────────────────┘
```

- Container card matches existing card style (`bg-card/80 backdrop-blur border-primary/20`).
- Tiles: `grid grid-cols-2 sm:grid-cols-4 gap-3`, each a small inner card with dapp name (small, muted-gold), amount (bold, `text-cheese`), and `CHEESE` label.
- Page wrapper relaxed from `max-w-md` to allow the strip to breathe (`max-w-2xl`) so 4 tiles fit horizontally on desktop while the existing stacked cards remain centered above.
- Skeleton tiles while loading; `—` per tile on failure.

## Files

- **new** `src/lib/cheeseDappContributors.ts` — registry + Hyperion endpoint list + `fetchContributionTotal(account)` helper.
- **new** `src/hooks/useProtocolContributions.ts` — parallel fetch, returns `{ totals, isLoading, error, refetch }`.
- **new** `src/components/xcheese/ProtocolContributions.tsx` — horizontal tile strip.
- **edit** `src/pages/XCheese.tsx` — widen column to `max-w-2xl`, render `<ProtocolContributions />` as the last block.

## Out of scope

- No backend, no contract, no persistence, no time-series, no per-tx list. Just lifetime totals per dapp.
