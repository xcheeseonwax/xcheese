import { useState } from 'react';
import { useXCheeseStats } from '@/hooks/useXCheeseStats';
import { useXCheeseBalance } from '@/hooks/useXCheeseBalance';
import { 
  calculateXCheeseForCheese, 
  calculateCheeseForXCheese,
  XCHEESE_CONFIG,
  sanitizeAmount,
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
  onMint?: (amount: number) => Promise<boolean>;
  onRedeem?: (amount: number) => Promise<boolean>;
  isMinting?: boolean;
  isRedeeming?: boolean;
}

export function XCheeseStaking({
  account,
  onMint,
  onRedeem,
  isMinting = false,
  isRedeeming = false,
}: XCheeseStakingProps) {
  const stats = useXCheeseStats();
  const balances = useXCheeseBalance(account);
  
  const [mintAmount, setMintAmount] = useState('');
  const [redeemAmount, setRedeemAmount] = useState('');

  const mintAmountNum = sanitizeAmount(parseFloat(mintAmount) || 0);
  const redeemAmountNum = sanitizeAmount(parseFloat(redeemAmount) || 0);
  
  const xcheesePreview = calculateXCheeseForCheese(mintAmountNum, stats.config);
  const cheesePreview = calculateCheeseForXCheese(redeemAmountNum, stats.config);
  
  const isValidMintAmount = mintAmountNum >= XCHEESE_CONFIG.minDeposit;
  const isValidRedeemAmount = redeemAmountNum >= XCHEESE_CONFIG.minRedeem;
  const showMintMinWarning = mintAmountNum > 0 && !isValidMintAmount;
  const showRedeemMinWarning = redeemAmountNum > 0 && !isValidRedeemAmount;

  const handleMint = async () => {
    if (mintAmountNum > 0 && onMint) {
      const success = await onMint(mintAmountNum);
      if (success) setMintAmount('');
    }
  };

  const handleRedeem = async () => {
    if (redeemAmountNum > 0 && onRedeem) {
      const success = await onRedeem(redeemAmountNum);
      if (success) setRedeemAmount('');
    }
  };

  const handleMaxMint = () => {
    const truncated = Math.floor(balances.cheeseBalance * 10000) / 10000;
    setMintAmount(truncated.toString());
  };
  const handleMaxRedeem = () => {
    const truncated = Math.floor(balances.xcheeseBalance * 10000) / 10000;
    setRedeemAmount(truncated.toString());
  };

  const isMintDisabled = isMinting || !isValidMintAmount || mintAmountNum > balances.cheeseBalance || !account;
  const isRedeemDisabled = isRedeeming || !isValidRedeemAmount || redeemAmountNum > balances.xcheeseBalance || !account;

  return (
    <Card className="w-full bg-card/80 backdrop-blur border-primary/20 cheese-glow-subtle">
      <Tabs defaultValue="mint" className="w-full">
        <div className="p-4 pb-0">
          <TabsList className="grid w-full grid-cols-2 bg-muted/50">
            <TabsTrigger value="mint" className="data-[state=active]:bg-card text-xs">
              Mint
            </TabsTrigger>
            <TabsTrigger value="redeem" className="data-[state=active]:bg-card text-xs">
              Redeem
            </TabsTrigger>
          </TabsList>
        </div>
        
        <CardContent className="pt-4 pb-5">
          {/* Mint Tab */}
          <TabsContent value="mint" className="space-y-4 mt-0">
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs">
                <span className="text-muted-foreground">Deposit CHEESE</span>
                <button 
                  onClick={handleMaxMint}
                  className="text-cheese hover:text-cheese-light transition-colors font-mono"
                >
                  MAX: {balances.cheeseBalance.toLocaleString(undefined, { maximumFractionDigits: 4 })}
                </button>
              </div>
              <Input
                type="number"
                placeholder="0.0000"
                value={mintAmount}
                onChange={(e) => setMintAmount(e.target.value)}
                min="0"
                step="0.0001"
                className="text-lg font-mono bg-muted/30 border-primary/10 focus:border-primary/40"
              />
            </div>
            
            <div className="flex justify-center">
              <ArrowDown className="h-4 w-4 text-muted-foreground" />
            </div>
            
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs">
                <span className="text-muted-foreground">Mint xCHEESE</span>
                <span className="text-muted-foreground font-mono">Balance: {account ? balances.xcheeseBalance.toLocaleString(undefined, { minimumFractionDigits: 4, maximumFractionDigits: 4 }) : '—'} xCHEESE</span>
              </div>
              <div className="p-3 rounded-lg bg-muted/30 border border-primary/10">
                <div className="flex justify-between items-center">
                  <span className="text-xl font-bold font-mono text-cheese-gradient">
                    {xcheesePreview.toLocaleString(undefined, { maximumFractionDigits: 4 })}
                  </span>
                  <span className="text-xs text-muted-foreground">xCHEESE</span>
                </div>
              </div>
              {mintAmountNum > 0 && (
                <p className="text-[10px] text-muted-foreground text-center">
                  1.5% fee — 1% to backing, 0.5% nulled
                </p>
              )}
              {showMintMinWarning && (
                <p className="text-[10px] text-destructive text-center">
                  Minimum deposit is {XCHEESE_CONFIG.minDeposit} CHEESE
                </p>
              )}
            </div>
            
            <button
              onClick={handleMint}
              disabled={isMintDisabled}
              className={cn(
                "relative w-full px-6 py-3.5 rounded-xl",
                "text-primary-foreground font-bold text-sm tracking-wider",
                "transition-all duration-150 ease-out",
                "focus:outline-none focus:ring-4 focus:ring-primary/50",
                "select-none",
                !isMintDisabled && [
                  "bg-cheese-gradient hover:bg-cheese-gradient-hover",
                  "animate-pulse-cheese hover:cheese-glow-intense",
                  "active:scale-95 cursor-pointer",
                ],
                isMintDisabled && [
                  "bg-muted text-muted-foreground cursor-not-allowed opacity-60"
                ]
              )}
            >
              <span className="relative z-10 drop-shadow-lg">
                {!account ? 'Connect Wallet' : isMinting ? (
                  <span className="flex items-center justify-center gap-2">
                    <Loader2 className="h-4 w-4 animate-spin" />
                    MINTING...
                  </span>
                ) : 'MINT'}
              </span>
              {!isMintDisabled && (
                <div className="absolute inset-0 rounded-xl bg-gradient-to-t from-transparent via-transparent to-white/20 pointer-events-none" />
              )}
            </button>
          </TabsContent>
          
          {/* Redeem Tab */}
          <TabsContent value="redeem" className="space-y-4 mt-0">
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs">
                <span className="text-muted-foreground">Redeem xCHEESE</span>
                <button 
                  onClick={handleMaxRedeem}
                  className="text-cheese hover:text-cheese-light transition-colors font-mono"
                >
                  MAX: {balances.xcheeseBalance.toLocaleString(undefined, { maximumFractionDigits: 4 })}
                </button>
              </div>
              <Input
                type="number"
                placeholder="0.0000"
                value={redeemAmount}
                onChange={(e) => setRedeemAmount(e.target.value)}
                min="0"
                step="0.0001"
                className="text-lg font-mono bg-muted/30 border-primary/10 focus:border-primary/40"
              />
            </div>
            
            <div className="flex justify-center">
              <ArrowDown className="h-4 w-4 text-muted-foreground" />
            </div>
            
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs">
                <span className="text-muted-foreground">Receive CHEESE</span>
                <span className="text-muted-foreground font-mono">Balance: {account ? balances.cheeseBalance.toLocaleString(undefined, { minimumFractionDigits: 4, maximumFractionDigits: 4 }) : '—'} CHEESE</span>
              </div>
              <div className="p-3 rounded-lg bg-muted/30 border border-primary/10">
                <div className="flex justify-between items-center">
                  <span className="text-xl font-bold font-mono">
                    {cheesePreview.toLocaleString(undefined, { maximumFractionDigits: 4 })}
                  </span>
                  <span className="text-xs text-muted-foreground">CHEESE</span>
                </div>
              </div>
              {redeemAmountNum > 0 && (
                <p className="text-[10px] text-muted-foreground text-center">
                  Instant — no fee, no cooldown
                </p>
              )}
              {showRedeemMinWarning && (
                <p className="text-[10px] text-destructive text-center">
                  Minimum redeem is {XCHEESE_CONFIG.minRedeem} xCHEESE
                </p>
              )}
            </div>
            
            <button
              onClick={handleRedeem}
              disabled={isRedeemDisabled}
              className={cn(
                "relative w-full px-6 py-3.5 rounded-xl",
                "text-primary-foreground font-bold text-sm tracking-wider",
                "transition-all duration-150 ease-out",
                "focus:outline-none focus:ring-4 focus:ring-primary/50",
                "select-none",
                !isRedeemDisabled && [
                  "bg-cheese-gradient hover:bg-cheese-gradient-hover",
                  "animate-pulse-cheese hover:cheese-glow-intense",
                  "active:scale-95 cursor-pointer",
                ],
                isRedeemDisabled && [
                  "bg-muted text-muted-foreground cursor-not-allowed opacity-60"
                ]
              )}
            >
              <span className="relative z-10 drop-shadow-lg">
                {!account ? 'Connect Wallet' : isRedeeming ? (
                  <span className="flex items-center justify-center gap-2">
                    <Loader2 className="h-4 w-4 animate-spin" />
                    REDEEMING...
                  </span>
                ) : 'REDEEM'}
              </span>
              {!isRedeemDisabled && (
                <div className="absolute inset-0 rounded-xl bg-gradient-to-t from-transparent via-transparent to-white/20 pointer-events-none" />
              )}
            </button>
          </TabsContent>
        </CardContent>
      </Tabs>
    </Card>
  );
}
