import { useState, useEffect, useCallback } from 'react';
import {
  XCheeseConfig,
  fetchXCheeseConfig,
  calculateConversionRate,
  assetToNumber,
} from '@/lib/xcheese';

export interface XCheeseStats {
  config: XCheeseConfig | null;
  
  // Computed values
  conversionRate: number;
  cheesePerXCheese: number;
  xcheesePerCheese: number;
  
  // Balances
  totalBacking: number;
  totalSupply: number;
  
  // Loading state
  isLoading: boolean;
  error: string | null;
  
  // Actions
  refetch: () => Promise<void>;
}

export function useXCheeseStats(refreshInterval: number = 30000): XCheeseStats {
  const [config, setConfig] = useState<XCheeseConfig | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchConfig = useCallback(async () => {
    try {
      setError(null);
      const data = await fetchXCheeseConfig();
      setConfig(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch config');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchConfig();
    const interval = setInterval(fetchConfig, refreshInterval);
    return () => clearInterval(interval);
  }, [fetchConfig, refreshInterval]);

  const rate = calculateConversionRate(config);
  
  const totalBacking = config ? assetToNumber(config.cheese_backing) : 0;
  const totalSupply = config ? assetToNumber(config.xcheese_supply) : 0;

  return {
    config,
    conversionRate: rate.rate,
    cheesePerXCheese: rate.cheesePerXCheese,
    xcheesePerCheese: rate.xcheesePerCheese,
    totalBacking,
    totalSupply,
    isLoading,
    error,
    refetch: fetchConfig,
  };
}
