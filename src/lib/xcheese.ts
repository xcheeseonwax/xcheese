// xCHEESE Liquid Staking - Frontend Library
// Types, table fetchers, action builders, and utilities

// ============================================
// CONFIGURATION
// ============================================

export const XCHEESE_CONFIG = {
  // Staking contract account
  contractAccount: 'xcheeseliqst',
  
  // xCHEESE token contract (separate standard eosio.token)
  tokenContract: 'xcheestoken',
  
  // Other token contracts
  cheeseContract: 'cheeseburger',
  waxContract: 'eosio.token',
  
  // Alcor pool ID for WAX/CHEESE swaps (update with actual ID)
  alcorPoolId: 0, // placeholder - update after deployment
  
  // Constants
  cooldownSeconds: 259200, // 72 hours
  faucetPercent: 70, // 70% staked to cheesecheese
  liquidPercent: 30,
  instantUnstakePenaltyPercent: 14, // 14% penalty for instant unstake
  unstakeFeePercent: 1, // 1% exit fee on all unstakes
  depositFeePercent: 1, // 1% deposit fee goes to backing
  
  // Minimum amounts (prevent dust attacks - matches smart contract)
  minDeposit: 1.0,    // 1.0000 CHEESE minimum
  minUnstake: 1.0,    // 1.0000 xCHEESE minimum
  
  // RPC endpoints (CORS-friendly)
  rpcEndpoints: [
    'https://wax.pink.gg',
    'https://api.waxsweden.org',
    'https://wax.greymass.com',
    'https://wax.eosrio.io',
  ],
};

// ============================================
// TYPE DEFINITIONS
// ============================================

export interface XCheeseConfig {
  cheese_backing: string;
  xcheese_supply: string;
  liquid_reserve: string;
  staked_to_faucet: string;
  pending_unstake_total: string;
  emergency_unstake_pending: boolean;
  emergency_unstake_time: number;
  alcor_pool_id: number;
}

export interface UnstakeRecord {
  id: number;
  xcheese_burned: string;
  cheese_owed: string;
  request_time: number;
  available_time: number;
}

export interface TokenBalance {
  balance: string;
}

export interface Asset {
  amount: number;
  symbol: string;
  precision: number;
}

export interface ExchangeRate {
  rate: number;
  cheesePerXCheese: number;
  xcheesePerCheese: number;
}

// ============================================
// ASSET PARSING UTILITIES
// ============================================

export function parseAsset(assetString: string): Asset {
  const parts = assetString.trim().split(' ');
  if (parts.length !== 2) {
    return { amount: 0, symbol: 'UNKNOWN', precision: 4 };
  }
  
  const [amountStr, symbol] = parts;
  const decimalIndex = amountStr.indexOf('.');
  const precision = decimalIndex >= 0 ? amountStr.length - decimalIndex - 1 : 0;
  const amount = parseFloat(amountStr);
  
  return { amount, symbol, precision };
}

export function formatAsset(amount: number, symbol: string, precision: number = 4): string {
  return `${amount.toFixed(precision)} ${symbol}`;
}

export function assetToNumber(assetString: string): number {
  const asset = parseAsset(assetString);
  return asset.amount;
}

// ============================================
// EXCHANGE RATE CALCULATIONS
// ============================================

export function calculateExchangeRate(config: XCheeseConfig | null): ExchangeRate {
  if (!config) {
    return { rate: 1, cheesePerXCheese: 1, xcheesePerCheese: 1 };
  }
  
  const cheeseBacking = assetToNumber(config.cheese_backing);
  const xcheeseSupply = assetToNumber(config.xcheese_supply);
  
  if (xcheeseSupply === 0 || cheeseBacking === 0) {
    return { rate: 1, cheesePerXCheese: 1, xcheesePerCheese: 1 };
  }
  
  const cheesePerXCheese = cheeseBacking / xcheeseSupply;
  const xcheesePerCheese = xcheeseSupply / cheeseBacking;
  
  return {
    rate: cheesePerXCheese,
    cheesePerXCheese,
    xcheesePerCheese,
  };
}

