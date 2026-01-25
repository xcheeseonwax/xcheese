import { useXCheesePendingUnstakes, EnhancedUnstakeRecord } from '@/hooks/useXCheesePendingUnstakes';
import { formatCountdown } from '@/lib/xcheese';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Skeleton } from '@/components/ui/skeleton';
import { Clock, CheckCircle, Coins, Wallet } from 'lucide-react';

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
      <div className="text-center py-12">
        <Wallet className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
        <p className="text-muted-foreground">Connect wallet to view pending unstakes</p>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="space-y-4">
        {[...Array(2)].map((_, i) => (
          <Skeleton key={i} className="h-28 w-full rounded-xl" />
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <Card className="bg-destructive/10 border-destructive/30">
        <CardContent className="pt-6">
          <p className="text-destructive">Failed to load unstakes: {error}</p>
        </CardContent>
      </Card>
    );
  }

  if (unstakes.length === 0) {
    return (
      <div className="text-center py-12">
        <Coins className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
        <p className="text-muted-foreground">No pending unstakes</p>
        <p className="text-sm text-muted-foreground mt-1">
          Request an unstake to see it here
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Summary */}
      <div className="flex items-center justify-between py-2">
        <span className="text-sm text-muted-foreground">
          Total pending: <span className="font-mono text-foreground">{totalPendingCheese.toLocaleString(undefined, { maximumFractionDigits: 4 })}</span> CHEESE
        </span>
        {claimableCount > 0 && (
          <span className="text-sm text-primary font-medium">
            {claimableCount} ready to claim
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
    <div className={`p-5 rounded-xl border transition-all ${
      unstake.isClaimable 
        ? 'border-primary/30 bg-primary/5 shadow-glow-sm' 
        : 'border-border/50 bg-muted/30'
    }`}>
      <div className="flex items-center justify-between mb-4">
        <div>
          <div className="font-display font-semibold text-lg">
            {unstake.cheeseAmount.toLocaleString(undefined, { maximumFractionDigits: 4 })} 
            <span className="text-muted-foreground ml-1 text-sm font-normal">CHEESE</span>
          </div>
          <div className="text-sm text-muted-foreground font-mono">
            from {unstake.xcheeseAmount.toLocaleString(undefined, { maximumFractionDigits: 4 })} xCHEESE
          </div>
        </div>
        
        {unstake.isClaimable ? (
          <Button
            variant="hero"
            size="sm"
            onClick={() => onClaim?.(unstake.id)}
            disabled={isClaiming}
            className="min-w-[100px]"
          >
            {isClaiming ? 'Claiming...' : 'Claim'}
          </Button>
        ) : (
          <div className="flex items-center gap-2 text-muted-foreground bg-muted/50 px-3 py-2 rounded-lg">
            <Clock className="h-4 w-4" />
            <span className="font-mono text-sm font-medium">
              {formatCountdown(unstake.secondsRemaining)}
            </span>
          </div>
        )}
      </div>
      
      <div className="space-y-2">
        <Progress 
          value={unstake.progressPercent} 
          className="h-2 bg-muted/50"
        />
        <div className="flex justify-between text-xs text-muted-foreground">
          <span>Requested</span>
          <span>{unstake.isClaimable ? (
            <span className="flex items-center gap-1 text-primary font-medium">
              <CheckCircle className="h-3 w-3" /> Ready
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
