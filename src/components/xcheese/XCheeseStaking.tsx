import { useState } from 'react';
import { useXCheeseStats } from '@/hooks/useXCheeseStats';
import { useXCheeseBalance } from '@/hooks/useXCheeseBalance';
import { 
  calculateXCheeseForCheese, 
  calculateCheeseForXCheese,
  calculateInstantUnstakeReceive,
  canInstantUnstake,
  formatCountdown,
  XCHEESE_CONFIG,
} from '@/lib/xcheese';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { PendingUnstakes } from './PendingUnstakes';
import { 
  ArrowDown, 
  Sparkles, 
  Clock, 
  AlertTriangle,
  Zap,
  TrendingUp,
  Wallet,
  Bolt,
  Check
} from 'lucide-react';

interface XCheeseStakingProps {
  account: string | null;
  onStake?: (amount: number) => void;
  onRequestUnstake?: (amount: number) => void;
  onInstantUnstake?: (amount: number) => void;
  onClaimUnstake?: (unstakeId: number) => void;
  onClaimYield?: () => void;
  isStaking?: boolean;
  isUnstaking?: boolean;
  isInstantUnstaking?: boolean;
  isClaimingYield?: boolean;
  isClaimingUnstakeId?: number | null;
}

export function XCheeseStaking({
  account,
  onStake,
  onRequestUnstake,
  onInstantUnstake,
  onClaimUnstake,
  onClaimYield,
  isStaking = false,
  isUnstaking = false,
  isInstantUnstaking = false,
  isClaimingYield = false,
  isClaimingUnstakeId = null,
}: XCheeseStakingProps) {
  const stats = useXCheeseStats();
  const balances = useXCheeseBalance(account);
  
  const [stakeAmount, setStakeAmount] = useState('');
  const [unstakeAmount, setUnstakeAmount] = useState('');

  // Calculate previews
  const stakeAmountNum = parseFloat(stakeAmount) || 0;
  const unstakeAmountNum = parseFloat(unstakeAmount) || 0;
  
  const xcheesePreview = calculateXCheeseForCheese(stakeAmountNum, stats.config);
  const cheesePreview = calculateCheeseForXCheese(unstakeAmountNum, stats.config);
  
  // Instant unstake calculations
  const instantUnstakeResult = calculateInstantUnstakeReceive(unstakeAmountNum, stats.config);
  const canDoInstantUnstake = canInstantUnstake(unstakeAmountNum, stats.config) && unstakeAmountNum > 0;

  const handleStake = () => {
    if (stakeAmountNum > 0 && onStake) {
      onStake(stakeAmountNum);
      setStakeAmount('');
    }
  };

  const handleRequestUnstake = () => {
    if (unstakeAmountNum > 0 && onRequestUnstake) {
      onRequestUnstake(unstakeAmountNum);
      setUnstakeAmount('');
    }
  };

  const handleInstantUnstake = () => {
    if (unstakeAmountNum > 0 && onInstantUnstake && canDoInstantUnstake) {
      onInstantUnstake(unstakeAmountNum);
      setUnstakeAmount('');
    }
  };

  const handleMaxStake = () => {
    setStakeAmount(balances.cheeseBalance.toString());
  };

  const handleMaxUnstake = () => {
    setUnstakeAmount(balances.xcheeseBalance.toString());
  };

  return (
    <div className="space-y-6">
      {/* Claim Yield Button - Prominent */}
      <Card className="bg-gradient-card border-primary/20 hover:border-primary/40 transition-all overflow-hidden relative">
        <div className="absolute inset-0 bg-gradient-glow opacity-30" />
        <CardContent className="pt-6 relative">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-xl bg-primary/20 border border-primary/30 shadow-glow-sm">
                <Zap className="h-6 w-6 text-primary" />
              </div>
              <div>
                <h3 className="font-display font-semibold text-lg">
                  Claim Yield for Everyone
                </h3>
                <p className="text-sm text-muted-foreground">
                  Anyone can trigger • Rewards auto-compound for all holders
                </p>
              </div>
            </div>
            
            <div className="flex items-center gap-4">
              {!stats.canClaimYield && (
                <div className="text-right">
                  <div className="text-xs text-muted-foreground">Next claim</div>
                  <div className="font-mono font-bold text-primary">
                    {formatCountdown(stats.nextClaimCountdown)}
                  </div>
                </div>
              )}
              
              <Button
                variant="hero"
                size="lg"
                onClick={onClaimYield}
                disabled={isClaimingYield || !stats.canClaimYield}
                className="min-w-[160px]"
              >
                {isClaimingYield ? (
                  'Claiming...'
                ) : stats.canClaimYield ? (
                  <>
                    <Sparkles className="h-5 w-5 mr-2" />
                    Claim Now
                  </>
                ) : (
                  'Claim Soon'
                )}
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Staking Tabs */}
      <Card className="bg-gradient-card border-border/50">
        <Tabs defaultValue="stake" className="w-full">
          <CardHeader className="pb-0">
            <TabsList className="grid w-full grid-cols-3 bg-muted/50">
              <TabsTrigger value="stake" className="data-[state=active]:bg-card">
                Stake
              </TabsTrigger>
              <TabsTrigger value="unstake" className="data-[state=active]:bg-card">
                Unstake
              </TabsTrigger>
              <TabsTrigger value="pending" className="data-[state=active]:bg-card">
                Pending
              </TabsTrigger>
            </TabsList>
          </CardHeader>
          
          <CardContent className="pt-6">
            {/* Stake Tab */}
            <TabsContent value="stake" className="space-y-4 mt-0">
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Stake CHEESE</span>
                  <button 
                    onClick={handleMaxStake}
                    className="text-primary hover:text-primary/80 transition-colors font-mono text-xs"
                  >
                    MAX: {balances.cheeseBalance.toLocaleString(undefined, { maximumFractionDigits: 4 })}
                  </button>
                </div>
                <div className="relative">
                  <Input
                    type="number"
                    placeholder="0.0000"
                    value={stakeAmount}
                    onChange={(e) => setStakeAmount(e.target.value)}
                    className="pr-24 text-lg font-mono bg-muted/50 border-border/50 focus:border-primary/50"
                  />
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground font-medium">
                    CHEESE
                  </span>
                </div>
              </div>
              
              <div className="flex justify-center py-2">
                <div className="p-2 rounded-full bg-muted/50">
                  <ArrowDown className="h-5 w-5 text-muted-foreground" />
                </div>
              </div>
              
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Receive xCHEESE</span>
                  <span className="text-muted-foreground font-mono text-xs">
                    1:{stats.xcheesePerCheese.toFixed(4)}
                  </span>
                </div>
                <div className="p-4 rounded-xl bg-primary/5 border border-primary/20">
                  <div className="flex justify-between items-center">
                    <span className="text-2xl font-bold font-mono text-gradient-cheese">
                      {xcheesePreview.toLocaleString(undefined, { maximumFractionDigits: 4 })}
                    </span>
                    <span className="text-muted-foreground font-medium">xCHEESE</span>
                  </div>
                </div>
              </div>
              
              <div className="p-4 rounded-xl bg-primary/5 border border-primary/10">
                <div className="flex items-start gap-3">
                  <TrendingUp className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                  <div className="text-sm">
                    <span className="text-foreground font-medium">
                      Earn ~{stats.estimatedAPY.toFixed(1)}% APY
                    </span>
                    <p className="text-muted-foreground mt-0.5">
                      70% auto-staked to faucet, 30% liquid. All yield compounds automatically.
                    </p>
                  </div>
                </div>
              </div>
              
              <Button
                variant="hero"
                size="lg"
                className="w-full"
                onClick={handleStake}
                disabled={isStaking || stakeAmountNum <= 0 || stakeAmountNum > balances.cheeseBalance || !account}
              >
                {!account ? (
                  <>
                    <Wallet className="w-5 h-5 mr-2" />
                    Connect Wallet
                  </>
                ) : isStaking ? (
                  'Staking...'
                ) : (
                  'Stake CHEESE'
                )}
              </Button>
            </TabsContent>
            
            {/* Unstake Tab */}
            <TabsContent value="unstake" className="space-y-4 mt-0">
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Unstake xCHEESE</span>
                  <button 
                    onClick={handleMaxUnstake}
                    className="text-primary hover:text-primary/80 transition-colors font-mono text-xs"
                  >
                    MAX: {balances.xcheeseBalance.toLocaleString(undefined, { maximumFractionDigits: 4 })}
                  </button>
                </div>
                <div className="relative">
                  <Input
                    type="number"
                    placeholder="0.0000"
                    value={unstakeAmount}
                    onChange={(e) => setUnstakeAmount(e.target.value)}
                    className="pr-28 text-lg font-mono bg-muted/50 border-border/50 focus:border-primary/50"
                  />
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground font-medium">
                    xCHEESE
                  </span>
                </div>
              </div>
              
              <div className="flex justify-center py-2">
                <div className="p-2 rounded-full bg-muted/50">
                  <ArrowDown className="h-5 w-5 text-muted-foreground" />
                </div>
              </div>
              
              <div className="space-y-3">
                {/* Standard Unstake Preview */}
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Receive CHEESE</span>
                  <span className="text-muted-foreground font-mono text-xs">
                    1:{stats.cheesePerXCheese.toFixed(4)}
                  </span>
                </div>
                <div className="p-4 rounded-xl bg-muted/50 border border-border/50">
                  <div className="flex justify-between items-center">
                    <span className="text-2xl font-bold font-mono">
                      {cheesePreview.toLocaleString(undefined, { maximumFractionDigits: 4 })}
                    </span>
                    <span className="text-muted-foreground font-medium">CHEESE</span>
                  </div>
                </div>
              </div>
              
              {/* Two unstake options */}
              <div className="grid gap-4">
                {/* Option 1: Instant Unstake (with penalty) */}
                <div className={`p-4 rounded-xl border-2 transition-all ${
                  canDoInstantUnstake 
                    ? 'bg-success/5 border-success/30 hover:border-success/50' 
                    : 'bg-muted/30 border-border/30 opacity-60'
                }`}>
                  <div className="flex items-start gap-3 mb-3">
                    <div className={`p-2 rounded-lg ${canDoInstantUnstake ? 'bg-success/20' : 'bg-muted/50'}`}>
                      <Bolt className={`h-5 w-5 ${canDoInstantUnstake ? 'text-success' : 'text-muted-foreground'}`} />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold">Instant Unstake</span>
                        <span className="text-xs px-2 py-0.5 rounded-full bg-destructive/10 text-destructive font-medium">
                          -{XCHEESE_CONFIG.instantUnstakePenaltyPercent}% fee
                        </span>
                      </div>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        Skip the 72h wait. Penalty benefits remaining holders.
                      </p>
                    </div>
                  </div>
                  
                  {unstakeAmountNum > 0 && (
                    <div className="flex items-center justify-between text-sm mb-3 px-2">
                      <span className="text-muted-foreground">You receive:</span>
                      <div className="text-right">
                        <span className="font-mono font-bold text-success">
                          {instantUnstakeResult.receive.toLocaleString(undefined, { maximumFractionDigits: 4 })} CHEESE
                        </span>
                        <span className="text-xs text-muted-foreground ml-2">
                          (−{instantUnstakeResult.penalty.toLocaleString(undefined, { maximumFractionDigits: 2 })})
                        </span>
                      </div>
                    </div>
                  )}
                  
                  <Button
                    variant="default"
                    size="lg"
                    className={`w-full ${canDoInstantUnstake ? 'bg-success hover:bg-success/90 text-success-foreground' : ''}`}
                    onClick={handleInstantUnstake}
                    disabled={isInstantUnstaking || !canDoInstantUnstake || unstakeAmountNum > balances.xcheeseBalance || !account}
                  >
                    {!account ? (
                      <>
                        <Wallet className="w-5 h-5 mr-2" />
                        Connect Wallet
                      </>
                    ) : isInstantUnstaking ? (
                      'Processing...'
                    ) : !canDoInstantUnstake && unstakeAmountNum > 0 ? (
                      'Insufficient Liquidity'
                    ) : (
                      <>
                        <Bolt className="w-5 h-5 mr-2" />
                        Instant Unstake
                      </>
                    )}
                  </Button>
                </div>
                
                {/* Option 2: Standard Unstake (72h wait) */}
                <div className="p-4 rounded-xl bg-muted/30 border border-border/50">
                  <div className="flex items-start gap-3 mb-3">
                    <div className="p-2 rounded-lg bg-muted/50">
                      <Clock className="h-5 w-5 text-muted-foreground" />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold">Standard Unstake</span>
                        <span className="text-xs px-2 py-0.5 rounded-full bg-primary/10 text-primary font-medium">
                          <Check className="w-3 h-3 inline mr-1" />
                          No fee
                        </span>
                      </div>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        72-hour cooldown. Receive full CHEESE value.
                      </p>
                    </div>
                  </div>
                  
                  <Button
                    variant="outline"
                    size="lg"
                    className="w-full border-border/50 hover:border-primary/50 hover:bg-primary/5"
                    onClick={handleRequestUnstake}
                    disabled={isUnstaking || unstakeAmountNum <= 0 || unstakeAmountNum > balances.xcheeseBalance || !account}
                  >
                    {!account ? (
                      <>
                        <Wallet className="w-5 h-5 mr-2" />
                        Connect Wallet
                      </>
                    ) : isUnstaking ? (
                      'Processing...'
                    ) : (
                      <>
                        <Clock className="w-5 h-5 mr-2" />
                        Request Unstake (72h)
                      </>
                    )}
                  </Button>
                </div>
              </div>
            </TabsContent>
            
            {/* Pending Tab */}
            <TabsContent value="pending" className="mt-0">
              <PendingUnstakes 
                account={account} 
                onClaimUnstake={onClaimUnstake}
                isClaimingId={isClaimingUnstakeId}
              />
            </TabsContent>
          </CardContent>
        </Tabs>
      </Card>
    </div>
  );
}
