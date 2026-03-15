import { useState } from 'react';
import { XCheeseStats } from '@/components/xcheese/XCheeseStats';
import { XCheeseStaking } from '@/components/xcheese/XCheeseStaking';
import { ClaimRewards } from '@/components/xcheese/ClaimRewards';
import { WalletButton } from '@/components/WalletButton';
import { useWallet } from '@/contexts/WalletContext';
import { useXCheeseBalance } from '@/hooks/useXCheeseBalance';
import { buildStakeAction, buildUnstakeAction, buildClaimRewardsAction } from '@/lib/xcheese';
import { toast } from '@/hooks/use-toast';

const XCheese = () => {
  const { account, session } = useWallet();
  const { refetch } = useXCheeseBalance(account);
  
  const [isStaking, setIsStaking] = useState(false);
  const [isUnstaking, setIsUnstaking] = useState(false);
  const [isClaimingRewards, setIsClaimingRewards] = useState(false);

  const handleStake = async (amount: number) => {
    if (!session || !account) return;
    setIsStaking(true);
    try {
      const action = buildStakeAction(account, amount);
      await session.transact({ actions: [action] });
      toast({ title: 'Staked successfully', description: `${amount.toFixed(4)} CHEESE → xCHEESE` });
      await refetch();
    } catch (error) {
      console.error('Stake failed:', error);
      toast({ title: 'Stake failed', description: error instanceof Error ? error.message : 'Transaction rejected', variant: 'destructive' });
    } finally {
      setIsStaking(false);
    }
  };

  const handleUnstake = async (amount: number) => {
    if (!session || !account) return;
    setIsUnstaking(true);
    try {
      const action = buildUnstakeAction(account, amount);
      await session.transact({ actions: [action] });
      toast({ title: 'Unstaked successfully', description: `${amount.toFixed(4)} xCHEESE redeemed (0.5% burn fee)` });
      await refetch();
    } catch (error) {
      console.error('Unstake failed:', error);
      toast({ title: 'Unstake failed', description: error instanceof Error ? error.message : 'Transaction rejected', variant: 'destructive' });
    } finally {
      setIsUnstaking(false);
    }
  };

  const handleClaimRewards = async () => {
    if (!session || !account) return;
    setIsClaimingRewards(true);
    try {
      const action = buildClaimRewardsAction(account);
      await session.transact({ actions: [action] });
      toast({ title: 'Rewards claimed', description: 'WAX vote rewards claimed and converting to CHEESE backing' });
      await refetch();
    } catch (error) {
      console.error('Claim rewards failed:', error);
      toast({ title: 'Claim failed', description: error instanceof Error ? error.message : 'Transaction rejected', variant: 'destructive' });
    } finally {
      setIsClaimingRewards(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-4">
      <div className="flex flex-col items-center gap-8 w-full max-w-md">
        <WalletButton />
        
        <h1 className="text-3xl font-bold text-cheese-gradient tracking-wider">
          xCHEESE
        </h1>

        <XCheeseStats />

        <ClaimRewards onClaimRewards={handleClaimRewards} isClaiming={isClaimingRewards} />

        <XCheeseStaking
          account={account}
          onStake={handleStake}
          onUnstake={handleUnstake}
          isStaking={isStaking}
          isUnstaking={isUnstaking}
        />

        <div className="w-full bg-card/60 backdrop-blur border border-primary/10 rounded-xl p-5 space-y-3">
          <h3 className="text-xs font-semibold tracking-widest text-muted-foreground uppercase text-center">
            Key Features
          </h3>
          <ul className="space-y-2 text-xs text-muted-foreground">
            <li className="flex items-start gap-2">
              <span className="w-1.5 h-1.5 mt-1 rounded-full bg-primary shrink-0" />
              <span>1.5% entry fee (1% backing + 0.5% burned) — boosts rate for holders</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="w-1.5 h-1.5 mt-1 rounded-full bg-primary shrink-0" />
              <span>0.5% burn fee on redemption — deflationary</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="w-1.5 h-1.5 mt-1 rounded-full bg-primary shrink-0" />
              <span>Instant redemption — no lockups or cooldowns</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="w-1.5 h-1.5 mt-1 rounded-full bg-primary shrink-0" />
              <span>WAX vote rewards converted to CHEESE backing via Alcor</span>
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default XCheese;
