import { useXCheeseStats } from '@/hooks/useXCheeseStats';
import { Card, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { RefreshCw, TrendingUp, PiggyBank, Repeat } from 'lucide-react';
import { cn } from '@/lib/utils';

export function XCheeseStats() {
  const stats = useXCheeseStats();

  return (
    <Card className="w-full bg-card/80 backdrop-blur border-primary/20 cheese-glow">
      <CardContent className="p-6 space-y-6">
        {/* Exchange Rate */}
        <div className="text-center space-y-2">
          <h3 className="text-xs font-semibold tracking-widest text-muted-foreground uppercase">
            Exchange Rate
          </h3>
          {stats.isLoading ? (
            <Skeleton className="h-10 w-56 mx-auto bg-muted" />
          ) : stats.error ? (
            <p className="text-destructive text-sm">Error loading data</p>
          ) : (
            <p className="text-3xl font-bold text-cheese-gradient">
              1 xCHEESE = {stats.cheesePerXCheese.toFixed(4)} <span className="text-lg text-muted-foreground">CHEESE</span>
            </p>
          )}
        </div>

        {/* Stats Grid */}
        {!stats.isLoading && !stats.error && (
          <div className="grid grid-cols-3 gap-3 pt-2">
            {/* TVL */}
            <div className="text-center space-y-1">
              <div className="flex items-center justify-center gap-1.5 text-muted-foreground">
                <PiggyBank className="w-3 h-3" />
                <span className="text-xs font-medium">TVL</span>
              </div>
              <p className="text-sm font-semibold text-cheese">
                {stats.totalBacking.toLocaleString(undefined, { maximumFractionDigits: 0 })}
              </p>
              <p className="text-xs text-muted-foreground">CHEESE</p>
            </div>

            {/* APY */}
            <div className="text-center space-y-1">
              <div className="flex items-center justify-center gap-1.5 text-muted-foreground">
                <TrendingUp className="w-3 h-3" />
                <span className="text-xs font-medium">Est. APY</span>
              </div>
              <p className="text-sm font-semibold text-cheese">
                {stats.estimatedAPY < 0 ? '-%' : `${stats.estimatedAPY.toFixed(1)}%`}
              </p>
              <p className="text-xs text-muted-foreground">Auto-compound</p>
            </div>

            {/* Supply */}
            <div className="text-center space-y-1">
              <div className="flex items-center justify-center gap-1.5 text-muted-foreground">
                <Repeat className="w-3 h-3" />
                <span className="text-xs font-medium">Supply</span>
              </div>
              <p className="text-sm font-semibold text-cheese">
                {stats.totalSupply.toLocaleString(undefined, { maximumFractionDigits: 0 })}
              </p>
              <p className="text-xs text-muted-foreground">xCHEESE</p>
            </div>
          </div>
        )}

        {/* Divider */}
        <div className="border-t border-primary/10" />

        {/* Liquid Reserve Info */}
        {!stats.isLoading && !stats.error && (
          <div className="text-center">
            <p className="text-xs text-muted-foreground">
              Liquid Reserve: <span className="font-semibold text-cheese font-mono">{stats.liquidReserve.toLocaleString(undefined, { maximumFractionDigits: 0 })}</span> CHEESE
            </p>
          </div>
        )}

        {/* Refresh */}
        <button
          onClick={() => {/* stats auto-refresh */}}
          disabled={stats.isLoading}
          className={cn(
            "flex items-center justify-center gap-2 mx-auto",
            "text-xs text-muted-foreground hover:text-cheese transition-colors",
            "disabled:opacity-50 disabled:cursor-not-allowed"
          )}
        >
          <RefreshCw className={cn("w-3 h-3", stats.isLoading && "animate-spin")} />
          {stats.isLoading ? 'Refreshing...' : 'Refresh'}
        </button>
      </CardContent>
    </Card>
  );
}
