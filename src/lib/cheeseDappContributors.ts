// Registry of known cheese-dapp accounts that send protocol fees / contributions
// to the xcheeseliqst vault.
//
// Strategy: a baseline per dapp is embedded at CONTRIBUTION_SNAPSHOT_AT. On
// load the UI asks several independent Hyperion history services only for
// transfers STRICTLY AFTER that timestamp and adds them to the baseline.
//
// History services can silently miss transfers (stale or partial indexes) but
// cannot invent them, because every returned action is re-checked here. So all
// services are queried in parallel and the HIGHEST verified total wins.
//
// To refresh the baseline: `bun scripts/snapshot-contributions.ts`, then paste
// the printed totals and timestamp below.

import { XCHEESE_CONFIG } from './xcheese';

export interface CheeseDappContributor {
  displayName: string;  // dapp label to show in the UI
  accounts: string[];   // on-chain sender accounts; the first is shown in the UI
  baseline: number;     // CHEESE total at CONTRIBUTION_SNAPSHOT_AT
}

// ISO timestamp of when the baselines below were captured.
export const CONTRIBUTION_SNAPSHOT_AT = '2026-12-18T22:57:48.000Z';

export const CHEESE_DAPP_CONTRIBUTORS: CheeseDappContributor[] = [
  { displayName: 'CHEESEDrop',  accounts: ['cheesenftwax'],         baseline: 15898.6720 },
  { displayName: 'CHEESEAds',   accounts: ['cheesebannad'],         baseline:  1480.3464 },
  { displayName: 'CHEESERam',   accounts: ['ram.chz'],              baseline:  1051.9753 },
  { displayName: 'CHEESENull',  accounts: ['cheeseburner'],         baseline:   564.8708 },
  // Baseline also includes EARLY_CHEESECRYPT_USER_FEES (see below).
  { displayName: 'CHEESECrypt', accounts: ['crypt.cheese'],         baseline:   565.5060 },
  { displayName: 'cheesefarm',  accounts: ['cheesefeefee'],         baseline:   206.8028 },
  { displayName: 'rambo.chz',   accounts: ['rambo.chz'],            baseline:     3.6358 },
];

// Before crypt.cheese existed (19 Oct - 7 Nov 2026), CHEESECrypt fees were sent
// to the vault straight from user wallets with "CHEESECrypt ..." / "CRYPTROOM1:"
// memos. That fixed historical amount is part of the CHEESECrypt baseline.
export const EARLY_CHEESECRYPT_USER_FEES = 82.1760;

// Hyperion v2 history services, all queried in parallel. Verified 18 Dec 2026:
// history.waxsweden.org holds the vault's complete history; the others are
// partial indexes that cover recent months and act as fallbacks.
// pageSize is the largest `limit` each service accepts.
export const HYPERION_ENDPOINTS = [
  { url: 'https://history.waxsweden.org', pageSize: 1000 },
  { url: 'https://wax.eosusa.io', pageSize: 1000 },
  { url: 'https://api.waxsweden.org', pageSize: 1000 },
  { url: 'https://wax-hyperion.alcor.exchange', pageSize: 100 },
];

const UNITS = 10_000; // CHEESE has 4 decimals
const MAX_ACTIONS_PER_QUERY = 20_000;

export interface HyperionAction {
  global_sequence?: number | string;
  timestamp?: string;
  '@timestamp'?: string;
  act: {
    name: string;
    account: string;
    data: {
      from?: string;
      to?: string;
      quantity?: string;
      memo?: string;
    };
  };
}

interface HyperionResponse {
  actions?: HyperionAction[];
}

function toMillis(timestamp: string | undefined): number {
  if (!timestamp) return NaN;
  // Hyperion timestamps are UTC but carry no zone suffix.
  return Date.parse(/[zZ]|[+-]\d\d:?\d\d$/.test(timestamp) ? timestamp : `${timestamp}Z`);
}

