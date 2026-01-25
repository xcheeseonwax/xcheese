// xCHEESE Liquid Staking - Frontend Library
// Types, table fetchers, action builders, and utilities

// ============================================
// CONFIGURATION
// ============================================

export const XCHEESE_CONFIG = {
  // Contract account (update after deployment)
  contractAccount: 'xcheesewaxxx', // placeholder - update after deployment
  
  // Token contracts
  cheeseContract: 'cheeseburger',
  waxContract: 'eosio.token',
  
  // Alcor pool ID for WAX/CHEESE swaps (update with actual ID)
  alcorPoolId: 0, // placeholder - update after deployment
  
  // Constants
  cooldownSeconds: 259200, // 72 hours
  minFaucetStake: 50000000, // 5,000.0000 CHEESE
  faucetPercent: 70,
  liquidPercent: 30,
  instantUnstakePenaltyPercent: 25, // 25% penalty for instant unstake
  
  // RPC endpoints
  rpcEndpoints: [
    'https://wax.greymass.com',
    'https://api.waxsweden.org',
    'https://wax.pink.gg',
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
  last_faucet_claim: number;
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
  return cheeseAmount * rate.xcheesePerCheese;
}

export function calculateCheeseForXCheese(
  xcheeseAmount: number,
  config: XCheeseConfig | null
): number {
  const rate = calculateExchangeRate(config);
  return xcheeseAmount * rate.cheesePerXCheese;
}

export function calculateInstantUnstakeReceive(
  xcheeseAmount: number,
  config: XCheeseConfig | null
): { receive: number; penalty: number; fullValue: number } {
  const fullValue = calculateCheeseForXCheese(xcheeseAmount, config);
  const penaltyPercent = XCHEESE_CONFIG.instantUnstakePenaltyPercent / 100;
  const penalty = fullValue * penaltyPercent;
  const receive = fullValue - penalty;
  
  return { receive, penalty, fullValue };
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

export function getUtcMidnight(): Date {
  const now = new Date();
  const tomorrow = new Date(Date.UTC(
    now.getUTCFullYear(),
    now.getUTCMonth(),
    now.getUTCDate() + 1,
    0, 0, 0, 0
  ));
  return tomorrow;
}

export function getSecondsUntilUtcMidnight(): number {
  const now = new Date();
  const midnight = getUtcMidnight();
  return Math.max(0, Math.floor((midnight.getTime() - now.getTime()) / 1000));
}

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

export function canClaimFaucet(config: XCheeseConfig | null): boolean {
  if (!config) return false;
  
  const stakedAmount = assetToNumber(config.staked_to_faucet);
  const minStake = XCHEESE_CONFIG.minFaucetStake / 10000; // Convert to decimal
  
  if (stakedAmount < minStake) return false;
  
  const lastClaimDay = Math.floor(config.last_faucet_claim / 86400);
  const currentDay = Math.floor(Date.now() / 1000 / 86400);
  
  return currentDay > lastClaimDay;
}

// ============================================
// TABLE FETCHERS
// ============================================

export async function fetchXCheeseConfig(
  rpcUrl: string = XCHEESE_CONFIG.rpcEndpoints[0]
): Promise<XCheeseConfig | null> {
  try {
    const response = await fetch(`${rpcUrl}/v1/chain/get_table_rows`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        code: XCHEESE_CONFIG.contractAccount,
        scope: XCHEESE_CONFIG.contractAccount,
        table: 'config',
        limit: 1,
        json: true,
      }),
    });
    
    const data = await response.json();
    
    if (data.rows && data.rows.length > 0) {
      return data.rows[0] as XCheeseConfig;
    }
    return null;
  } catch (error) {
    console.error('Failed to fetch xCHEESE config:', error);
    return null;
  }
}

export async function fetchUserUnstakes(
  account: string,
  rpcUrl: string = XCHEESE_CONFIG.rpcEndpoints[0]
): Promise<UnstakeRecord[]> {
  try {
    const response = await fetch(`${rpcUrl}/v1/chain/get_table_rows`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        code: XCHEESE_CONFIG.contractAccount,
        scope: account,
        table: 'unstakes',
        limit: 100,
        json: true,
      }),
    });
    
    const data = await response.json();
    return (data.rows || []) as UnstakeRecord[];
  } catch (error) {
    console.error('Failed to fetch user unstakes:', error);
    return [];
  }
}

export async function fetchXCheeseBalance(
  account: string,
  rpcUrl: string = XCHEESE_CONFIG.rpcEndpoints[0]
): Promise<number> {
  try {
    const response = await fetch(`${rpcUrl}/v1/chain/get_table_rows`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        code: XCHEESE_CONFIG.contractAccount,
        scope: account,
        table: 'accounts',
        limit: 1,
        json: true,
      }),
    });
    
    const data = await response.json();
    
    if (data.rows && data.rows.length > 0) {
      return assetToNumber(data.rows[0].balance);
    }
    return 0;
  } catch (error) {
    console.error('Failed to fetch xCHEESE balance:', error);
    return 0;
  }
}

export async function fetchCheeseBalance(
  account: string,
  rpcUrl: string = XCHEESE_CONFIG.rpcEndpoints[0]
): Promise<number> {
  try {
    const response = await fetch(`${rpcUrl}/v1/chain/get_table_rows`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        code: XCHEESE_CONFIG.cheeseContract,
        scope: account,
        table: 'accounts',
        limit: 10,
        json: true,
      }),
    });
    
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
    console.error('Failed to fetch CHEESE balance:', error);
    return 0;
  }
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

export function buildRequestUnstakeAction(
  user: string,
  xcheeseAmount: number
): WaxAction {
  return {
    account: XCHEESE_CONFIG.contractAccount,
    name: 'requestunstake',
    authorization: [{ actor: user, permission: 'active' }],
    data: {
      user,
      xcheese_amount: formatAsset(xcheeseAmount, 'XCHEESE', 4),
    },
  };
}

export function buildInstantUnstakeAction(
  user: string,
  xcheeseAmount: number
): WaxAction {
  return {
    account: XCHEESE_CONFIG.contractAccount,
    name: 'instantunstake',
    authorization: [{ actor: user, permission: 'active' }],
    data: {
      user,
      xcheese_amount: formatAsset(xcheeseAmount, 'XCHEESE', 4),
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

// Default estimated APY based on typical faucet yield
export function getEstimatedAPY(): number {
  // Estimate based on typical cheesefaucet rates
  // This is a placeholder - real APY should be calculated from historical data
  return 15.5;
}
