import { useXCheesePendingUnstakes, EnhancedUnstakeRecord } from '@/hooks/useXCheesePendingUnstakes';
import { formatCountdown } from '@/lib/xcheese';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Skeleton } from '@/components/ui/skeleton';
import { Clock, CheckCircle, Coins } from 'lucide-react';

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
      <Card className="bg-card border-border">
        <CardContent className="pt-6">
          <p className="text-center text-muted-foreground">
            Connect wallet to view pending unstakes
          </p>
        </CardContent>
      </Card>
    );
  }

  if (isLoading) {
    return (
      <Card className="bg-card border-border">
        <CardHeader>
          <Skeleton className="h-6 w-40" />
        </CardHeader>
        <CardContent className="space-y-4">
          {[...Array(2)].map((_, i) => (
            <Skeleton key={i} className="h-24 w-full" />
          ))}
        </CardContent>
      </Card>
    );
  }

  if (error) {
    return (
      <Card className="bg-destructive/10 border-destructive">
        <CardContent className="pt-6">
          <p className="text-destructive">Failed to load unstakes: {error}</p>
        </CardContent>
      </Card>
    );
  }

  if (unstakes.length === 0) {
    return (
      <Card className="bg-card border-border">
        <CardContent className="pt-6">
          <div className="text-center py-8">
            <Coins className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
            <p className="text-muted-foreground">No pending unstakes</p>
            <p className="text-sm text-muted-foreground mt-1">
              Request an unstake to see it here
            </p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="bg-card border-border">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg">Pending Unstakes</CardTitle>
          <div className="text-sm text-muted-foreground">
            {claimableCount > 0 && (
              <span className="text-primary font-medium">
                {claimableCount} ready to claim
              </span>
            )}
          </div>
        </div>
        <p className="text-sm text-muted-foreground">
          Total pending: {totalPendingCheese.toLocaleString(undefined, { maximumFractionDigits: 4 })} CHEESE
        </p>
      </CardHeader>
      <CardContent className="space-y-4">
        {unstakes.map((unstake) => (
          <UnstakeCard 
            key={unstake.id} 
            unstake={unstake} 
            onClaim={onClaimUnstake}
            isClaiming={isClaimingId === unstake.id}
          />
        ))}
      </CardContent>
    </Card>
  );
}

interface UnstakeCardProps {
  unstake: EnhancedUnstakeRecord;
  onClaim?: (unstakeId: number) => void;
  isClaiming?: boolean;
}

function UnstakeCard({ unstake, onClaim, isClaiming }: UnstakeCardProps) {
  return (
    <div className={`p-4 rounded-lg border ${
      unstake.isClaimable 
        ? 'border-primary bg-primary/5' 
        : 'border-border bg-muted/50'
    }`}>
      <div className="flex items-center justify-between mb-3">
        <div>
          <div className="font-semibold text-foreground">
            {unstake.cheeseAmount.toLocaleString(undefined, { maximumFractionDigits: 4 })} CHEESE
          </div>
          <div className="text-sm text-muted-foreground">
            from {unstake.xcheeseAmount.toLocaleString(undefined, { maximumFractionDigits: 4 })} xCHEESE
          </div>
        </div>
        
        {unstake.isClaimable ? (
          <Button
            variant="hero"
            size="sm"
            onClick={() => onClaim?.(unstake.id)}
            disabled={isClaiming}
          >
            {isClaiming ? 'Claiming...' : 'Claim'}
          </Button>
        ) : (
          <div className="flex items-center gap-2 text-muted-foreground">
            <Clock className="h-4 w-4" />
            <span className="font-mono text-sm">
              {formatCountdown(unstake.secondsRemaining)}
            </span>
          </div>
        )}
      </div>
      
      <div className="space-y-1">
        <Progress 
          value={unstake.progressPercent} 
          className="h-2"
        />
        <div className="flex justify-between text-xs text-muted-foreground">
          <span>Requested</span>
          <span>{unstake.isClaimable ? (
            <span className="flex items-center gap-1 text-primary">
              <CheckCircle className="h-3 w-3" /> Ready
            </span>
          ) : (
            `${Math.round(unstake.progressPercent)}%`
          )}</span>
          <span>72h Cooldown</span>
        </div>
      </div>
    </div>
  );
}
