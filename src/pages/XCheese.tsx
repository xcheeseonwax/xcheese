import { useState } from 'react';
import { Header } from '@/components/Header';
import { XCheeseStats } from '@/components/xcheese/XCheeseStats';
import { XCheeseStaking } from '@/components/xcheese/XCheeseStaking';
import { ClaimRewards } from '@/components/xcheese/ClaimRewards';
import { ProtocolContributions } from '@/components/xcheese/ProtocolContributions';
import { useWallet } from '@/contexts/WalletContext';
import { useXCheeseBalance } from '@/hooks/useXCheeseBalance';
import { 
  buildMintAction, buildRedeemAction, buildClaimRewardsAction,
  fetchXCheeseConfig, calculateXCheeseForCheese, calculateCheeseForXCheese,
  sanitizeAmount, XCHEESE_CONFIG,
} from '@/lib/xcheese';
import { toast } from '@/hooks/use-toast';

const XCheese = () => {
  const { account, session } = useWallet();
  const { refetch } = useXCheeseBalance(account);
  
  const [isMinting, setIsMinting] = useState(false);
  const [isRedeeming, setIsRedeeming] = useState(false);
  const [isClaimingRewards, setIsClaimingRewards] = useState(false);

  const handleMint = async (amount: number): Promise<boolean> => {
    if (!session || !account) return false;
    
    const safe = sanitizeAmount(amount);
    if (safe === 0) {
      toast({ title: 'Invalid amount', description: 'Please enter a valid positive amount.', variant: 'destructive' });
      return false;
    }

    const freshConfig = await fetchXCheeseConfig();
    if (!freshConfig) {
      toast({ title: 'Error', description: 'Could not fetch current conversion rate. Try again.', variant: 'destructive' });
      return false;
    }
    
    const expectedOutput = calculateXCheeseForCheese(safe, freshConfig);
    const confirmed = window.confirm(
      `Deposit ${safe.toFixed(4)} CHEESE to receive ~${expectedOutput.toFixed(4)} xCHEESE.\n\n` +
      `Fee: ${XCHEESE_CONFIG.mintTotalFeePercent}% total — ` +
      `${XCHEESE_CONFIG.mintBackingFeePercent}% boosts backing for all holders, ` +
      `${XCHEESE_CONFIG.mintNullFeePercent}% nulled (deflationary on CHEESE).\n\n` +
      `Proceed?`
    );
    if (!confirmed) return false;

    setIsMinting(true);
    try {
      const action = buildMintAction(account, safe);
      await session.transact({ actions: [action] });
      toast({ title: 'Minted successfully', description: `${safe.toFixed(4)} CHEESE → ~${expectedOutput.toFixed(4)} xCHEESE` });
      await refetch();
      return true;
    } catch (error) {
      console.error('Mint failed:', error);
      toast({ title: 'Mint failed', description: error instanceof Error ? error.message : 'Transaction rejected', variant: 'destructive' });
      return false;
    } finally {
      setIsMinting(false);
    }
  };

  const handleRedeem = async (amount: number): Promise<boolean> => {
    if (!session || !account) return false;
    
    const safe = sanitizeAmount(amount);
    if (safe === 0) {
      toast({ title: 'Invalid amount', description: 'Please enter a valid positive amount.', variant: 'destructive' });
      return false;
    }

    const freshConfig = await fetchXCheeseConfig();
    if (!freshConfig) {
      toast({ title: 'Error', description: 'Could not fetch current conversion rate. Try again.', variant: 'destructive' });
      return false;
    }
    
    const expectedOutput = calculateCheeseForXCheese(safe, freshConfig);
    const confirmed = window.confirm(
      `Redeem ${safe.toFixed(4)} xCHEESE to receive ~${expectedOutput.toFixed(4)} CHEESE.\n\n` +
      `No fee, no cooldown — instant redemption at the current rate.\n\n` +
      `Proceed?`
    );
    if (!confirmed) return false;

    setIsRedeeming(true);
    try {
      const action = buildRedeemAction(account, safe);
      await session.transact({ actions: [action] });
      toast({ title: 'Redeemed successfully', description: `${safe.toFixed(4)} xCHEESE → ~${expectedOutput.toFixed(4)} CHEESE` });
      await refetch();
      return true;
    } catch (error) {
      console.error('Redeem failed:', error);
      toast({ title: 'Redeem failed', description: error instanceof Error ? error.message : 'Transaction rejected', variant: 'destructive' });
      return false;
    } finally {
      setIsRedeeming(false);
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
    <div className="flex min-h-screen flex-col bg-background">
      <Header />
      <div className="flex flex-1 flex-col items-center p-4 pt-20 gap-8">
        <div className="flex flex-col items-center gap-8 w-full max-w-md">

          <h1 className="text-3xl font-bold text-cheese-gradient tracking-wider">
            xCHEESE
          </h1>

          <XCheeseStats />

          <ClaimRewards onClaimRewards={handleClaimRewards} isClaiming={isClaimingRewards} />

          <XCheeseStaking
            account={account}
            onMint={handleMint}
            onRedeem={handleRedeem}
            isMinting={isMinting}
            isRedeeming={isRedeeming}
          />

          <div className="w-full bg-card/60 backdrop-blur border border-primary/10 rounded-xl p-5 space-y-3">
            <h3 className="text-xs font-semibold tracking-widest text-muted-foreground uppercase text-center">
              Key Features
            </h3>
            <ul className="space-y-2 text-xs text-muted-foreground">
              <li className="flex items-start gap-2">
                <span className="w-1.5 h-1.5 mt-1 rounded-full bg-primary shrink-0" />
                <span>1% entry fee to backing — boosts rate for holders</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="w-1.5 h-1.5 mt-1 rounded-full bg-primary shrink-0" />
                <span>0.5% null fee on redemption — deflationary</span>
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

        <div className="w-full max-w-3xl">
          <ProtocolContributions />
        </div>
      </div>
    </div>
  );
};

export default XCheese;
