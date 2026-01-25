import { useState } from 'react';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { XCheeseStats } from '@/components/xcheese/XCheeseStats';
import { XCheeseStaking } from '@/components/xcheese/XCheeseStaking';
import { EmergencyStatus } from '@/components/xcheese/EmergencyStatus';
import { CheeseHole } from '@/components/CheeseHole';
import { Sparkles, Shield, Zap, TrendingUp } from 'lucide-react';

const XCheese = () => {
  // Mock wallet state - replace with actual wallet integration
  const [account] = useState<string | null>(null);
  
  // Transaction states
  const [isStaking, setIsStaking] = useState(false);
  const [isUnstaking, setIsUnstaking] = useState(false);
  const [isClaimingYield, setIsClaimingYield] = useState(false);
  const [isClaimingUnstakeId, setIsClaimingUnstakeId] = useState<number | null>(null);
  const [isProcessingEmergency, setIsProcessingEmergency] = useState(false);

  // Placeholder handlers - replace with actual wallet transactions
  const handleStake = async (amount: number) => {
    setIsStaking(true);
    console.log('Stake:', amount, 'CHEESE');
    // TODO: Implement with WharfKit or similar
    setTimeout(() => setIsStaking(false), 2000);
  };

  const handleRequestUnstake = async (amount: number) => {
    setIsUnstaking(true);
    console.log('Request unstake:', amount, 'xCHEESE');
    // TODO: Implement with WharfKit or similar
    setTimeout(() => setIsUnstaking(false), 2000);
  };

  const handleClaimUnstake = async (unstakeId: number) => {
    setIsClaimingUnstakeId(unstakeId);
    console.log('Claim unstake:', unstakeId);
    // TODO: Implement with WharfKit or similar
    setTimeout(() => setIsClaimingUnstakeId(null), 2000);
  };

  const handleClaimYield = async () => {
    setIsClaimingYield(true);
    console.log('Claim yield');
    // TODO: Implement with WharfKit or similar
    setTimeout(() => setIsClaimingYield(false), 2000);
  };

  const handleProcessEmergency = async () => {
    setIsProcessingEmergency(true);
    console.log('Process emergency');
    // TODO: Implement with WharfKit or similar
    setTimeout(() => setIsProcessingEmergency(false), 2000);
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      {/* Hero Section */}
      <section className="relative pt-32 pb-16 bg-gradient-hero overflow-hidden">
        {/* Decorative cheese holes */}
        <div className="absolute inset-0 pointer-events-none">
          <CheeseHole size="xl" className="absolute top-20 left-[5%] animate-float" delay={0} />
          <CheeseHole size="lg" className="absolute top-40 right-[10%] animate-float" delay={0.5} />
          <CheeseHole size="md" className="absolute bottom-20 left-[15%] animate-float" delay={1} />
        </div>
        
        {/* Glowing orb */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-primary/15 rounded-full blur-3xl" />
        
        <div className="container mx-auto px-6 relative z-10">
          <div className="max-w-3xl mx-auto text-center">
            {/* Badge */}
            <div className="inline-flex items-center gap-2 bg-secondary px-4 py-2 rounded-full mb-6 animate-slide-up">
              <Sparkles className="w-4 h-4 text-primary" />
              <span className="text-sm font-medium text-foreground">
                Liquid Staking
              </span>
            </div>
            
            {/* Title */}
            <h1 className="font-display text-5xl md:text-7xl font-bold mb-4 animate-slide-up" style={{ animationDelay: "0.1s" }}>
              <span className="text-gradient-cheese">xCHEESE</span>
            </h1>
            
            {/* Subtitle */}
            <p className="text-xl text-muted-foreground mb-8 animate-slide-up" style={{ animationDelay: "0.2s" }}>
              Yield-bearing wrapped CHEESE. Stake once, earn forever.
              <br />
              Triple yield automation - all rewards compound automatically.
            </p>
            
            {/* Feature pills */}
            <div className="flex flex-wrap justify-center gap-3 animate-slide-up" style={{ animationDelay: "0.3s" }}>
              <div className="flex items-center gap-2 bg-card px-4 py-2 rounded-full border border-border">
                <TrendingUp className="h-4 w-4 text-primary" />
                <span className="text-sm">Auto-Compound</span>
              </div>
              <div className="flex items-center gap-2 bg-card px-4 py-2 rounded-full border border-border">
                <Zap className="h-4 w-4 text-primary" />
                <span className="text-sm">Triple Yield Sources</span>
              </div>
              <div className="flex items-center gap-2 bg-card px-4 py-2 rounded-full border border-border">
                <Shield className="h-4 w-4 text-primary" />
                <span className="text-sm">Permissionless</span>
              </div>
            </div>
          </div>
        </div>
        
        {/* Bottom fade */}
        <div className="absolute bottom-0 left-0 right-0 h-24 bg-gradient-to-t from-background to-transparent" />
      </section>
      
      {/* Main Content */}
      <section className="py-12">
        <div className="container mx-auto px-6 space-y-8">
          {/* Emergency Status Banner */}
          <EmergencyStatus 
            onProcessEmergency={handleProcessEmergency}
            isProcessing={isProcessingEmergency}
          />
          
          {/* Stats */}
          <XCheeseStats />
          
          {/* Staking Interface */}
          <div className="max-w-2xl mx-auto">
            <XCheeseStaking
              account={account}
              onStake={handleStake}
              onRequestUnstake={handleRequestUnstake}
              onClaimUnstake={handleClaimUnstake}
              onClaimYield={handleClaimYield}
              isStaking={isStaking}
              isUnstaking={isUnstaking}
              isClaimingYield={isClaimingYield}
              isClaimingUnstakeId={isClaimingUnstakeId}
            />
          </div>
          
          {/* How It Works */}
          <div className="max-w-4xl mx-auto mt-16">
            <h2 className="font-display text-3xl font-bold text-center mb-8">
              How <span className="text-gradient-cheese">xCHEESE</span> Works
            </h2>
            
            <div className="grid md:grid-cols-3 gap-6">
              <div className="bg-card p-6 rounded-xl border border-border">
                <div className="w-12 h-12 bg-primary/20 rounded-full flex items-center justify-center mb-4">
                  <span className="text-2xl font-bold text-primary">1</span>
                </div>
                <h3 className="font-semibold text-lg mb-2">Stake CHEESE</h3>
                <p className="text-sm text-muted-foreground">
                  Deposit CHEESE and receive xCHEESE tokens. 70% goes to the faucet for yield, 30% stays liquid.
                </p>
              </div>
              
              <div className="bg-card p-6 rounded-xl border border-border">
                <div className="w-12 h-12 bg-primary/20 rounded-full flex items-center justify-center mb-4">
                  <span className="text-2xl font-bold text-primary">2</span>
                </div>
                <h3 className="font-semibold text-lg mb-2">Triple Yield</h3>
                <p className="text-sm text-muted-foreground">
                  Faucet rewards + WAX vote rewards + WAX→CHEESE swaps. All claimed publicly and auto-compounded.
                </p>
              </div>
              
              <div className="bg-card p-6 rounded-xl border border-border">
                <div className="w-12 h-12 bg-primary/20 rounded-full flex items-center justify-center mb-4">
                  <span className="text-2xl font-bold text-primary">3</span>
                </div>
                <h3 className="font-semibold text-lg mb-2">Growing Value</h3>
                <p className="text-sm text-muted-foreground">
                  Your xCHEESE stays the same, but represents more CHEESE over time as yield compounds.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
      
      <Footer />
    </div>
  );
};

export default XCheese;
