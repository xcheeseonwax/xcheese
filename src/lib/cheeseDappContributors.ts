// Registry of known cheese-dapp accounts that send protocol fees / contributions
// to the xcheeseliqst backing pool. Sums lifetime CHEESE inflows per source via Hyperion.

import { XCHEESE_CONFIG, assetToNumber } from './xcheese';

export interface CheeseDappContributor {
  account: string;      // on-chain sender account
  displayName: string;  // dapp label to show in the UI
}

export const CHEESE_DAPP_CONTRIBUTORS: CheeseDappContributor[] = [
  { account: 'cheeseburner', displayName: 'CHEESENull' },
  { account: 'cheesenftwax', displayName: 'CHEESEDrop' },
  { account: 'cheesebannad', displayName: 'CHEESEAds' },
  { account: 'cheesefeefee', displayName: 'cheesefarm' },
];

// Hyperion v2 history endpoints (with fallback). Distinct from RPC list because
// not all RPC nodes expose Hyperion history.
// Hyperion endpoints. Order matters: cryptolions is the only one verified to
// return the full action history for xcheeseliqst. The others have partial
// indexes and silently truncate, so they're last-resort fallbacks only.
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
  total?: { value?: number };
}

/**
 * Fetch lifetime CHEESE total sent by `fromAccount` to xcheeseliqst.
 * Returns null on failure (all endpoints exhausted) so UI can show "—".
 */
export async function fetchContributionTotal(fromAccount: string): Promise<number | null> {
  const to = XCHEESE_CONFIG.contractAccount;
  const tokenContract = XCHEESE_CONFIG.cheeseContract;

  // Hyperion supports paging via skip/limit. We page up to a hard cap to avoid
  // unbounded loops on misbehaving endpoints.
  const PAGE_SIZE = 1000;
  const MAX_PAGES = 20; // 20,000 actions cap — well above any realistic dapp volume

  for (const endpoint of HYPERION_ENDPOINTS) {
    try {
      let total = 0;
      let skip = 0;
      let page = 0;
      let exhausted = false;

      while (page < MAX_PAGES && !exhausted) {
        const params = new URLSearchParams({
          account: to,
          'act.name': 'transfer',
          'act.account': tokenContract,
          'transfer.from': fromAccount,
          'transfer.to': to,
          'transfer.symbol': 'CHEESE',
          limit: String(PAGE_SIZE),
          skip: String(skip),
        });
        const url = `${endpoint}/v2/history/get_actions?${params.toString()}`;
        const response = await fetchWithTimeout(url, 5000);
        if (!response.ok) throw new Error(`status ${response.status}`);
        const data: HyperionResponse = await response.json();
        const actions = data.actions ?? [];

        for (const a of actions) {
          // Defensive re-check: Hyperion filters can be lossy across providers.
          const d = a.act?.data;
          if (!d || d.from !== fromAccount || d.to !== to) continue;
          if (!d.quantity || !d.quantity.includes('CHEESE')) continue;
          total += assetToNumber(d.quantity);
        }

        if (actions.length < PAGE_SIZE) {
          exhausted = true;
        } else {
          skip += PAGE_SIZE;
          page += 1;
        }
      }

      return total;
    } catch (error) {
      console.warn(`Hyperion ${endpoint} failed for ${fromAccount}:`, error);
    }
  }

  console.error(`All Hyperion endpoints failed for contributor ${fromAccount}`);
  return null;
}
