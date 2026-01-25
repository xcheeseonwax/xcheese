import { useState } from 'react';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { XCheeseStats } from '@/components/xcheese/XCheeseStats';
import { XCheeseStaking } from '@/components/xcheese/XCheeseStaking';
import { EmergencyStatus } from '@/components/xcheese/EmergencyStatus';
import { Sparkles, ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';

const XCheese = () => {
  // Mock wallet state - replace with actual wallet integration
  const [account] = useState<string | null>(null);
  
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

  const handleClaimYield = async () => {
    setIsClaimingYield(true);
    console.log('Claim yield');
    setTimeout(() => setIsClaimingYield(false), 2000);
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
          {/* Back link */}
          <Link 
            to="/" 
            className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors mb-8"
          >
            <ArrowLeft className="w-4 h-4" />
            <span className="text-sm">Back to Home</span>
          </Link>
          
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
              Stake CHEESE, receive xCHEESE. Your tokens automatically earn yield from 
              three sources with zero effort.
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
          
          {/* Staking Interface */}
          <div className="max-w-2xl mx-auto">
            <XCheeseStaking
              account={account}
              onStake={handleStake}
              onRequestUnstake={handleRequestUnstake}
              onInstantUnstake={handleInstantUnstake}
              onClaimUnstake={handleClaimUnstake}
              onClaimYield={handleClaimYield}
              isStaking={isStaking}
              isUnstaking={isUnstaking}
              isInstantUnstaking={isInstantUnstaking}
              isClaimingYield={isClaimingYield}
              isClaimingUnstakeId={isClaimingUnstakeId}
            />
          </div>
          
          {/* Info Cards */}
          <div className="max-w-4xl mx-auto mt-16">
            <div className="grid md:grid-cols-2 gap-6">
              <div className="bg-gradient-card p-6 rounded-2xl border border-border/50">
                <h3 className="font-display text-lg font-semibold mb-3">Yield Sources</h3>
                <ul className="space-y-3 text-sm text-muted-foreground">
                  <li className="flex items-start gap-3">
                    <span className="text-primary font-mono">01</span>
                    <span>CHEESE from cheesefaucet (daily faucet rewards)</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <span className="text-primary font-mono">02</span>
                    <span>WAX from vote rewards (staked WAX voting for a proxy)</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <span className="text-primary font-mono">03</span>
                    <span>WAX → CHEESE conversion via Alcor V2 AMM</span>
                  </li>
                </ul>
              </div>
              
              <div className="bg-gradient-card p-6 rounded-2xl border border-border/50">
                <h3 className="font-display text-lg font-semibold mb-3">Key Features</h3>
                <ul className="space-y-3 text-sm text-muted-foreground">
                  <li className="flex items-start gap-3">
                    <span className="w-2 h-2 mt-1.5 rounded-full bg-primary shrink-0" />
                    <span>70/30 split: 70% earns faucet yield, 30% stays liquid</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <span className="w-2 h-2 mt-1.5 rounded-full bg-primary shrink-0" />
                    <span>Public claimyield action - anyone can trigger for all holders</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <span className="w-2 h-2 mt-1.5 rounded-full bg-primary shrink-0" />
                    <span>72-hour unstake cooldown with emergency processing</span>
                  </li>
                </ul>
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
