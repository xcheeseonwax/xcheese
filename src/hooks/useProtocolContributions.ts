import { useCallback, useEffect, useState } from 'react';
import {
  CHEESE_DAPP_CONTRIBUTORS,
  CONTRIBUTION_SNAPSHOT_AT,
  fetchIncrementalContribution,
} from '@/lib/cheeseDappContributors';

export interface ContributionTotal {
  account: string;
  displayName: string;
  baseline: number;
  increment: number;   // 0 if not yet fetched or no new activity
  total: number;       // baseline + increment
  isFresh: boolean;    // true once incremental fetch succeeded
}

export interface ProtocolContributionsState {
  totals: ContributionTotal[];
  snapshotAt: string;
  isRefreshing: boolean;
  refetch: () => Promise<void>;
}

const REFRESH_INTERVAL_MS = 5 * 60_000;

function seed(): ContributionTotal[] {
  return CHEESE_DAPP_CONTRIBUTORS.map((c) => ({
    account: c.accounts[0],
    displayName: c.displayName,
    baseline: c.baseline,
    increment: 0,
    total: c.baseline,
    isFresh: false,
  }));
}

export function useProtocolContributions(): ProtocolContributionsState {
  const [totals, setTotals] = useState<ContributionTotal[]>(seed);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const fetchAll = useCallback(async () => {
    setIsRefreshing(true);
    const results = await Promise.all(
      CHEESE_DAPP_CONTRIBUTORS.map(async (c) => {
        const inc = await fetchIncrementalContribution(c.accounts, CONTRIBUTION_SNAPSHOT_AT);
        return {
          account: c.accounts[0],
          displayName: c.displayName,
          baseline: c.baseline,
          increment: inc ?? 0,
          total: c.baseline + (inc ?? 0),
          isFresh: inc !== null,
        };
      })
    );
    // A failed refresh must never make a tile fall back below a total that
    // was already confirmed on-chain.
    setTotals((previous) =>
      results.map((next) => {
        const before = previous.find((p) => p.account === next.account);
        return !next.isFresh && before?.isFresh ? { ...before, isFresh: false } : next;
      })
    );
    setIsRefreshing(false);
  }, []);

  useEffect(() => {
    fetchAll();
    const interval = setInterval(fetchAll, REFRESH_INTERVAL_MS);
    return () => clearInterval(interval);
  }, [fetchAll]);

  return {
    totals,
    snapshotAt: CONTRIBUTION_SNAPSHOT_AT,
    isRefreshing,
    refetch: fetchAll,
  };
}
