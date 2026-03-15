// xCHEESE Liquid Staking - Frontend Library
// xSOV-style model: 100% liquid, instant redemption, no lockups

// ============================================
// CONFIGURATION
// ============================================

export const XCHEESE_CONFIG = {
  // Staking contract account
  contractAccount: 'xcheeseliqst',
  
  // xCHEESE token contract (separate standard eosio.token)
  tokenContract: 'xcheesetoken',
  
  // Other token contracts
  cheeseContract: 'cheeseburger',
  
  // Fees
  depositFeePercent: 1.5, // 1.5% total deposit fee
  depositBackingFeePercent: 1.0, // 1.0% goes to backing
  depositBurnFeePercent: 0.5, // 0.5% burned (sent to eosio.null)
  redeemBurnFeePercent: 0.5, // 0.5% burned on redemption
  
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
  
  // Apply 1.5% deposit fee (1% backing + 0.5% burn)
  const feePercent = XCHEESE_CONFIG.depositFeePercent / 100;
  const amountAfterFee = cheeseAmount * (1 - feePercent);
  
  return amountAfterFee * rate.xcheesePerCheese;
}

export function calculateCheeseForXCheese(
  xcheeseAmount: number,
  config: XCheeseConfig | null
): number {
  const rate = calculateExchangeRate(config);
  const fullValue = xcheeseAmount * rate.cheesePerXCheese;
  // Apply 0.5% burn fee on redemption
  const burnFee = fullValue * (XCHEESE_CONFIG.redeemBurnFeePercent / 100);
  return fullValue - burnFee;
}

// ============================================
// TABLE FETCHERS
// ============================================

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
 * Build action for instant redemption (xSOV-style, no cooldown)
 * User transfers xCHEESE to staking contract with memo "unstake"
 * 0.5% burn fee deducted from CHEESE payout
 */
export function buildUnstakeAction(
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
 * Build action to claim WAX vote rewards and convert to CHEESE backing
 * Anyone can call — public action
 */
export function buildClaimRewardsAction(user: string): WaxAction {
  return {
    account: XCHEESE_CONFIG.contractAccount,
    name: 'claimrewards',
    authorization: [{ actor: user, permission: 'active' }],
    data: {},
  };
}