export function calculateXCheeseForCheese(
  cheeseAmount: number,
  config: XCheeseConfig | null
): number {
  const rate = calculateExchangeRate(config);
  
  // Apply 1% deposit fee (fee stays in backing, user gets xCHEESE for 99%)
  const feePercent = XCHEESE_CONFIG.depositFeePercent / 100;
  const amountAfterFee = cheeseAmount * (1 - feePercent);
  
  return amountAfterFee * rate.xcheesePerCheese;
}

export function calculateCheeseForXCheese(
  xcheeseAmount: number,
  config: XCheeseConfig | null
): number {
  const rate = calculateExchangeRate(config);
  const rawValue = xcheeseAmount * rate.cheesePerXCheese;
  
  // Apply 1% exit fee (fee stays in backing)
  const feePercent = XCHEESE_CONFIG.unstakeFeePercent / 100;
  return rawValue * (1 - feePercent);
}

export function calculateInstantUnstakeReceive(
  xcheeseAmount: number,
  config: XCheeseConfig | null
): { receive: number; fee: number; penalty: number; fullValue: number } {
  const rate = calculateExchangeRate(config);
  const fullValue = xcheeseAmount * rate.cheesePerXCheese;
  const feePercent = XCHEESE_CONFIG.unstakeFeePercent / 100;
  const penaltyPercent = XCHEESE_CONFIG.instantUnstakePenaltyPercent / 100;
  const fee = fullValue * feePercent;
  const penalty = fullValue * penaltyPercent;
  const receive = fullValue - fee - penalty;
  
  return { receive, fee, penalty, fullValue };
}

export function canInstantUnstake(
  xcheeseAmount: number,
  config: XCheeseConfig | null
): boolean {
  if (!config) return false;
  
  const fullValue = calculateCheeseForXCheese(xcheeseAmount, config);
  const liquidReserve = assetToNumber(config.liquid_reserve);
  
  return liquidReserve >= fullValue;
}

// ============================================
// TIME UTILITIES
// ============================================

export function getSecondsUntilClaimable(availableTime: number): number {
  const now = Math.floor(Date.now() / 1000);
  return Math.max(0, availableTime - now);
}

export function formatCountdown(seconds: number): string {
  if (seconds <= 0) return 'Ready';
  
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const secs = seconds % 60;
  
  if (hours > 0) {
    return `${hours}h ${minutes}m ${secs}s`;
  } else if (minutes > 0) {
    return `${minutes}m ${secs}s`;
  }
  return `${secs}s`;
}

// ============================================
// TABLE FETCHERS
// ============================================

// Fetch with timeout wrapper
async function fetchWithTimeout(
  url: string,
  options: RequestInit,
  timeoutMs: number = 5000
): Promise<Response> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(url, {
      ...options,
      signal: controller.signal,
    });
    return response;
  } finally {
    clearTimeout(timeoutId);
  }
}

export async function fetchXCheeseConfig(): Promise<XCheeseConfig | null> {
  const endpoints = XCHEESE_CONFIG.rpcEndpoints;

  for (const rpcUrl of endpoints) {
    try {
      const response = await fetchWithTimeout(
        `${rpcUrl}/v1/chain/get_table_rows`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            code: XCHEESE_CONFIG.contractAccount,
            scope: XCHEESE_CONFIG.contractAccount,
            table: 'config',
            limit: 1,
            json: true,
          }),
        },
        5000
      );

      if (!response.ok) continue;

      const data = await response.json();

      if (data.rows && data.rows.length > 0) {
        return data.rows[0] as XCheeseConfig;
      }
      return null;
    } catch (error) {
      console.warn(`Failed to fetch xCHEESE config from ${rpcUrl}:`, error);
      continue;
    }
  }

  console.error('Failed to fetch xCHEESE config from all endpoints');
  return null;
}

