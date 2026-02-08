import { useState, useEffect, useCallback } from 'react';
import {
  VoterInfo,
  fetchVoterInfo,
  canClaimVoteRewards,
  getSecondsUntilVoteRewardsClaimable,
  XCHEESE_CONFIG,
} from '@/lib/xcheese';

export interface VoteRewardStatus {
  voterInfo: VoterInfo | null;
  canClaim: boolean;
  secondsUntilClaimable: number;
  isLoading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
}

export function useVoteRewardStatus(refreshInterval: number = 30000): VoteRewardStatus {
  const [voterInfo, setVoterInfo] = useState<VoterInfo | null>(null);
  const [secondsUntilClaimable, setSecondsUntilClaimable] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    try {
      setError(null);
      const data = await fetchVoterInfo(XCHEESE_CONFIG.contractAccount);
      setVoterInfo(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch voter info');
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Initial fetch and refresh interval
  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, refreshInterval);
    return () => clearInterval(interval);
  }, [fetchData, refreshInterval]);

  // Update countdown every second
  useEffect(() => {
    const updateCountdown = () => {
      setSecondsUntilClaimable(getSecondsUntilVoteRewardsClaimable(voterInfo));
    };
    
    updateCountdown();
    const interval = setInterval(updateCountdown, 1000);
    return () => clearInterval(interval);
  }, [voterInfo]);

  return {
    voterInfo,
    canClaim: canClaimVoteRewards(voterInfo),
    secondsUntilClaimable,
    isLoading,
    error,
    refetch: fetchData,
  };
}
