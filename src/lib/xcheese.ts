// xCHEESE Liquid Wrapper - Frontend Library
// xSOV-style model: 100% liquid, instant redemption, no lockups

// ============================================
// CONFIGURATION
// ============================================

export const XCHEESE_CONFIG = {
  contractAccount: 'xcheeseliqst',
  tokenContract: 'xcheesetoken',
  cheeseContract: 'cheeseburger',
  alcorSwapContract: 'swap.alcor',
  alcorPoolId: 1252,

  // Mint fee (total 1.5%): 1% boosts backing, 0.5% nulled (deflationary on CHEESE)
  mintTotalFeePercent: 1.5,
  mintBackingFeePercent: 1.0,
  mintNullFeePercent: 0.5,

  // Redeem: no fee, no null
  redeemFeePercent: 0,

  // Minimums
  minDeposit: 1.0,
  minRedeem: 1.0,

  // RPC endpoints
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
  alcor_pool_id?: number;
}

export interface TokenBalance {
  balance: string;
}

export interface Asset {
  amount: number;
  symbol: string;
  precision: number;
}

export interface ConversionRate {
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
  return { amount: parseFloat(amountStr), symbol, precision };
}

export function formatAsset(amount: number, symbol: string, precision: number = 4): string {
  const factor = Math.pow(10, precision);
  const truncated = Math.floor(amount * factor) / factor;
  return `${truncated.toFixed(precision)} ${symbol}`;
}

export function assetToNumber(assetString: string): number {
  return parseAsset(assetString).amount;
}

// ============================================
// INPUT SANITIZATION
// ============================================

const MAX_TOKEN_SUPPLY = 21_000_000;

export function sanitizeAmount(amount: number): number {
  if (!Number.isFinite(amount) || amount <= 0) return 0;
  if (amount > MAX_TOKEN_SUPPLY) return 0;
  return Math.floor(amount * 10000) / 10000;
}

// ============================================
// CONVERSION RATE
// ============================================

export function calculateConversionRate(config: XCheeseConfig | null): ConversionRate {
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
  return { rate: cheesePerXCheese, cheesePerXCheese, xcheesePerCheese };
}

export function calculateXCheeseForCheese(cheeseAmount: number, config: XCheeseConfig | null): number {
  const rate = calculateConversionRate(config);
  // 1.5% total mint fee (1% to backing + 0.5% nulled) — user mints against the remaining 98.5%
  const amountAfterFee = cheeseAmount * (1 - XCHEESE_CONFIG.mintTotalFeePercent / 100);
  return amountAfterFee * rate.xcheesePerCheese;
}

export function calculateCheeseForXCheese(xcheeseAmount: number, config: XCheeseConfig | null): number {
  const rate = calculateConversionRate(config);
  // No redeem fee — user receives the full proportional CHEESE
  return xcheeseAmount * rate.cheesePerXCheese;
}

// ============================================
// TABLE FETCHERS
// ============================================

async function fetchWithTimeout(url: string, options: RequestInit, timeoutMs: number = 5000): Promise<Response> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...options, signal: controller.signal });
  } finally {
    clearTimeout(timeoutId);
  }
}

async function fetchTableRows<T>(code: string, scope: string, table: string, limit: number = 1): Promise<T[]> {
  for (const rpcUrl of XCHEESE_CONFIG.rpcEndpoints) {
    try {
      const response = await fetchWithTimeout(
        `${rpcUrl}/v1/chain/get_table_rows`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ code, scope, table, limit, json: true }),
        },
        5000
      );
      if (!response.ok) continue;
      const data = await response.json();
      return data.rows || [];
    } catch (error) {
      console.warn(`Failed to fetch ${table} from ${rpcUrl}:`, error);
    }
  }
  console.error(`Failed to fetch ${table} from all endpoints`);
  return [];
}

export async function fetchXCheeseConfig(): Promise<XCheeseConfig | null> {
  const rows = await fetchTableRows<XCheeseConfig>(
    XCHEESE_CONFIG.contractAccount, XCHEESE_CONFIG.contractAccount, 'config'
  );
  return rows.length > 0 ? rows[0] : null;
}

export async function fetchXCheeseBalance(account: string): Promise<number> {
  const rows = await fetchTableRows<TokenBalance>(
    XCHEESE_CONFIG.tokenContract, account, 'accounts'
  );
  return rows.length > 0 ? assetToNumber(rows[0].balance) : 0;
}

export async function fetchCheeseBalance(account: string): Promise<number> {
  const rows = await fetchTableRows<TokenBalance>(
    XCHEESE_CONFIG.cheeseContract, account, 'accounts', 10
  );
  const cheeseRow = rows.find((row) => row.balance.includes('CHEESE'));
  return cheeseRow ? assetToNumber(cheeseRow.balance) : 0;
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

export function buildMintAction(user: string, cheeseAmount: number): WaxAction {
  const safe = sanitizeAmount(cheeseAmount);
  if (safe === 0) throw new Error('Invalid mint amount');
  return {
    account: XCHEESE_CONFIG.cheeseContract,
    name: 'transfer',
    authorization: [{ actor: user, permission: 'active' }],
    data: {
      from: user,
      to: XCHEESE_CONFIG.contractAccount,
      quantity: formatAsset(safe, 'CHEESE', 4),
      memo: 'mint',
    },
  };
}

export function buildRedeemAction(user: string, xcheeseAmount: number): WaxAction {
  const safe = sanitizeAmount(xcheeseAmount);
  if (safe === 0) throw new Error('Invalid redeem amount');
  return {
    account: XCHEESE_CONFIG.tokenContract,
    name: 'transfer',
    authorization: [{ actor: user, permission: 'active' }],
    data: {
      from: user,
      to: XCHEESE_CONFIG.contractAccount,
      quantity: formatAsset(safe, 'XCHEESE', 4),
      memo: 'redeem',
    },
  };
}

export function buildClaimRewardsAction(user: string): WaxAction {
  return {
    account: XCHEESE_CONFIG.contractAccount,
    name: 'claimrewards',
    authorization: [{ actor: user, permission: 'active' }],
    data: {},
  };
}

// ============================================
// VOTE REWARD COOLDOWN (cheese.null pattern)
// ============================================

export const CLAIM_COOLDOWN_MS = 24 * 60 * 60 * 1000; // 24 hours

export interface VoterInfo {
  owner: string;
  last_claim_time: string;
  [key: string]: unknown;
}

export async function fetchVoterInfo(account: string): Promise<VoterInfo | null> {
  for (const rpcUrl of XCHEESE_CONFIG.rpcEndpoints) {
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
      if (data.rows && data.rows.length > 0) return data.rows[0];
      return null;
    } catch (error) {
      console.warn(`Failed to fetch voter info from ${rpcUrl}:`, error);
    }
  }
  return null;
}

export function getTimeUntilNextClaim(lastClaimTimeMicro: number): number {
  const lastClaimMs = lastClaimTimeMicro / 1000;
  const nextClaimMs = lastClaimMs + CLAIM_COOLDOWN_MS;
  return Math.max(0, nextClaimMs - Date.now());
}

export function formatCountdown(ms: number): string {
  if (ms <= 0) return 'Ready!';
  const hours = Math.floor(ms / (1000 * 60 * 60));
  const minutes = Math.floor((ms % (1000 * 60 * 60)) / (1000 * 60));
  const seconds = Math.floor((ms % (1000 * 60)) / 1000);
  return `${hours}h ${minutes}m ${seconds}s`;
}