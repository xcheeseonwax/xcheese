import { useState } from 'react';
import { useXCheeseStats } from '@/hooks/useXCheeseStats';
import { useXCheeseBalance } from '@/hooks/useXCheeseBalance';
import { 
  calculateXCheeseForCheese, 
  calculateCheeseForXCheese,
  XCHEESE_CONFIG,
} from '@/lib/xcheese';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { cn } from '@/lib/utils';
import { 
  ArrowDown, 
  Loader2
} from 'lucide-react';

interface XCheeseStakingProps {
  account: string | null;
  onStake?: (amount: number) => void;
  onUnstake?: (amount: number) => void;
  isStaking?: boolean;
  isUnstaking?: boolean;
}

export function XCheeseStaking({
  account,
  onStake,
  onUnstake,
  isStaking = false,
  isUnstaking = false,
}: XCheeseStakingProps) {
  const stats = useXCheeseStats();
  const balances = useXCheeseBalance(account);
  
  const [stakeAmount, setStakeAmount] = useState('');
  const [unstakeAmount, setUnstakeAmount] = useState('');

  const stakeAmountNum = parseFloat(stakeAmount) || 0;
  const unstakeAmountNum = parseFloat(unstakeAmount) || 0;
  
  const xcheesePreview = calculateXCheeseForCheese(stakeAmountNum, stats.config);
  const cheesePreview = calculateCheeseForXCheese(unstakeAmountNum, stats.config);
  
  const isValidStakeAmount = stakeAmountNum >= XCHEESE_CONFIG.minDeposit;
  const isValidUnstakeAmount = unstakeAmountNum >= XCHEESE_CONFIG.minUnstake;
  const showStakeMinWarning = stakeAmountNum > 0 && !isValidStakeAmount;
  const showUnstakeMinWarning = unstakeAmountNum > 0 && !isValidUnstakeAmount;

  const handleStake = () => {
    if (stakeAmountNum > 0 && onStake) {
      onStake(stakeAmountNum);
      setStakeAmount('');
    }
  };

  const handleUnstake = () => {
    if (unstakeAmountNum > 0 && onUnstake) {
      onUnstake(unstakeAmountNum);
      setUnstakeAmount('');
    }
  };

  const handleMaxStake = () => setStakeAmount(balances.cheeseBalance.toString());
  const handleMaxUnstake = () => setUnstakeAmount(balances.xcheeseBalance.toString());

  const isStakeDisabled = isStaking || !isValidStakeAmount || stakeAmountNum > balances.cheeseBalance || !account;
  const isUnstakeDisabled = isUnstaking || !isValidUnstakeAmount || unstakeAmountNum > balances.xcheeseBalance || !account;

  return (
    <Card className="w-full bg-card/80 backdrop-blur border-primary/20 cheese-glow-subtle">
      <Tabs defaultValue="stake" className="w-full">
        <div className="p-4 pb-0">
          <TabsList className="grid w-full grid-cols-2 bg-muted/50">
            <TabsTrigger value="stake" className="data-[state=active]:bg-card text-xs">
              Stake
            </TabsTrigger>
            <TabsTrigger value="unstake" className="data-[state=active]:bg-card text-xs">
              Unstake
            </TabsTrigger>
          </TabsList>
        </div>
        
        <CardContent className="pt-4 pb-5">
          {/* Stake Tab */}
          <TabsContent value="stake" className="space-y-4 mt-0">
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs">
                <span className="text-muted-foreground">Stake CHEESE</span>
                <button 
                  onClick={handleMaxStake}
                  className="text-cheese hover:text-cheese-light transition-colors font-mono"
                >
                  MAX: {balances.cheeseBalance.toLocaleString(undefined, { maximumFractionDigits: 4 })}
                </button>
              </div>
              <Input
                type="number"
                placeholder="0.0000"
                value={stakeAmount}
                onChange={(e) => setStakeAmount(e.target.value)}
                className="text-lg font-mono bg-muted/30 border-primary/10 focus:border-primary/40"
              />
            </div>
            
            <div className="flex justify-center">
              <ArrowDown className="h-4 w-4 text-muted-foreground" />
            </div>
            
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs">
                <span className="text-muted-foreground">Receive xCHEESE</span>
                <span className="text-muted-foreground font-mono">1:{stats.xcheesePerCheese.toFixed(4)}</span>
              </div>
              <div className="p-3 rounded-lg bg-muted/30 border border-primary/10">
                <div className="flex justify-between items-center">
                  <span className="text-xl font-bold font-mono text-cheese-gradient">
                    {xcheesePreview.toLocaleString(undefined, { maximumFractionDigits: 4 })}
                  </span>
                  <span className="text-xs text-muted-foreground">xCHEESE</span>
                </div>
              </div>
              {stakeAmountNum > 0 && (
                <p className="text-[10px] text-muted-foreground text-center">
                  1.5% fee — 1% to backing, 0.5% burned
                </p>
              )}
              {showStakeMinWarning && (
                <p className="text-[10px] text-destructive text-center">
                  Minimum deposit is {XCHEESE_CONFIG.minDeposit} CHEESE
                </p>
              )}
            </div>
            
            <button
              onClick={handleStake}
              disabled={isStakeDisabled}
              className={cn(
                "relative w-full px-6 py-3.5 rounded-xl",
                "text-primary-foreground font-bold text-sm tracking-wider",
                "transition-all duration-150 ease-out",
                "focus:outline-none focus:ring-4 focus:ring-primary/50",
                "select-none",
                !isStakeDisabled && [
                  "bg-cheese-gradient hover:bg-cheese-gradient-hover",
                  "animate-pulse-cheese hover:cheese-glow-intense",
                  "active:scale-95 cursor-pointer",
                ],
                isStakeDisabled && [
                  "bg-muted text-muted-foreground cursor-not-allowed opacity-60"
                ]
              )}
            >
              <span className="relative z-10 drop-shadow-lg">
                {!account ? 'Connect Wallet' : isStaking ? (
                  <span className="flex items-center justify-center gap-2">
                    <Loader2 className="h-4 w-4 animate-spin" />
                    STAKING...
                  </span>
                ) : 'STAKE'}
              </span>
              {!isStakeDisabled && (
                <div className="absolute inset-0 rounded-xl bg-gradient-to-t from-transparent via-transparent to-white/20 pointer-events-none" />
              )}
            </button>
          </TabsContent>
          
          {/* Unstake Tab */}
          <TabsContent value="unstake" className="space-y-4 mt-0">
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs">
                <span className="text-muted-foreground">Unstake xCHEESE</span>
                <button 
                  onClick={handleMaxUnstake}
                  className="text-cheese hover:text-cheese-light transition-colors font-mono"
                >
                  MAX: {balances.xcheeseBalance.toLocaleString(undefined, { maximumFractionDigits: 4 })}
                </button>
              </div>
              <Input
                type="number"
                placeholder="0.0000"
                value={unstakeAmount}
                onChange={(e) => setUnstakeAmount(e.target.value)}
                className="text-lg font-mono bg-muted/30 border-primary/10 focus:border-primary/40"
              />
            </div>
            
            <div className="flex justify-center">
              <ArrowDown className="h-4 w-4 text-muted-foreground" />
            </div>
            
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs">
                <span className="text-muted-foreground">Receive CHEESE</span>
                <span className="text-muted-foreground font-mono">1:{stats.cheesePerXCheese.toFixed(4)}</span>
              </div>
              <div className="p-3 rounded-lg bg-muted/30 border border-primary/10">
                <div className="flex justify-between items-center">
                  <span className="text-xl font-bold font-mono">
                    {cheesePreview.toLocaleString(undefined, { maximumFractionDigits: 4 })}
                  </span>
                  <span className="text-xs text-muted-foreground">CHEESE</span>
                </div>
              </div>
              {unstakeAmountNum > 0 && (
                <p className="text-[10px] text-muted-foreground text-center">
                  0.5% burn fee — instant redemption, no cooldown
                </p>
              )}
              {showUnstakeMinWarning && (
                <p className="text-[10px] text-destructive text-center">
                  Minimum unstake is {XCHEESE_CONFIG.minUnstake} xCHEESE
                </p>
              )}
            </div>
            
            <button
              onClick={handleUnstake}
              disabled={isUnstakeDisabled}
              className={cn(
                "relative w-full px-6 py-3.5 rounded-xl",
                "text-primary-foreground font-bold text-sm tracking-wider",
                "transition-all duration-150 ease-out",
                "focus:outline-none focus:ring-4 focus:ring-primary/50",
                "select-none",
                !isUnstakeDisabled && [
                  "bg-cheese-gradient hover:bg-cheese-gradient-hover",
                  "animate-pulse-cheese hover:cheese-glow-intense",
                  "active:scale-95 cursor-pointer",
                ],
                isUnstakeDisabled && [
                  "bg-muted text-muted-foreground cursor-not-allowed opacity-60"
                ]
              )}
            >
              <span className="relative z-10 drop-shadow-lg">
                {!account ? 'Connect Wallet' : isUnstaking ? (
                  <span className="flex items-center justify-center gap-2">
                    <Loader2 className="h-4 w-4 animate-spin" />
                    UNSTAKING...
                  </span>
                ) : 'UNSTAKE'}
              </span>
              {!isUnstakeDisabled && (
                <div className="absolute inset-0 rounded-xl bg-gradient-to-t from-transparent via-transparent to-white/20 pointer-events-none" />
              )}
            </button>
          </TabsContent>
        </CardContent>
      </Tabs>
    </Card>
  );
}