export async function fetchUserUnstakes(account: string): Promise<UnstakeRecord[]> {
  const endpoints = XCHEESE_CONFIG.rpcEndpoints;

  for (const rpcUrl of endpoints) {
    try {
      const response = await fetchWithTimeout(
        `${rpcUrl}/v1/chain/get_table_rows`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            code: XCHEESE_CONFIG.contractAccount,
            scope: account,
            table: 'unstakes',
            limit: 100,
            json: true,
          }),
        },
        5000
      );

      if (!response.ok) continue;

      const data = await response.json();
      return (data.rows || []) as UnstakeRecord[];
    } catch (error) {
      console.warn(`Failed to fetch unstakes from ${rpcUrl}:`, error);
      continue;
    }
  }

  console.error('Failed to fetch user unstakes from all endpoints');
  return [];
}

export async function fetchXCheeseBalance(account: string): Promise<number> {
  const endpoints = XCHEESE_CONFIG.rpcEndpoints;

  for (const rpcUrl of endpoints) {
    try {
      const response = await fetchWithTimeout(
        `${rpcUrl}/v1/chain/get_table_rows`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            // Query from token contract (xcheestoken) instead of staking contract
            code: XCHEESE_CONFIG.tokenContract,
            scope: account,
            table: 'accounts',
            limit: 1,
            json: true,
          }),
        },
        5000
      );

      if (!response.ok) continue;

      const data = await response.json();

      if (data.rows && data.rows.length > 0) {
        return assetToNumber(data.rows[0].balance);
      }
      return 0;
    } catch (error) {
      console.warn(`Failed to fetch xCHEESE balance from ${rpcUrl}:`, error);
      continue;
    }
  }

  console.error('Failed to fetch xCHEESE balance from all endpoints');
  return 0;
}

export async function fetchCheeseBalance(account: string): Promise<number> {
  const endpoints = XCHEESE_CONFIG.rpcEndpoints;

  for (const rpcUrl of endpoints) {
    try {
      const response = await fetchWithTimeout(
        `${rpcUrl}/v1/chain/get_table_rows`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            code: XCHEESE_CONFIG.cheeseContract,
            scope: account,
            table: 'accounts',
            limit: 10,
            json: true,
          }),
        },
        5000
      );

      if (!response.ok) continue;

      const data = await response.json();

      if (data.rows && data.rows.length > 0) {
        const cheeseRow = data.rows.find((row: TokenBalance) =>
          row.balance.includes('CHEESE')
        );
        if (cheeseRow) {
          return assetToNumber(cheeseRow.balance);
        }
      }
      return 0;
    } catch (error) {
      console.warn(`Failed to fetch CHEESE balance from ${rpcUrl}:`, error);
      continue;
    }
  }

  console.error('Failed to fetch CHEESE balance from all endpoints');
  return 0;
}

// ============================================
// ACTION BUILDERS
// ============================================

export interface WaxAction {
  account: string;
  name: string;
  authorization: Array<{ actor: string; permission: string }>;
  data: Record<string, unknown>;
}

export function buildStakeAction(
  user: string,
  cheeseAmount: number
): WaxAction {
  return {
    account: XCHEESE_CONFIG.cheeseContract,
    name: 'transfer',
    authorization: [{ actor: user, permission: 'active' }],
    data: {
      from: user,
      to: XCHEESE_CONFIG.contractAccount,
      quantity: formatAsset(cheeseAmount, 'CHEESE', 4),
      memo: 'stake',
    },
  };
}

/**
 * Build action to request unstake (72h cooldown)
 * User transfers xCHEESE to staking contract with memo "unstake"
 */
export function buildRequestUnstakeAction(
  user: string,
  xcheeseAmount: number
): WaxAction {
  return {
    account: XCHEESE_CONFIG.tokenContract,
    name: 'transfer',
    authorization: [{ actor: user, permission: 'active' }],
    data: {
      from: user,
      to: XCHEESE_CONFIG.contractAccount,
      quantity: formatAsset(xcheeseAmount, 'XCHEESE', 4),
      memo: 'unstake',
    },
  };
}

/**
 * Build action for instant unstake (1% fee + 14% penalty = 15% total)
 * User transfers xCHEESE to staking contract with memo "instantunstake"
 */
