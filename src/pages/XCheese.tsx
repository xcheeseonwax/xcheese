import { useState } from 'react';
import { XCheeseStats } from '@/components/xcheese/XCheeseStats';
import { XCheeseStaking } from '@/components/xcheese/XCheeseStaking';
import { ClaimRewards } from '@/components/xcheese/ClaimRewards';
import { WalletButton } from '@/components/WalletButton';
import { useWallet } from '@/contexts/WalletContext';

const XCheese = () => {
  const { account } = useWallet();
  
  const [isStaking, setIsStaking] = useState(false);
  const [isUnstaking, setIsUnstaking] = useState(false);
  const [isClaimingRewards, setIsClaimingRewards] = useState(false);

  const handleStake = async (amount: number) => {
    setIsStaking(true);
    console.log('Stake:', amount, 'CHEESE');
    setTimeout(() => setIsStaking(false), 2000);
  };

  const handleUnstake = async (amount: number) => {
    setIsUnstaking(true);
    console.log('Unstake:', amount, 'xCHEESE (instant, 0.5% burn fee)');
    setTimeout(() => setIsUnstaking(false), 2000);
  };

  const handleClaimRewards = async () => {
    setIsClaimingRewards(true);
    console.log('Claim WAX vote rewards (claimrewards)');
    setTimeout(() => setIsClaimingRewards(false), 2000);
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-4">
      <div className="flex flex-col items-center gap-8 w-full max-w-md">
        {/* Wallet */}
        <WalletButton />
        
        {/* Title */}
        <h1 className="text-3xl font-bold text-cheese-gradient tracking-wider">
          xCHEESE
        </h1>

        {/* Stats Card */}
        <XCheeseStats />

        {/* Claim Rewards */}
        <ClaimRewards onClaimRewards={handleClaimRewards} isClaiming={isClaimingRewards} />

        {/* Staking Interface */}
        <XCheeseStaking
          account={account}
          onStake={handleStake}
          onUnstake={handleUnstake}
          isStaking={isStaking}
          isUnstaking={isUnstaking}
        />

        {/* Info */}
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
              <span>WAX vote rewards converted to CHEESE backing</span>
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default XCheese;
