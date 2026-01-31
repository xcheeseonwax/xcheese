import { useXCheeseStats } from '@/hooks/useXCheeseStats';
import { Card, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { TrendingUp, PiggyBank, RefreshCw } from 'lucide-react';

export function XCheeseStats() {
  const stats = useXCheeseStats();

  if (stats.isLoading) {
    return (
      <div className="grid gap-4 md:grid-cols-3">
        {[...Array(3)].map((_, i) => (
          <Card key={i} className="bg-gradient-card border-border/50">
            <CardContent className="pt-6">
              <Skeleton className="h-4 w-24 mb-3" />
              <Skeleton className="h-8 w-32" />
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  if (stats.error) {
    return (
      <Card className="bg-destructive/10 border-destructive/30">
        <CardContent className="pt-6">
          <p className="text-destructive">Failed to load stats: {stats.error}</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="grid gap-4 md:grid-cols-3">
      {/* Exchange Rate */}
      <Card className="bg-gradient-card border-border/50 hover:border-primary/30 transition-all group">
        <CardContent className="pt-6">
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm text-muted-foreground">Exchange Rate</span>
            <div className="p-2 bg-primary/10 rounded-lg group-hover:shadow-glow-sm transition-shadow">
              <RefreshCw className="h-4 w-4 text-primary" />
            </div>
          </div>
          <div className="text-2xl font-bold font-display text-gradient-cheese">
            1 xCHEESE
          </div>
          <p className="text-sm text-muted-foreground mt-1 font-mono">
            = {stats.cheesePerXCheese.toFixed(4)} CHEESE
          </p>
        </CardContent>
      </Card>

      {/* Total Value Locked */}
      <Card className="bg-gradient-card border-border/50 hover:border-primary/30 transition-all group">
        <CardContent className="pt-6">
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm text-muted-foreground">Total Value Locked</span>
            <div className="p-2 bg-primary/10 rounded-lg group-hover:shadow-glow-sm transition-shadow">
              <PiggyBank className="h-4 w-4 text-primary" />
            </div>
          </div>
          <div className="text-2xl font-bold font-display">
            {stats.totalBacking.toLocaleString(undefined, { maximumFractionDigits: 0 })}
          </div>
          <p className="text-sm text-muted-foreground mt-1">
            CHEESE backing
          </p>
        </CardContent>
      </Card>

      {/* Estimated APY */}
      <Card className="bg-gradient-card border-border/50 hover:border-primary/30 transition-all group">
        <CardContent className="pt-6">
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm text-muted-foreground">Estimated APY</span>
            <div className="p-2 bg-primary/10 rounded-lg group-hover:shadow-glow-sm transition-shadow">
              <TrendingUp className="h-4 w-4 text-primary" />
            </div>
          </div>
          <div className="text-2xl font-bold font-display text-primary">
            {stats.estimatedAPY.toFixed(1)}%
          </div>
          <p className="text-sm text-muted-foreground mt-1">
            Auto-compounding
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
