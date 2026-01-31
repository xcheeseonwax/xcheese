import { useState } from 'react';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { XCheeseStats } from '@/components/xcheese/XCheeseStats';
import { XCheeseStaking } from '@/components/xcheese/XCheeseStaking';
import { EmergencyStatus } from '@/components/xcheese/EmergencyStatus';
import { useWallet } from '@/contexts/WalletContext';
import { useVoteRewardStatus } from '@/hooks/useVoteRewardStatus';
import { formatCountdown } from '@/lib/xcheese';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Sparkles, TrendingUp, Clock } from 'lucide-react';

const XCheese = () => {
  // Wallet integration
  const { account } = useWallet();
  
  // Vote reward status for "Increase Backing" button
  const voteRewardStatus = useVoteRewardStatus();
  
  // Transaction states
  const [isStaking, setIsStaking] = useState(false);
  const [isUnstaking, setIsUnstaking] = useState(false);
  const [isInstantUnstaking, setIsInstantUnstaking] = useState(false);
  const [isClaimingYield, setIsClaimingYield] = useState(false);
  const [isClaimingUnstakeId, setIsClaimingUnstakeId] = useState<number | null>(null);
  const [isProcessingEmergency, setIsProcessingEmergency] = useState(false);

  // Placeholder handlers - replace with actual wallet transactions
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
    console.log('Instant unstake:', amount, 'xCHEESE (25% penalty)');
    setTimeout(() => setIsInstantUnstaking(false), 2000);
  };

  const handleClaimUnstake = async (unstakeId: number) => {
    setIsClaimingUnstakeId(unstakeId);
    console.log('Claim unstake:', unstakeId);
    setTimeout(() => setIsClaimingUnstakeId(null), 2000);
  };

  const handleIncreaseBacking = async () => {
    setIsClaimingYield(true);
    console.log('Increase backing - WAX vote rewards → buy CHEESE → add to backing');
    setTimeout(() => {
      setIsClaimingYield(false);
      voteRewardStatus.refetch();
    }, 2000);
  };

  const handleProcessEmergency = async () => {
    setIsProcessingEmergency(true);
    console.log('Process emergency');
    setTimeout(() => setIsProcessingEmergency(false), 2000);
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      {/* Hero Section */}
      <section className="relative pt-24 pb-8 overflow-hidden">
        {/* Background effects */}
        <div className="absolute inset-0 bg-gradient-hero" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-gradient-glow opacity-50" />
        
        {/* Grid pattern */}
        <div 
          className="absolute inset-0 opacity-[0.02]"
          style={{
            backgroundImage: `linear-gradient(hsl(var(--primary)) 1px, transparent 1px), linear-gradient(90deg, hsl(var(--primary)) 1px, transparent 1px)`,
            backgroundSize: '50px 50px'
          }}
        />
        
        <div className="container mx-auto px-6 relative z-10">
          <div className="max-w-2xl">
            {/* Badge */}
            <div className="inline-flex items-center gap-2 bg-primary/10 border border-primary/20 px-3 py-1.5 rounded-full mb-4 animate-slide-up">
              <Sparkles className="w-3 h-3 text-primary" />
              <span className="text-xs font-medium text-primary">
                Liquid Staking
              </span>
            </div>
            
            {/* Title */}
            <h1 className="font-display text-4xl md:text-5xl font-bold mb-3 animate-slide-up" style={{ animationDelay: "0.1s" }}>
              <span className="text-gradient-cheese">xCHEESE</span> Vault
            </h1>
            
            {/* Subtitle */}
            <p className="text-muted-foreground animate-slide-up" style={{ animationDelay: "0.2s" }}>
              Stake CHEESE, receive xCHEESE. Your tokens automatically earn yield with zero effort.
            </p>
          </div>
        </div>
      </section>
      
      {/* Main Content */}
      <section className="py-8 relative">
        <div className="container mx-auto px-6 space-y-6">
          {/* Emergency Status Banner */}
          <EmergencyStatus 
            onProcessEmergency={handleProcessEmergency}
            isProcessing={isProcessingEmergency}
          />
          
          {/* Stats */}
          <XCheeseStats />
          
          {/* Increase Backing Button */}
          <Card className="max-w-2xl mx-auto bg-gradient-card border-primary/20 hover:border-primary/40 transition-all overflow-hidden relative">
            <div className="absolute inset-0 bg-gradient-glow opacity-30" />
            <CardContent className="pt-6 relative">
              <div className="flex flex-col md:flex-row items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  <div className="p-3 rounded-xl bg-primary/20 border border-primary/30 shadow-glow-sm">
                    <TrendingUp className="h-6 w-6 text-primary" />
                  </div>
                  <div>
                    <h3 className="font-display font-semibold text-lg">
                      Increase Backing for Everyone
                    </h3>
                    <p className="text-sm text-muted-foreground">
                      {voteRewardStatus.isLoading 
                        ? "Loading vote reward status..."
                        : voteRewardStatus.canClaim 
                          ? "Claims WAX vote rewards → Buys CHEESE on Alcor → Adds to backing"
                          : `Vote rewards claimable in ${formatCountdown(voteRewardStatus.secondsUntilClaimable)}`
                      }
                    </p>
                  </div>
                </div>
                
                <Button
                  variant="hero"
                  size="lg"
                  onClick={handleIncreaseBacking}
                  disabled={isClaimingYield || !voteRewardStatus.canClaim || voteRewardStatus.isLoading}
                  className="min-w-[180px]"
                >
                  {isClaimingYield ? (
                    'Processing...'
                  ) : voteRewardStatus.canClaim ? (
                    <>
                      <TrendingUp className="h-5 w-5 mr-2" />
                      Increase Backing
                    </>
                  ) : (
                    <>
                      <Clock className="h-5 w-5 mr-2" />
                      {formatCountdown(voteRewardStatus.secondsUntilClaimable)}
                    </>
                  )}
                </Button>
              </div>
            </CardContent>
          </Card>
          
          {/* Staking Interface */}
          <div className="max-w-2xl mx-auto">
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
          </div>
          
          {/* Info Card */}
          <div className="max-w-2xl mx-auto mt-16">
            <div className="bg-gradient-card p-6 rounded-2xl border border-border/50">
              <h3 className="font-display text-lg font-semibold mb-3">Key Features</h3>
              <ul className="space-y-3 text-sm text-muted-foreground">
                <li className="flex items-start gap-3">
                  <span className="w-2 h-2 mt-1.5 rounded-full bg-primary shrink-0" />
                  <span>70/30 split: 70% staked to cheesecheese, 30% stays liquid</span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="w-2 h-2 mt-1.5 rounded-full bg-primary shrink-0" />
                  <span>Public increase backing action - anyone can trigger after 24h cooldown</span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="w-2 h-2 mt-1.5 rounded-full bg-primary shrink-0" />
                  <span>72-hour unstake cooldown with emergency processing</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>
      
      <Footer />
    </div>
  );
};

export default XCheese;
