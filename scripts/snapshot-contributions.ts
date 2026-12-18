// Prints fresh baselines for src/lib/cheeseDappContributors.ts.
// Run: bun scripts/snapshot-contributions.ts
// It counts every contribution since the vault account was created, up to a
// cutoff five minutes ago (so only irreversible blocks are included).
import {
  CHEESE_DAPP_CONTRIBUTORS,
  EARLY_CHEESECRYPT_USER_FEES,
  fetchIncrementalContribution,
} from '../src/lib/cheeseDappContributors';

const cutoff = new Date(Math.floor((Date.now() - 5 * 60_000) / 1000) * 1000).toISOString();
const GENESIS = '2020-01-01T00:00:00.000Z';

let failed = false;
let sum = 0;
for (const c of CHEESE_DAPP_CONTRIBUTORS) {
  const all = await fetchIncrementalContribution(c.accounts, GENESIS);
  const late = await fetchIncrementalContribution(c.accounts, cutoff);
  if (all === null || late === null) {
    failed = true;
    console.log(`${c.displayName}: FAILED - no history service answered`);
    continue;
  }
  const extra = c.displayName === 'CHEESECrypt' ? EARLY_CHEESECRYPT_USER_FEES : 0;
  const baseline = Math.round((all - late + extra) * 10_000) / 10_000;
  sum += baseline;
  console.log(`${c.displayName.padEnd(12)} ${c.accounts.join(', ').padEnd(22)} baseline: ${baseline.toFixed(4)}`);
}
console.log(`CONTRIBUTION_SNAPSHOT_AT = '${cutoff}'   (sum ${sum.toFixed(4)})`);
if (failed) process.exit(1);
