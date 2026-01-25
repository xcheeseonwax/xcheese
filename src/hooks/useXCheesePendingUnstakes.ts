import { useState, useEffect, useCallback } from 'react';
import {
  UnstakeRecord,
  fetchUserUnstakes,
  assetToNumber,
  getSecondsUntilClaimable,
  XCHEESE_CONFIG,
} from '@/lib/xcheese';

export interface EnhancedUnstakeRecord extends UnstakeRecord {
  xcheeseAmount: number;
  cheeseAmount: number;
  secondsRemaining: number;
  isClaimable: boolean;
  progressPercent: number;
}

export interface PendingUnstakesData {
  // Unstake records with computed values
  unstakes: EnhancedUnstakeRecord[];
  
  // Totals
  totalPendingCheese: number;
  totalPendingXCheese: number;
  claimableCount: number;
  
  // Loading state
  isLoading: boolean;
  error: string | null;
  
  // Actions
  refetch: () => Promise<void>;
}

export function useXCheesePendingUnstakes(
  account: string | null,
  refreshInterval: number = 30000
): PendingUnstakesData {
  const [unstakes, setUnstakes] = useState<UnstakeRecord[]>([]);
  const [enhancedUnstakes, setEnhancedUnstakes] = useState<EnhancedUnstakeRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchUnstakes = useCallback(async () => {
    if (!account) {
      setUnstakes([]);
      setEnhancedUnstakes([]);
      setIsLoading(false);
      return;
    }

    try {
      setError(null);
      const data = await fetchUserUnstakes(account);
      setUnstakes(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch unstakes');
    } finally {
      setIsLoading(false);
    }
  }, [account]);

  // Initial fetch and refresh interval
  useEffect(() => {
    fetchUnstakes();
    
    const interval = setInterval(fetchUnstakes, refreshInterval);
    return () => clearInterval(interval);
  }, [fetchUnstakes, refreshInterval]);

  // Update countdown timers every second
  useEffect(() => {
    const updateCountdowns = () => {
      const now = Math.floor(Date.now() / 1000);
      
      const enhanced = unstakes.map((unstake) => {
        const secondsRemaining = getSecondsUntilClaimable(unstake.available_time);
        const isClaimable = secondsRemaining === 0;
        
        // Calculate progress (0-100%)
        const totalDuration = XCHEESE_CONFIG.cooldownSeconds;
        const elapsed = now - unstake.request_time;
        const progressPercent = Math.min(100, (elapsed / totalDuration) * 100);
        
        return {
          ...unstake,
          xcheeseAmount: assetToNumber(unstake.xcheese_burned),
          cheeseAmount: assetToNumber(unstake.cheese_owed),
          secondsRemaining,
          isClaimable,
          progressPercent,
        };
      });
      
      setEnhancedUnstakes(enhanced);
    };
    
    updateCountdowns();
    const interval = setInterval(updateCountdowns, 1000);
    return () => clearInterval(interval);
  }, [unstakes]);

  // Calculate totals
  const totalPendingCheese = enhancedUnstakes.reduce(
    (sum, u) => sum + u.cheeseAmount,
    0
  );
  const totalPendingXCheese = enhancedUnstakes.reduce(
    (sum, u) => sum + u.xcheeseAmount,
    0
  );
  const claimableCount = enhancedUnstakes.filter((u) => u.isClaimable).length;

  return {
    unstakes: enhancedUnstakes,
    totalPendingCheese,
    totalPendingXCheese,
    claimableCount,
    isLoading,
    error,
    refetch: fetchUnstakes,
  };
}
