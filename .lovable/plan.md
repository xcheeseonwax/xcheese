## Goal

Avoid scanning full Hyperion history on every page load. Embed a snapshot of per-dapp totals + a cutoff timestamp in code; on load, only fetch actions newer than the cutoff and add them to the baseline.

## Steps (build mode)

### 1. Capture a fresh baseline

Re-query `wax.cryptolions.io` for the full action history sorted ascending, then record:

- Per-dapp lifetime total as of now.
- Cutoff = ISO timestamp of "now" at snapshot time (use `new Date().toISOString()`).

Sanity-check: sum of per-dapp totals (excluding `waxdaoescrow` noise) should equal the on-chain `cheese_backing` value of `xcheeseliqst` within rounding. If it doesn't match, abort and re-investigate — don't bake bad data.

### 2. Embed snapshot in the registry

Edit `src/lib/cheeseDappContributors.ts`:

```ts
export interface CheeseDappContributor {
  account: string;
  displayName: string;
  baseline: number;     // CHEESE total at snapshot
}

export const CONTRIBUTION_SNAPSHOT_AT = '2026-06-20T06:30:00.000Z'; // ISO
export const CHEESE_DAPP_CONTRIBUTORS: CheeseDappContributor[] = [
  { account: 'cheesenftwax', displayName: 'CHEESEDrop',  baseline: <captured> },
  { account: 'cheesebannad', displayName: 'CHEESEAds',   baseline: <captured> },
  { account: 'cheesefeefee', displayName: 'cheesefarm',  baseline: <captured> },
  { account: 'cheeseburner', displayName: 'CHEESENull',  baseline: <captured> },
];
```

### 3. Switch fetcher to incremental mode

Change `fetchContributionTotal(account)` to `fetchIncrementalContributions(account, since)`:

- Hyperion URL adds `&after=${since}` and `&sort=asc`.
- Pages with `skip`/`limit=1000` until exhausted (typically 0 actions, so 1 round-trip per dapp).
- Returns the sum of new actions only.
- Same 5s timeout + endpoint fallback.

### 4. Update the hook

`useProtocolContributions` returns:

```ts
totals: { account, displayName, total: baseline + increment, isFresh: boolean }[]
```

Behaviour:
- Render `baseline` immediately (no skeleton — value is known from code).
- Kick off incremental fetch in background; when it returns, swap to `baseline + increment`.
- On fetch failure, keep showing baseline and set `isFresh=false`; tooltip on a small dot icon explains "Live updates unavailable, showing snapshot from {date}".

### 5. UI tweaks in `ProtocolContributions.tsx`

- Remove the loading skeleton; baseline is always present.
- Add a tiny "as of <date>" line under the card title showing `CONTRIBUTION_SNAPSHOT_AT` formatted as a short date.
- Refresh button re-runs the incremental fetch.

## Files

- **edit** `src/lib/cheeseDappContributors.ts` — add baselines, snapshot timestamp, swap fetcher to incremental.
- **edit** `src/hooks/useProtocolContributions.ts` — seed state with baselines, background-fetch increments.
- **edit** `src/components/xcheese/ProtocolContributions.tsx` — instant render, snapshot-date subtitle, stale indicator.

## Out of scope

- No localStorage cache (snapshot lives in code; pinging me to refresh it later is the maintenance path).
- No backend.
- Registry unchanged (4 dapps).
