import { useState, useEffect, useCallback } from 'react';
import {
  fetchXCheeseBalance,
  fetchCheeseBalance,
  calculateCheeseForXCheese,
  fetchXCheeseConfig,
  XCheeseConfig,
} from '@/lib/xcheese';

export interface XCheeseBalanceData {
  // xCHEESE balance
  xcheeseBalance: number;
  
  // CHEESE balance (for staking)
  cheeseBalance: number;
  
  // xCHEESE value in CHEESE at current rate
  xcheeseValueInCheese: number;
  
  // Loading state
  isLoading: boolean;
  error: string | null;
  
  // Actions
  refetch: () => Promise<void>;
}

export function useXCheeseBalance(
  account: string | null,
  refreshInterval: number = 30000
): XCheeseBalanceData {
  const [xcheeseBalance, setXcheeseBalance] = useState(0);
  const [cheeseBalance, setCheeseBalance] = useState(0);
  const [config, setConfig] = useState<XCheeseConfig | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchBalances = useCallback(async () => {
    if (!account) {
      setXcheeseBalance(0);
      setCheeseBalance(0);
      setIsLoading(false);
      return;
    }

    try {
      setError(null);
      
      // Fetch all data in parallel
      const [xcheese, cheese, cfg] = await Promise.all([
        fetchXCheeseBalance(account),
        fetchCheeseBalance(account),
        fetchXCheeseConfig(),
      ]);
      
      setXcheeseBalance(xcheese);
      setCheeseBalance(cheese);
      setConfig(cfg);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch balances');
    } finally {
      setIsLoading(false);
    }
  }, [account]);

  // Initial fetch and refresh interval
  useEffect(() => {
    fetchBalances();
    
    const interval = setInterval(fetchBalances, refreshInterval);
    return () => clearInterval(interval);
  }, [fetchBalances, refreshInterval]);

  // Calculate xCHEESE value in CHEESE
  const xcheeseValueInCheese = calculateCheeseForXCheese(xcheeseBalance, config);

  return {
    xcheeseBalance,
    cheeseBalance,
    xcheeseValueInCheese,
    isLoading,
    error,
    refetch: fetchBalances,
  };
}
