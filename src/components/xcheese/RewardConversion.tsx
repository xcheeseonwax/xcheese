import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useWallet } from '@/contexts/WalletContext';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { toast } from '@/hooks/use-toast';
import { buildRewardSwapAction, canSwapRewards, fetchRewardQuote, fetchRewardWaxBalance, MIN_SWAP_WAX } from '@/lib/rewardSwap';

export const RewardConversion = () => {
  const { account, session } = useWallet();
  const client = useQueryClient();
  const [isSwapping, setIsSwapping] = useState(false);
  const balance = useQuery({ queryKey: ['reward-wax'], queryFn: fetchRewardWaxBalance, refetchInterval: 30000, retry: false });
  const amount = balance.data ? Number(balance.data.split(' ')[0]) : 0;
  const quote = useQuery({ queryKey: ['reward-quote', balance.data], queryFn: () => fetchRewardQuote(balance.data!), enabled: !!balance.data && amount >= MIN_SWAP_WAX && !balance.isError, refetchInterval: 30000, retry: false });
  const allowed = canSwapRewards(balance.data, account) && !balance.isError;

  const swap = async () => {
    if (!session || !account || !allowed || isSwapping) return;
    setIsSwapping(true);
    try {
      const freshBalance = await fetchRewardWaxBalance();
      if (!canSwapRewards(freshBalance, account)) throw new Error('Balance is now below 50 WAX');
      const freshQuote = await fetchRewardQuote(freshBalance);
      const action = buildRewardSwapAction(freshBalance, freshQuote.minimum, account, session.permission.toString());
      await session.transact({ actions: [action] });
      toast({ title: 'Conversion complete', description: 'WAX converted to CHEESE backing.' });
      await client.invalidateQueries({ queryKey: ['reward-wax'] });
    } catch (error) {
      toast({ title: 'Conversion not completed', description: error instanceof Error ? error.message : 'Transaction rejected', variant: 'destructive' });
    } finally { setIsSwapping(false); }
  };

  return <section aria-label="Reward conversion" className="w-full bg-card/60 backdrop-blur border border-primary/10 rounded-xl p-5 space-y-3">
    <h3 className="text-xs font-semibold tracking-widest text-muted-foreground uppercase">WAX awaiting conversion</h3>
    <div className="flex items-baseline justify-between gap-2 font-mono">
      <span className="text-lg text-primary">{balance.isPending ? 'Loading…' : balance.isError ? 'Unavailable' : balance.data}</span>
      <span className="text-xs text-muted-foreground">50 WAX minimum</span>
    </div>
    <Progress aria-label="Progress to 50 WAX" value={balance.isError ? 0 : Math.min(100, amount / MIN_SWAP_WAX * 100)} className="h-2" />
    <p className="text-xs text-muted-foreground">{balance.isError ? 'Could not refresh the WAX balance. Swap disabled.' : amount < MIN_SWAP_WAX ? 'Accumulating rewards — swap unlocks at 50 WAX.' : 'Ready for operator conversion.'}</p>
    <p className="text-xs text-muted-foreground">Liquid WAX held by xcheeseliqst; the CPU allocation is excluded. Other liquid WAX deposits are included.</p>
    {amount >= MIN_SWAP_WAX && !balance.isError && <p className="text-xs text-muted-foreground">{quote.isPending ? 'Fetching Alcor quote…' : quote.isError ? 'Alcor quote unavailable. Swap disabled.' : `Estimated: ${quote.data?.output} · Minimum: ${quote.data?.minimum} (1% tolerance)`}</p>}
    <Button className="w-full font-mono" onClick={swap} disabled={!allowed || !quote.data || quote.isError || isSwapping}>{isSwapping ? 'SWAPPING…' : 'SWAP WAX TO CHEESE'}</Button>
    <p className="text-[10px] text-muted-foreground">Only the xcheeseliqst operator can approve this swap in Anchor. A fresh balance and price floor are checked before approval.</p>
    {balance.isError && <Button variant="outline" size="sm" onClick={() => balance.refetch()}>Retry WAX balance</Button>}
  </section>;
};