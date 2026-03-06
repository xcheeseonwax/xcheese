import { useState } from 'react';
import { XCheeseStats } from '@/components/xcheese/XCheeseStats';
import { XCheeseStaking } from '@/components/xcheese/XCheeseStaking';
import { EmergencyStatus } from '@/components/xcheese/EmergencyStatus';
import { ClaimDrip } from '@/components/xcheese/ClaimDrip';
import { WalletButton } from '@/components/WalletButton';
import { useWallet } from '@/contexts/WalletContext';

const XCheese = () => {
  const { account } = useWallet();
  
  const [isStaking, setIsStaking] = useState(false);
  const [isUnstaking, setIsUnstaking] = useState(false);
  const [isInstantUnstaking, setIsInstantUnstaking] = useState(false);
  const [isClaimingUnstakeId, setIsClaimingUnstakeId] = useState<number | null>(null);
  const [isProcessingEmergency, setIsProcessingEmergency] = useState(false);
  const [isClaimingDrip, setIsClaimingDrip] = useState(false);
  const handleStake = async (amount: number) => {
    setIsStaking(true);
    console.log('Stake:', amount, 'CHEESE');
    setTimeout(() => setIsStaking(false), 2000);
  };

  const handleRequestUnstake = async (amount: number) => {
    setIsUnstaking(true);
    console.log('Request unstake:', amount, 'xCHEESE');
    setTimeout(() => setIsUnstaking(false), 2000);
  };

  const handleInstantUnstake = async (amount: number) => {
    setIsInstantUnstaking(true);
    console.log('Instant unstake:', amount, 'xCHEESE (5% penalty)');
    setTimeout(() => setIsInstantUnstaking(false), 2000);
  };

  const handleClaimUnstake = async (unstakeId: number) => {
    setIsClaimingUnstakeId(unstakeId);
    console.log('Claim unstake:', unstakeId);
    setTimeout(() => setIsClaimingUnstakeId(null), 2000);
  };

  const handleProcessEmergency = async () => {
    setIsProcessingEmergency(true);
    console.log('Process emergency');
    setTimeout(() => setIsProcessingEmergency(false), 2000);
  };

  const handleClaimDrip = async () => {
    setIsClaimingDrip(true);
    console.log('Claim drip (claimescrow)');
    setTimeout(() => setIsClaimingDrip(false), 2000);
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

        {/* Emergency Status */}
        <EmergencyStatus 
          onProcessEmergency={handleProcessEmergency}
          isProcessing={isProcessingEmergency}
        />

        {/* Stats Card */}
        <XCheeseStats />

        {/* Claim Drip */}
        <ClaimDrip onClaimDrip={handleClaimDrip} isClaiming={isClaimingDrip} />

        {/* Staking Interface */}
        <XCheeseStaking
          account={account}
          onStake={handleStake}
          onRequestUnstake={handleRequestUnstake}
          onInstantUnstake={handleInstantUnstake}
          onClaimUnstake={handleClaimUnstake}
          isStaking={isStaking}
          isUnstaking={isUnstaking}
          isInstantUnstaking={isInstantUnstaking}
          isClaimingUnstakeId={isClaimingUnstakeId}
        />

        {/* Info */}
        <div className="w-full bg-card/60 backdrop-blur border border-primary/10 rounded-xl p-5 space-y-3">
          <h3 className="text-xs font-semibold tracking-widest text-muted-foreground uppercase text-center">
            Key Features
          </h3>
          <ul className="space-y-2 text-xs text-muted-foreground">
            <li className="flex items-start gap-2">
              <span className="w-1.5 h-1.5 mt-1 rounded-full bg-primary shrink-0" />
              <span>70/30 split: 70% staked to cheesecheese, 30% stays liquid</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="w-1.5 h-1.5 mt-1 rounded-full bg-primary shrink-0" />
              <span>1.5% entry fee (1% backing + 0.5% nulled) — no exit fee</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="w-1.5 h-1.5 mt-1 rounded-full bg-primary shrink-0" />
              <span>72-hour unstake cooldown with emergency processing</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="w-1.5 h-1.5 mt-1 rounded-full bg-primary shrink-0" />
              <span>5% instant unstake penalty (4% backing + 1% nulled)</span>
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default XCheese;
