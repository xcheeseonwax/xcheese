import { useXCheesePendingUnstakes, EnhancedUnstakeRecord } from '@/hooks/useXCheesePendingUnstakes';
import { formatCountdown } from '@/lib/xcheese';
import { Card, CardContent } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Skeleton } from '@/components/ui/skeleton';
import { Clock, CheckCircle, Coins, Wallet, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';

interface PendingUnstakesProps {
  account: string | null;
  onClaimUnstake?: (unstakeId: number) => void;
  isClaimingId?: number | null;
}

export function PendingUnstakes({ 
  account, 
  onClaimUnstake,
  isClaimingId 
}: PendingUnstakesProps) {
  const { unstakes, totalPendingCheese, claimableCount, isLoading, error } = 
    useXCheesePendingUnstakes(account);

  if (!account) {
    return (
      <div className="text-center py-8">
        <Wallet className="h-8 w-8 mx-auto text-muted-foreground mb-3" />
        <p className="text-xs text-muted-foreground">Connect wallet to view pending unstakes</p>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="space-y-3">
        {[...Array(2)].map((_, i) => (
          <Skeleton key={i} className="h-20 w-full rounded-lg bg-muted" />
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-6">
        <p className="text-xs text-destructive">Failed to load unstakes: {error}</p>
      </div>
    );
  }

  if (unstakes.length === 0) {
    return (
      <div className="text-center py-8">
        <Coins className="h-8 w-8 mx-auto text-muted-foreground mb-3" />
        <p className="text-xs text-muted-foreground">No pending unstakes</p>
        <p className="text-[10px] text-muted-foreground mt-1">
          Request an unstake to see it here
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {/* Summary */}
      <div className="flex items-center justify-between text-xs py-1">
        <span className="text-muted-foreground">
          Pending: <span className="font-mono text-cheese">{totalPendingCheese.toLocaleString(undefined, { maximumFractionDigits: 4 })}</span> CHEESE
        </span>
        {claimableCount > 0 && (
          <span className="text-cheese font-semibold">
            {claimableCount} ready
          </span>
        )}
      </div>
      
      {/* Unstake Cards */}
      {unstakes.map((unstake) => (
        <UnstakeCard 
          key={unstake.id} 
          unstake={unstake} 
          onClaim={onClaimUnstake}
          isClaiming={isClaimingId === unstake.id}
        />
      ))}
    </div>
  );
}

interface UnstakeCardProps {
  unstake: EnhancedUnstakeRecord;
  onClaim?: (unstakeId: number) => void;
  isClaiming?: boolean;
}

function UnstakeCard({ unstake, onClaim, isClaiming }: UnstakeCardProps) {
  return (
    <div className={cn(
      "p-3.5 rounded-xl border transition-all",
      unstake.isClaimable 
        ? "border-cheese/30 bg-card/60 cheese-glow-subtle" 
        : "border-border/30 bg-muted/20"
    )}>
      <div className="flex items-center justify-between mb-3">
        <div>
          <div className="font-semibold text-sm font-mono">
            {unstake.cheeseAmount.toLocaleString(undefined, { maximumFractionDigits: 4 })} 
            <span className="text-muted-foreground ml-1 text-xs font-normal">CHEESE</span>
          </div>
          <div className="text-[10px] text-muted-foreground font-mono">
            from {unstake.xcheeseAmount.toLocaleString(undefined, { maximumFractionDigits: 4 })} xCHEESE
          </div>
        </div>
        
        {unstake.isClaimable ? (
          <button
            onClick={() => onClaim?.(unstake.id)}
            disabled={isClaiming}
            className={cn(
              "px-4 py-2 rounded-lg text-[10px] font-bold tracking-wider transition-all",
              !isClaiming && "bg-cheese-gradient text-primary-foreground animate-pulse-cheese hover:cheese-glow-intense active:scale-95 cursor-pointer",
              isClaiming && "bg-muted text-muted-foreground cursor-not-allowed"
            )}
          >
            {isClaiming ? (
              <span className="flex items-center gap-1.5">
                <Loader2 className="h-3 w-3 animate-spin" />
                CLAIMING...
              </span>
            ) : 'CLAIM'}
          </button>
        ) : (
          <div className="flex items-center gap-1.5 text-muted-foreground bg-muted/30 px-2.5 py-1.5 rounded-lg">
            <Clock className="h-3 w-3" />
            <span className="font-mono text-[10px] font-medium">
              {formatCountdown(unstake.secondsRemaining)}
            </span>
          </div>
        )}
      </div>
      
      <div className="space-y-1.5">
        <Progress 
          value={unstake.progressPercent} 
          className="h-1.5 bg-muted/30"
        />
        <div className="flex justify-between text-[10px] text-muted-foreground">
          <span>Requested</span>
          <span>{unstake.isClaimable ? (
            <span className="flex items-center gap-1 text-cheese font-medium">
              <CheckCircle className="h-2.5 w-2.5" /> Ready
            </span>
          ) : (
            <span className="font-mono">{Math.round(unstake.progressPercent)}%</span>
          )}</span>
          <span>72h</span>
        </div>
      </div>
    </div>
  );
}
