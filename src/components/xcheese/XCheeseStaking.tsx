import { useState } from 'react';
import { useXCheeseStats } from '@/hooks/useXCheeseStats';
import { useXCheeseBalance } from '@/hooks/useXCheeseBalance';
import { 
  calculateXCheeseForCheese, 
  calculateCheeseForXCheese,
  calculateInstantUnstakeReceive,
  canInstantUnstake,
  XCHEESE_CONFIG,
} from '@/lib/xcheese';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { PendingUnstakes } from './PendingUnstakes';
import { cn } from '@/lib/utils';
import { 
  ArrowDown, 
  Clock, 
  TrendingUp,
  Bolt,
  Loader2
} from 'lucide-react';

interface XCheeseStakingProps {
  account: string | null;
  onStake?: (amount: number) => void;
  onRequestUnstake?: (amount: number) => void;
  onInstantUnstake?: (amount: number) => void;
  onClaimUnstake?: (unstakeId: number) => void;
  isStaking?: boolean;
  isUnstaking?: boolean;
  isInstantUnstaking?: boolean;
  isClaimingUnstakeId?: number | null;
}

export function XCheeseStaking({
  account,
  onStake,
  onRequestUnstake,
  onInstantUnstake,
  onClaimUnstake,
  isStaking = false,
  isUnstaking = false,
  isInstantUnstaking = false,
  isClaimingUnstakeId = null,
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

  const handleMaxStake = () => setStakeAmount(balances.cheeseBalance.toString());
  const handleMaxUnstake = () => setUnstakeAmount(balances.xcheeseBalance.toString());

  const isStakeDisabled = isStaking || !isValidStakeAmount || stakeAmountNum > balances.cheeseBalance || !account;
  const isUnstakeDisabled = isUnstaking || !isValidUnstakeAmount || unstakeAmountNum > balances.xcheeseBalance || !account;
  const isInstantDisabled = isInstantUnstaking || !canDoInstantUnstake || !isValidUnstakeAmount || unstakeAmountNum > balances.xcheeseBalance || !account;

  return (
    <Card className="w-full bg-card/80 backdrop-blur border-primary/20 cheese-glow-subtle">
      <Tabs defaultValue="stake" className="w-full">
        <div className="p-4 pb-0">
          <TabsList className="grid w-full grid-cols-3 bg-muted/50">
            <TabsTrigger value="stake" className="data-[state=active]:bg-card text-xs">
              Stake
            </TabsTrigger>
            <TabsTrigger value="unstake" className="data-[state=active]:bg-card text-xs">
              Unstake
            </TabsTrigger>
            <TabsTrigger value="pending" className="data-[state=active]:bg-card text-xs">
              Pending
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
                  1% fee ({(stakeAmountNum * 0.01).toFixed(4)} CHEESE) — 0.5% backing, 0.5% burned
                </p>
              )}
              {showStakeMinWarning && (
                <p className="text-[10px] text-destructive text-center">
                  Minimum deposit is {XCHEESE_CONFIG.minDeposit} CHEESE
                </p>
              )}
            </div>

            {/* APY info */}
            <div className="flex items-center gap-2 text-xs text-muted-foreground bg-muted/20 rounded-lg p-2.5">
              <TrendingUp className="w-3.5 h-3.5 text-cheese shrink-0" />
              <span>Earn ~<span className="text-cheese font-semibold">{stats.estimatedAPY < 0 ? '-%' : `${stats.estimatedAPY.toFixed(1)}%`}</span> APY — auto-compounding</span>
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
              {showUnstakeMinWarning && (
                <p className="text-[10px] text-destructive text-center">
                  Minimum unstake is {XCHEESE_CONFIG.minUnstake} xCHEESE
                </p>
              )}
            </div>
            
            {/* Instant Unstake */}
            <div className={cn(
              "p-3.5 rounded-xl border transition-all",
              canDoInstantUnstake 
                ? "border-cheese/30 bg-card/60" 
                : "border-border/30 bg-muted/20 opacity-60"
            )}>
              <div className="flex items-center gap-2 mb-2">
                <Bolt className={cn("h-4 w-4", canDoInstantUnstake ? "text-cheese" : "text-muted-foreground")} />
                <span className="text-xs font-semibold">Instant Unstake</span>
                <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-destructive/10 text-destructive font-medium ml-auto">
                  -{XCHEESE_CONFIG.instantUnstakePenaltyPercent}%
                </span>
              </div>
              
              {unstakeAmountNum > 0 && (
                <div className="flex items-center justify-between text-xs mb-2">
                  <span className="text-muted-foreground">You receive:</span>
                  <span className="font-mono font-bold text-cheese">
                    {instantUnstakeResult.receive.toLocaleString(undefined, { maximumFractionDigits: 4 })} CHEESE
                  </span>
                </div>
              )}
              
              <button
                onClick={handleInstantUnstake}
                disabled={isInstantDisabled}
                className={cn(
                  "w-full px-4 py-2.5 rounded-lg text-xs font-bold tracking-wider transition-all",
                  !isInstantDisabled && [
                    "bg-cheese-gradient text-primary-foreground hover:cheese-glow active:scale-95 cursor-pointer",
                  ],
                  isInstantDisabled && [
                    "bg-muted text-muted-foreground cursor-not-allowed opacity-60"
                  ]
                )}
              >
                {isInstantUnstaking ? (
                  <span className="flex items-center justify-center gap-2">
                    <Loader2 className="h-3 w-3 animate-spin" />
                    PROCESSING...
                  </span>
                ) : !canDoInstantUnstake && unstakeAmountNum > 0 ? (
                  'INSUFFICIENT LIQUIDITY'
                ) : (
                  'INSTANT UNSTAKE'
                )}
              </button>
            </div>

            {/* Standard Unstake */}
            <div className="p-3.5 rounded-xl border border-border/30 bg-muted/20">
              <div className="flex items-center gap-2 mb-2">
                <Clock className="h-4 w-4 text-muted-foreground" />
                <span className="text-xs font-semibold">Standard Unstake</span>
                <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-primary/10 text-primary font-medium ml-auto">
                  72h wait
                </span>
              </div>
              <p className="text-[10px] text-muted-foreground mb-2">
                No fee — full value after 72-hour cooldown
              </p>
              
              <button
                onClick={handleRequestUnstake}
                disabled={isUnstakeDisabled}
                className={cn(
                  "w-full px-4 py-2.5 rounded-lg text-xs font-bold tracking-wider transition-all",
                  "border border-primary/30",
                  !isUnstakeDisabled && [
                    "text-cheese hover:bg-primary/10 active:scale-95 cursor-pointer",
                  ],
                  isUnstakeDisabled && [
                    "text-muted-foreground cursor-not-allowed opacity-60"
                  ]
                )}
              >
                {isUnstaking ? (
                  <span className="flex items-center justify-center gap-2">
                    <Loader2 className="h-3 w-3 animate-spin" />
                    PROCESSING...
                  </span>
                ) : (
                  'REQUEST UNSTAKE (72H)'
                )}
              </button>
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
  );
}