export function buildInstantUnstakeAction(
  user: string,
  xcheeseAmount: number
): WaxAction {
  return {
    account: XCHEESE_CONFIG.tokenContract,
    name: 'transfer',
    authorization: [{ actor: user, permission: 'active' }],
    data: {
      from: user,
      to: XCHEESE_CONFIG.contractAccount,
      quantity: formatAsset(xcheeseAmount, 'XCHEESE', 4),
      memo: 'instantunstake',
    },
  };
}

export function buildClaimUnstakeAction(
  user: string,
  unstakeId: number
): WaxAction {
  return {
    account: XCHEESE_CONFIG.contractAccount,
    name: 'claimunstake',
    authorization: [{ actor: user, permission: 'active' }],
    data: {
      user,
      unstake_id: unstakeId,
    },
  };
}

export function buildClaimYieldAction(user: string): WaxAction {
  return {
    account: XCHEESE_CONFIG.contractAccount,
    name: 'claimyield',
    authorization: [{ actor: user, permission: 'active' }],
    data: {},
  };
}

export function buildProcessEmergencyAction(user: string): WaxAction {
  return {
    account: XCHEESE_CONFIG.contractAccount,
    name: 'processemerg',
    authorization: [{ actor: user, permission: 'active' }],
    data: {},
  };
}

// ============================================
// APY ESTIMATION
// ============================================

export function estimateAPY(
  currentRate: number,
  previousRate: number,
  daysBetween: number
): number {
  if (previousRate <= 0 || daysBetween <= 0) return 0;
  
  const dailyReturn = Math.pow(currentRate / previousRate, 1 / daysBetween) - 1;
  const annualReturn = Math.pow(1 + dailyReturn, 365) - 1;
  
  return annualReturn * 100;
}

// Default estimated APY based on faucet rewards, donations, and entry/exit fees
export function getEstimatedAPY(): number {
  // Estimate based on faucet rewards, CHEESE donations, and entry/exit fees
  // This is a placeholder - real APY should be calculated from historical data
  return 12.0;
}

// ============================================
// VOTE REWARD CLAIMABILITY
// ============================================

export interface VoterInfo {
  owner: string;
  proxy: string;
  producers: string[];
  staked: number;
  last_stake: number;
  last_vote_weight: string;
  proxied_vote_weight: string;
  is_proxy: number;
  flags1: number;
  reserved2: number;
  reserved3: string;
  unpaid_voteshare: string;
  unpaid_voteshare_last_updated: string;
  unpaid_voteshare_change_rate: string;
}

export async function fetchVoterInfo(
  account: string
): Promise<VoterInfo | null> {
  const endpoints = XCHEESE_CONFIG.rpcEndpoints;

  for (const rpcUrl of endpoints) {
    try {
      const response = await fetchWithTimeout(
        `${rpcUrl}/v1/chain/get_table_rows`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            code: 'eosio',
            scope: 'eosio',
            table: 'voters',
            lower_bound: account,
            upper_bound: account,
            limit: 1,
            json: true,
          }),
        },
        5000
      );

      if (!response.ok) continue;

      const data = await response.json();

      if (data.rows && data.rows.length > 0 && data.rows[0].owner === account) {
        return data.rows[0] as VoterInfo;
      }
      return null;
    } catch (error) {
      console.warn(`Failed to fetch voter info from ${rpcUrl}:`, error);
      continue;
    }
  }

  console.error('Failed to fetch voter info from all endpoints');
  return null;
}

export function canClaimVoteRewards(voterInfo: VoterInfo | null): boolean {
  if (!voterInfo || !voterInfo.unpaid_voteshare_last_updated) return false;
  
  const lastUpdate = new Date(voterInfo.unpaid_voteshare_last_updated + 'Z').getTime();
  const cooldownEnd = lastUpdate + 86400000;
  const now = Date.now();
  
  return now >= cooldownEnd;
}

export function getSecondsUntilVoteRewardsClaimable(voterInfo: VoterInfo | null): number {
  if (!voterInfo || !voterInfo.unpaid_voteshare_last_updated) return 0;
  
  const lastUpdate = new Date(voterInfo.unpaid_voteshare_last_updated + 'Z').getTime();
  const cooldownEnd = lastUpdate + 86400000;
  const now = Date.now();
  
  return Math.max(0, Math.floor((cooldownEnd - now) / 1000));
}
