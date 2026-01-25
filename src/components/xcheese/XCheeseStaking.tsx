import { useState } from 'react';
import { useXCheeseStats } from '@/hooks/useXCheeseStats';
import { useXCheeseBalance } from '@/hooks/useXCheeseBalance';
import { 
  calculateXCheeseForCheese, 
  calculateCheeseForXCheese,
  formatCountdown,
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
  Wallet
} from 'lucide-react';

interface XCheeseStakingProps {
  account: string | null;
  onStake?: (amount: number) => void;
  onRequestUnstake?: (amount: number) => void;
  onClaimUnstake?: (unstakeId: number) => void;
  onClaimYield?: () => void;
  isStaking?: boolean;
  isUnstaking?: boolean;
  isClaimingYield?: boolean;
  isClaimingUnstakeId?: number | null;
}

export function XCheeseStaking({
  account,
  onStake,
  onRequestUnstake,
  onClaimUnstake,
  onClaimYield,
  isStaking = false,
  isUnstaking = false,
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
              
              <div className="space-y-2">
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
              
              <div className="p-4 rounded-xl bg-destructive/5 border border-destructive/20">
                <div className="flex items-start gap-3">
                  <AlertTriangle className="h-5 w-5 text-destructive shrink-0 mt-0.5" />
                  <div className="text-sm">
                    <span className="text-foreground font-medium flex items-center gap-2">
                      <Clock className="w-4 h-4" />
                      72-Hour Cooldown
                    </span>
                    <p className="text-muted-foreground mt-0.5">
                      Unstaking requires a 72-hour waiting period before you can claim your CHEESE.
                    </p>
                  </div>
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
                  'Request Unstake'
                )}
              </Button>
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
