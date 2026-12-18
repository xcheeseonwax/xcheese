import { XCHEESE_CONFIG, WaxAction, fetchXCheeseConfig } from './xcheese';

export const MIN_SWAP_WAX = 50;
const MIN_SWAP_UNITS = 5_000_000_000n;

export function waxUnits(balance: string): bigint {
  if (!/^\d+\.\d{8} WAX$/.test(balance)) throw new Error('Invalid WAX balance');
  return BigInt(balance.split(' ')[0].replace('.', ''));
}

export function canSwapRewards(balance: string | undefined, account: string | null): boolean {
  try {
    return account === XCHEESE_CONFIG.contractAccount && !!balance && waxUnits(balance) >= MIN_SWAP_UNITS;
  } catch { return false; }
}

async function timedFetch(url: string, options?: RequestInit) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 5000);
  try {
    const response = await fetch(url, { ...options, signal: controller.signal });
    if (!response.ok) throw new Error('Service unavailable');
    return await response.json();
  } finally { clearTimeout(timer); }
}

export async function fetchRewardWaxBalance(): Promise<string> {
  for (const endpoint of XCHEESE_CONFIG.rpcEndpoints) {
    try {
      const data = await timedFetch(`${endpoint}/v1/chain/get_currency_balance`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: 'eosio.token', account: XCHEESE_CONFIG.contractAccount, symbol: 'WAX' }),
      });
      if (!Array.isArray(data)) throw new Error('Invalid balance response');
      const balance = data.length === 0 ? '0.00000000 WAX' : data[0];
      waxUnits(balance);
      return balance;
    } catch { /* Try the next WAX endpoint. */ }
  }
  throw new Error('WAX balance unavailable. Please retry.');
}

export interface RewardQuote { output: string; minimum: string; }

export function validateRewardQuote(data: { route?: number[]; output?: string; minReceived?: string }, pool: number): RewardQuote {
  if (data.route?.length !== 1 || data.route[0] !== pool) throw new Error('Quote does not use the configured Alcor pool');
  if (!/^\d+\.\d{4}$/.test(data.output ?? '') || !/^\d+\.\d{4}$/.test(data.minReceived ?? '')) throw new Error('Invalid Alcor quote');
  const output = BigInt(data.output!.replace('.', ''));
  const minimum = BigInt(data.minReceived!.replace('.', ''));
  if (minimum <= 0n || minimum > output || minimum < output * 99n / 100n) throw new Error('Unsafe Alcor price floor');
  return { output: `${data.output} CHEESE`, minimum: `${data.minReceived} CHEESE` };
}

export async function fetchRewardQuote(balance: string): Promise<RewardQuote> {
  if (waxUnits(balance) < MIN_SWAP_UNITS) throw new Error('At least 50 WAX is required');
  const config = await fetchXCheeseConfig();
  if (!config?.alcor_pool_id) throw new Error('Pool configuration unavailable');
  const params = new URLSearchParams({ trade_type: 'EXACT_INPUT', input: 'wax-eosio.token', output: 'cheese-cheeseburger', amount: balance.split(' ')[0], slippage: '1', receiver: XCHEESE_CONFIG.contractAccount, maxHops: '1' });
  const data = await timedFetch(`https://wax.alcor.exchange/api/v2/swapRouter/getRoute?${params}`);
  return validateRewardQuote(data, config.alcor_pool_id);
}

export function buildRewardSwapAction(balance: string, minimum: string, account: string, permission: string): WaxAction {
  if (!canSwapRewards(balance, account)) throw new Error('Only the operator can swap at least 50 WAX');
  if (!/^\d+\.\d{4} CHEESE$/.test(minimum) || BigInt(minimum.split(' ')[0].replace('.', '')) <= 0n) throw new Error('A positive CHEESE price floor is required');
  return { account: XCHEESE_CONFIG.contractAccount, name: 'swaprewards', authorization: [{ actor: account, permission }], data: { wax_to_swap: balance, min_cheese_out: minimum } };
}