/**
 * Total CHEESE (in 1/10000 units) contributed to the vault by `fromAccount`
 * strictly after `since`. Counts each on-chain action once, and only genuine
 * CHEESE transfers into the vault. A "mint" transfer buys xCHEESE for the
 * sender, so it is not a contribution.
 */
export function sumContributionUnits(
  actions: HyperionAction[],
  fromAccount: string,
  since: string
): number {
  const sinceMs = Date.parse(since);
  const seen = new Set<string>();
  let units = 0;

  for (const action of actions) {
    const act = action.act;
    const data = act?.data;
    if (!data || act.name !== 'transfer' || act.account !== XCHEESE_CONFIG.cheeseContract) continue;
    if (data.from !== fromAccount || data.to !== XCHEESE_CONFIG.contractAccount) continue;
    if ((data.memo ?? '').trim().toLowerCase() === 'mint') continue;

    const match = /^(\d+)\.(\d{4}) CHEESE$/.exec(data.quantity ?? '');
    if (!match) continue;

    const at = toMillis(action.timestamp ?? action['@timestamp']);
    if (!(at > sinceMs)) continue;

    const id = action.global_sequence != null
      ? String(action.global_sequence)
      : `${action.timestamp}|${data.quantity}|${data.memo}`;
    if (seen.has(id)) continue;
    seen.add(id);

    units += Number(match[1]) * UNITS + Number(match[2]);
  }

  return units;
}

async function fetchWithTimeout(url: string, timeoutMs: number = 5000): Promise<Response> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { signal: controller.signal });
  } finally {
    clearTimeout(timeoutId);
  }
}

/** All matching actions one endpoint knows about, or null if it failed. */
async function fetchActionsFromEndpoint(
  endpoint: { url: string; pageSize: number },
  fromAccount: string,
  since: string
): Promise<HyperionAction[] | null> {
  const to = XCHEESE_CONFIG.contractAccount;
  const all: HyperionAction[] = [];
  try {
    for (let skip = 0; skip < MAX_ACTIONS_PER_QUERY; skip += endpoint.pageSize) {
      const params = new URLSearchParams({
        account: to,
        'act.name': 'transfer',
        'act.account': XCHEESE_CONFIG.cheeseContract,
        'transfer.from': fromAccount,
        'transfer.to': to,
        after: since,
        sort: 'asc',
        limit: String(endpoint.pageSize),
        skip: String(skip),
      });
      const response = await fetchWithTimeout(`${endpoint.url}/v2/history/get_actions?${params.toString()}`, 5000);
      if (!response.ok) throw new Error(`status ${response.status}`);
      const data: HyperionResponse = await response.json();
      if (!Array.isArray(data.actions)) throw new Error('unexpected response');
      all.push(...data.actions);
      if (data.actions.length < endpoint.pageSize) break;
    }
    return all;
  } catch (error) {
    console.warn(`Hyperion ${endpoint.url} failed for ${fromAccount}:`, error);
    return null;
  }
}

/**
 * CHEESE sent to the vault by `accounts` STRICTLY AFTER `since`.
 * Returns 0 if there is no new activity, or null if no history service could
 * answer for one of the accounts (never reports an outage as zero).
 */
export async function fetchIncrementalContribution(
  accounts: string[],
  since: string
): Promise<number | null> {
  const perAccount = await Promise.all(
    accounts.map(async (account) => {
      const results = await Promise.all(
        HYPERION_ENDPOINTS.map((endpoint) => fetchActionsFromEndpoint(endpoint, account, since))
      );
      const sums = results
        .filter((actions): actions is HyperionAction[] => actions !== null)
        .map((actions) => sumContributionUnits(actions, account, since));
      if (sums.length === 0) {
        console.error(`All Hyperion endpoints failed for contributor ${account}`);
        return null;
      }
      return Math.max(...sums);
    })
  );

  if (perAccount.some((units) => units === null)) return null;
  return perAccount.reduce((total, units) => total + (units as number), 0) / UNITS;
}
