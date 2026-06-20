import { useCallback, useEffect, useState } from 'react';
import {
  CHEESE_DAPP_CONTRIBUTORS,
  fetchContributionTotal,
} from '@/lib/cheeseDappContributors';

export interface ContributionTotal {
  account: string;
  displayName: string;
  total: number | null; // null = fetch failed
}

export interface ProtocolContributionsState {
  totals: ContributionTotal[];
  isLoading: boolean;
  refetch: () => Promise<void>;
}

export function useProtocolContributions(): ProtocolContributionsState {
  const [totals, setTotals] = useState<ContributionTotal[]>(
    CHEESE_DAPP_CONTRIBUTORS.map((c) => ({
      account: c.account,
      displayName: c.displayName,
      total: null,
    }))
  );
  const [isLoading, setIsLoading] = useState(true);

  const fetchAll = useCallback(async () => {
    setIsLoading(true);
    const results = await Promise.all(
      CHEESE_DAPP_CONTRIBUTORS.map(async (c) => ({
        account: c.account,
        displayName: c.displayName,
        total: await fetchContributionTotal(c.account),
      }))
    );
    setTotals(results);
    setIsLoading(false);
  }, []);

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  return { totals, isLoading, refetch: fetchAll };
}
