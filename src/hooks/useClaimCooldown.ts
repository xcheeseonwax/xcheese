import { useState, useEffect, useCallback } from 'react';
import {
  fetchVoterInfo,
  getTimeUntilNextClaim,
  formatCountdown,
  XCHEESE_CONFIG,
} from '@/lib/xcheese';

export interface ClaimCooldownState {
  canClaim: boolean;
  timeUntilNextClaim: number;
  formattedCountdown: string;
  isLoading: boolean;
}

export function useClaimCooldown(refreshInterval: number = 30000): ClaimCooldownState {
  const [lastClaimTimeMicro, setLastClaimTimeMicro] = useState<number | null>(null);
  const [timeUntilNextClaim, setTimeUntilNextClaim] = useState(0);
  const [isLoading, setIsLoading] = useState(true);

  const fetchCooldown = useCallback(async () => {
    try {
      const voterInfo = await fetchVoterInfo(XCHEESE_CONFIG.contractAccount);
      if (voterInfo && voterInfo.last_claim_time) {
        // last_claim_time is in microseconds since epoch
        const micro = typeof voterInfo.last_claim_time === 'string'
          ? parseInt(voterInfo.last_claim_time, 10)
          : voterInfo.last_claim_time as number;
        setLastClaimTimeMicro(micro);
      } else {
        setLastClaimTimeMicro(0); // Never claimed = can claim now
      }
    } catch {
      console.warn('Failed to fetch claim cooldown');
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Fetch voter info on interval
  useEffect(() => {
    fetchCooldown();
    const interval = setInterval(fetchCooldown, refreshInterval);
    return () => clearInterval(interval);
  }, [fetchCooldown, refreshInterval]);

  // 1-second countdown timer
  useEffect(() => {
    if (lastClaimTimeMicro === null) return;

    const tick = () => {
      setTimeUntilNextClaim(getTimeUntilNextClaim(lastClaimTimeMicro));
    };
    tick();
    const interval = setInterval(tick, 1000);
    return () => clearInterval(interval);
  }, [lastClaimTimeMicro]);

  return {
    canClaim: !isLoading && timeUntilNextClaim <= 0,
    timeUntilNextClaim,
    formattedCountdown: formatCountdown(timeUntilNextClaim),
    isLoading,
  };
}
