import { useXCheeseStats } from '@/hooks/useXCheeseStats';
import { formatCountdown } from '@/lib/xcheese';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { TrendingUp, Clock, Coins, PiggyBank, RefreshCw } from 'lucide-react';

export function XCheeseStats() {
  const stats = useXCheeseStats();

  if (stats.isLoading) {
    return (
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {[...Array(4)].map((_, i) => (
          <Card key={i} className="bg-card border-border">
            <CardHeader className="pb-2">
              <Skeleton className="h-4 w-24" />
            </CardHeader>
            <CardContent>
              <Skeleton className="h-8 w-32" />
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  if (stats.error) {
    return (
      <Card className="bg-destructive/10 border-destructive">
        <CardContent className="pt-6">
          <p className="text-destructive">Failed to load stats: {stats.error}</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      {/* Exchange Rate */}
      <Card className="bg-card border-border hover:shadow-glow transition-shadow">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium text-muted-foreground">
            Exchange Rate
          </CardTitle>
          <RefreshCw className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold text-gradient-cheese">
            1 xCHEESE
          </div>
          <p className="text-sm text-muted-foreground mt-1">
            = {stats.cheesePerXCheese.toFixed(4)} CHEESE
          </p>
        </CardContent>
      </Card>

      {/* Total Value Locked */}
      <Card className="bg-card border-border hover:shadow-glow transition-shadow">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium text-muted-foreground">
            Total Value Locked
          </CardTitle>
          <PiggyBank className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold text-gradient-cheese">
            {stats.totalBacking.toLocaleString(undefined, { maximumFractionDigits: 0 })}
          </div>
          <p className="text-sm text-muted-foreground mt-1">
            CHEESE backing
          </p>
        </CardContent>
      </Card>

      {/* Estimated APY */}
      <Card className="bg-card border-border hover:shadow-glow transition-shadow">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium text-muted-foreground">
            Estimated APY
          </CardTitle>
          <TrendingUp className="h-4 w-4 text-primary" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold text-primary">
            {stats.estimatedAPY.toFixed(1)}%
          </div>
          <p className="text-sm text-muted-foreground mt-1">
            Auto-compounding yield
          </p>
        </CardContent>
      </Card>

      {/* Next Claim Countdown */}
      <Card className="bg-card border-border hover:shadow-glow transition-shadow">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium text-muted-foreground">
            Next Yield Claim
          </CardTitle>
          <Clock className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">
            {stats.canClaimYield ? (
              <span className="text-primary">Ready!</span>
            ) : (
              <span className="text-foreground">
                {formatCountdown(stats.nextClaimCountdown)}
              </span>
            )}
          </div>
          <p className="text-sm text-muted-foreground mt-1">
            Until UTC midnight
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
