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

function seed(): ContributionTotal[] {
  return CHEESE_DAPP_CONTRIBUTORS.map((c) => ({
    account: c.account,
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
        const inc = await fetchIncrementalContribution(c.account, CONTRIBUTION_SNAPSHOT_AT);
        return {
          account: c.account,
          displayName: c.displayName,
          baseline: c.baseline,
          increment: inc ?? 0,
          total: c.baseline + (inc ?? 0),
          isFresh: inc !== null,
        };
      })
    );
    setTotals(results);
    setIsRefreshing(false);
  }, []);

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  return {
    totals,
    snapshotAt: CONTRIBUTION_SNAPSHOT_AT,
    isRefreshing,
    refetch: fetchAll,
  };
}
