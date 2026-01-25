// Token Registry for WAX blockchain tokens

export interface TokenInfo {
  symbol: string;
  contract: string;
  precision: number;
  name: string;
  logo?: string;
  description?: string;
}

export const TOKEN_REGISTRY: Record<string, TokenInfo> = {
  WAX: {
    symbol: 'WAX',
    contract: 'eosio.token',
    precision: 8,
    name: 'WAX',
    description: 'Native WAX blockchain token',
  },
  CHEESE: {
    symbol: 'CHEESE',
    contract: 'cheeseburger',
    precision: 4,
    name: 'CHEESE',
    description: 'The cheesiest token on WAX',
  },
  XCHEESE: {
    symbol: 'XCHEESE',
    contract: 'xcheesewaxxx', // Update after deployment
    precision: 4,
    name: 'xCHEESE',
    description: 'Yield-bearing wrapped CHEESE - stake CHEESE, earn yield automatically',
  },
};

export function getTokenInfo(symbol: string): TokenInfo | null {
  return TOKEN_REGISTRY[symbol.toUpperCase()] || null;
}

export function formatTokenAmount(amount: number, symbol: string): string {
  const token = getTokenInfo(symbol);
  const precision = token?.precision ?? 4;
  return `${amount.toFixed(precision)} ${symbol}`;
}
