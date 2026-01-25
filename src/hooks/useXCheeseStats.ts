import { useState, useEffect, useCallback } from 'react';
import {
  XCheeseConfig,
  fetchXCheeseConfig,
  calculateExchangeRate,
  assetToNumber,
  getSecondsUntilUtcMidnight,
  canClaimFaucet,
  getEstimatedAPY,
  XCHEESE_CONFIG,
} from '@/lib/xcheese';

export interface XCheeseStats {
  // Config data
  config: XCheeseConfig | null;
  
  // Computed values
  exchangeRate: number;
  cheesePerXCheese: number;
  xcheesePerCheese: number;
  
  // Balances
  totalBacking: number;
  totalSupply: number;
  liquidReserve: number;
  stakedToFaucet: number;
  pendingUnstakeTotal: number;
  
  // Emergency state
  emergencyPending: boolean;
  emergencyTimeRemaining: number;
  
  // Claim state
  canClaimYield: boolean;
  nextClaimCountdown: number;
  
  // APY
  estimatedAPY: number;
  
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
  const [nextClaimCountdown, setNextClaimCountdown] = useState(0);
  const [emergencyTimeRemaining, setEmergencyTimeRemaining] = useState(0);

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

  // Initial fetch and refresh interval
  useEffect(() => {
    fetchConfig();
    
    const interval = setInterval(fetchConfig, refreshInterval);
    return () => clearInterval(interval);
  }, [fetchConfig, refreshInterval]);

  // Update countdown timers every second
  useEffect(() => {
    const updateCountdowns = () => {
      // Next claim countdown (UTC midnight)
      setNextClaimCountdown(getSecondsUntilUtcMidnight());
      
      // Emergency time remaining
      if (config?.emergency_unstake_pending && config.emergency_unstake_time) {
        const now = Math.floor(Date.now() / 1000);
        const availableTime = config.emergency_unstake_time + XCHEESE_CONFIG.cooldownSeconds;
        setEmergencyTimeRemaining(Math.max(0, availableTime - now));
      } else {
        setEmergencyTimeRemaining(0);
      }
    };
    
    updateCountdowns();
    const interval = setInterval(updateCountdowns, 1000);
    return () => clearInterval(interval);
  }, [config]);

  // Calculate derived values
  const rate = calculateExchangeRate(config);
  
  const totalBacking = config ? assetToNumber(config.cheese_backing) : 0;
  const totalSupply = config ? assetToNumber(config.xcheese_supply) : 0;
  const liquidReserve = config ? assetToNumber(config.liquid_reserve) : 0;
  const stakedToFaucet = config ? assetToNumber(config.staked_to_faucet) : 0;
  const pendingUnstakeTotal = config ? assetToNumber(config.pending_unstake_total) : 0;

  return {
    config,
    exchangeRate: rate.rate,
    cheesePerXCheese: rate.cheesePerXCheese,
    xcheesePerCheese: rate.xcheesePerCheese,
    totalBacking,
    totalSupply,
    liquidReserve,
    stakedToFaucet,
    pendingUnstakeTotal,
    emergencyPending: config?.emergency_unstake_pending ?? false,
    emergencyTimeRemaining,
    canClaimYield: canClaimFaucet(config),
    nextClaimCountdown,
    estimatedAPY: getEstimatedAPY(),
    isLoading,
    error,
    refetch: fetchConfig,
  };
}
