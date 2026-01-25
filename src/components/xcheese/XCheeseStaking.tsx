import { useState } from 'react';
import { useXCheeseStats } from '@/hooks/useXCheeseStats';
import { useXCheeseBalance } from '@/hooks/useXCheeseBalance';
import { 
  calculateXCheeseForCheese, 
  calculateCheeseForXCheese,
  formatCountdown,
} from '@/lib/xcheese';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { PendingUnstakes } from './PendingUnstakes';
import { 
  ArrowDown, 
  Sparkles, 
  Clock, 
  AlertTriangle,
  Zap,
  TrendingUp 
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
      <Card className="bg-gradient-to-br from-primary/10 to-primary/5 border-primary/30">
        <CardContent className="pt-6">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-full bg-primary/20">
                <Zap className="h-6 w-6 text-primary" />
              </div>
              <div>
                <h3 className="font-semibold text-lg text-foreground">
                  Claim Yield for Everyone
                </h3>
                <p className="text-sm text-muted-foreground">
                  Anyone can trigger yield claiming - rewards auto-compound for all holders
                </p>
              </div>
            </div>
            
            <div className="flex items-center gap-4">
              {!stats.canClaimYield && (
                <div className="text-right">
                  <div className="text-sm text-muted-foreground">Next claim in</div>
                  <div className="font-mono font-bold text-foreground">
                    {formatCountdown(stats.nextClaimCountdown)}
                  </div>
                </div>
              )}
              
              <Button
                variant="hero"
                size="lg"
                onClick={onClaimYield}
                disabled={isClaimingYield || !stats.canClaimYield}
              >
                {isClaimingYield ? (
                  'Claiming...'
                ) : stats.canClaimYield ? (
                  <>
                    <Sparkles className="h-5 w-5 mr-2" />
                    Claim Yield Now
                  </>
                ) : (
                  'Claim Available Soon'
                )}
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Staking Tabs */}
      <Card className="bg-card border-border">
        <Tabs defaultValue="stake" className="w-full">
          <CardHeader>
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="stake">Stake</TabsTrigger>
              <TabsTrigger value="unstake">Unstake</TabsTrigger>
              <TabsTrigger value="pending">
                Pending
              </TabsTrigger>
            </TabsList>
          </CardHeader>
          
          <CardContent>
            {/* Stake Tab */}
            <TabsContent value="stake" className="space-y-4">
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Stake CHEESE</span>
                  <button 
                    onClick={handleMaxStake}
                    className="text-primary hover:underline"
                  >
                    Balance: {balances.cheeseBalance.toLocaleString(undefined, { maximumFractionDigits: 4 })}
                  </button>
                </div>
                <div className="relative">
                  <Input
                    type="number"
                    placeholder="0.0000"
                    value={stakeAmount}
                    onChange={(e) => setStakeAmount(e.target.value)}
                    className="pr-20 text-lg"
                  />
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground">
                    CHEESE
                  </span>
                </div>
              </div>
              
              <div className="flex justify-center">
                <ArrowDown className="h-6 w-6 text-muted-foreground" />
              </div>
              
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Receive xCHEESE</span>
                  <span className="text-muted-foreground">
                    Rate: 1:{stats.xcheesePerCheese.toFixed(4)}
                  </span>
                </div>
                <div className="p-3 rounded-lg bg-muted/50 border border-border">
                  <div className="flex justify-between items-center">
                    <span className="text-lg font-semibold text-gradient-cheese">
                      {xcheesePreview.toLocaleString(undefined, { maximumFractionDigits: 4 })}
                    </span>
                    <span className="text-muted-foreground">xCHEESE</span>
                  </div>
                </div>
              </div>
              
              <div className="p-3 rounded-lg bg-primary/10 border border-primary/20">
                <div className="flex items-start gap-2">
                  <TrendingUp className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                  <div className="text-sm">
                    <span className="text-foreground font-medium">
                      Earn ~{stats.estimatedAPY.toFixed(1)}% APY
                    </span>
                    <p className="text-muted-foreground">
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
                {!account ? 'Connect Wallet' : isStaking ? 'Staking...' : 'Stake CHEESE'}
              </Button>
            </TabsContent>
            
            {/* Unstake Tab */}
            <TabsContent value="unstake" className="space-y-4">
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Unstake xCHEESE</span>
                  <button 
                    onClick={handleMaxUnstake}
                    className="text-primary hover:underline"
                  >
                    Balance: {balances.xcheeseBalance.toLocaleString(undefined, { maximumFractionDigits: 4 })}
                  </button>
                </div>
                <div className="relative">
                  <Input
                    type="number"
                    placeholder="0.0000"
                    value={unstakeAmount}
                    onChange={(e) => setUnstakeAmount(e.target.value)}
                    className="pr-24 text-lg"
                  />
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground">
                    xCHEESE
                  </span>
                </div>
              </div>
              
              <div className="flex justify-center">
                <ArrowDown className="h-6 w-6 text-muted-foreground" />
              </div>
              
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Receive CHEESE</span>
                  <span className="text-muted-foreground">
                    Rate: 1:{stats.cheesePerXCheese.toFixed(4)}
                  </span>
                </div>
                <div className="p-3 rounded-lg bg-muted/50 border border-border">
                  <div className="flex justify-between items-center">
                    <span className="text-lg font-semibold text-gradient-cheese">
                      {cheesePreview.toLocaleString(undefined, { maximumFractionDigits: 4 })}
                    </span>
                    <span className="text-muted-foreground">CHEESE</span>
                  </div>
                </div>
              </div>
              
              <div className="p-3 rounded-lg bg-destructive/10 border border-destructive/20">
                <div className="flex items-start gap-2">
                  <AlertTriangle className="h-5 w-5 text-destructive shrink-0 mt-0.5" />
                  <div className="text-sm">
                    <span className="text-foreground font-medium">
                      72-Hour Cooldown
                    </span>
                    <p className="text-muted-foreground">
                      Unstaking requires a 72-hour waiting period before you can claim your CHEESE.
                    </p>
                  </div>
                </div>
              </div>
              
              <Button
                variant="outline"
                size="lg"
                className="w-full"
                onClick={handleRequestUnstake}
                disabled={isUnstaking || unstakeAmountNum <= 0 || unstakeAmountNum > balances.xcheeseBalance || !account}
              >
                {!account ? 'Connect Wallet' : isUnstaking ? 'Processing...' : 'Request Unstake'}
              </Button>
            </TabsContent>
            
            {/* Pending Tab */}
            <TabsContent value="pending">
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
