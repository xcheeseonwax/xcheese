// Registry of known cheese-dapp accounts that send protocol fees / contributions
// to the xcheeseliqst backing pool.
//
// Strategy: a baseline snapshot is hardcoded per dapp at SNAPSHOT_AT. On load,
// the UI only queries Hyperion for actions strictly AFTER that timestamp and
// adds the incremental sum to the baseline. This keeps queries tiny and lets
// even partially-indexed Hyperion endpoints return correct results.
//
// To refresh: re-run the snapshot script, paste new totals + timestamp here.

import { XCHEESE_CONFIG, assetToNumber } from './xcheese';

export interface CheeseDappContributor {
  account: string;      // on-chain sender account
  displayName: string;  // dapp label to show in the UI
  baseline: number;     // CHEESE total at SNAPSHOT_AT
}

// ISO timestamp of when the baseline below was captured.
export const CONTRIBUTION_SNAPSHOT_AT = '2026-06-20T06:38:36.757Z';

export const CHEESE_DAPP_CONTRIBUTORS: CheeseDappContributor[] = [
  { account: 'cheesenftwax', displayName: 'CHEESEDrop', baseline: 9358.6720 },
  { account: 'cheesebannad', displayName: 'CHEESEAds',  baseline:  445.1812 },
  { account: 'cheesefeefee', displayName: 'cheesefarm', baseline:  206.8028 },
  { account: 'cheeseburner', displayName: 'CHEESENull', baseline:  191.1445 },
];

// Hyperion endpoints. cryptolions has verified full history for xcheeseliqst;
// others have partial indexes and are last-resort fallbacks. With the baseline
// in place, incremental queries are small enough that even partial indexes
// usually return correct results for the small "since cutoff" window.
export const HYPERION_ENDPOINTS = [
  'https://wax.cryptolions.io',
  'https://wax.eosrio.io',
  'https://api.waxsweden.org',
  'https://wax.hivebp.io',
];

async function fetchWithTimeout(url: string, timeoutMs: number = 5000): Promise<Response> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { signal: controller.signal });
  } finally {
    clearTimeout(timeoutId);
  }
}

interface HyperionAction {
  act: {
    name: string;
    account: string;
    data: {
      from?: string;
      to?: string;
      quantity?: string;
      symbol?: string;
    };
  };
}

interface HyperionResponse {
  actions?: HyperionAction[];
}

/**
 * Fetch CHEESE total sent by `fromAccount` to xcheeseliqst STRICTLY AFTER `since`.
 * Returns 0 if no new actions, or null if all endpoints failed.
 */
export async function fetchIncrementalContribution(
  fromAccount: string,
  since: string
): Promise<number | null> {
  const to = XCHEESE_CONFIG.contractAccount;
  const tokenContract = XCHEESE_CONFIG.cheeseContract;

  const PAGE_SIZE = 1000;
  const MAX_PAGES = 10;

  for (const endpoint of HYPERION_ENDPOINTS) {
    try {
      let total = 0;
      let skip = 0;

      for (let page = 0; page < MAX_PAGES; page++) {
        const params = new URLSearchParams({
          account: to,
          'act.name': 'transfer',
          'act.account': tokenContract,
          'transfer.from': fromAccount,
          'transfer.to': to,
          'transfer.symbol': 'CHEESE',
          after: since,
          sort: 'asc',
          limit: String(PAGE_SIZE),
          skip: String(skip),
        });
        const url = `${endpoint}/v2/history/get_actions?${params.toString()}`;
        const response = await fetchWithTimeout(url, 5000);
        if (!response.ok) throw new Error(`status ${response.status}`);
        const data: HyperionResponse = await response.json();
        const actions = data.actions ?? [];

        for (const a of actions) {
          const d = a.act?.data;
          if (!d || d.from !== fromAccount || d.to !== to) continue;
          if (!d.quantity || !d.quantity.includes('CHEESE')) continue;
          total += assetToNumber(d.quantity);
        }

        if (actions.length < PAGE_SIZE) return total;
        skip += PAGE_SIZE;
      }

      return total;
    } catch (error) {
      console.warn(`Hyperion ${endpoint} failed for ${fromAccount} (incremental):`, error);
    }
  }

  console.error(`All Hyperion endpoints failed for contributor ${fromAccount}`);
  return null;
}
