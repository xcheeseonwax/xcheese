import { useProtocolContributions } from '@/hooks/useProtocolContributions';
import { Skeleton } from '@/components/ui/skeleton';
import { RefreshCw } from 'lucide-react';
import { cn } from '@/lib/utils';

function formatAmount(n: number): string {
  return n.toLocaleString(undefined, { maximumFractionDigits: 0 });
}

export function ProtocolContributions() {
  const { totals, isLoading, refetch } = useProtocolContributions();

  return (
    <div className="w-full bg-card/80 backdrop-blur border border-primary/20 rounded-xl p-5 space-y-4 cheese-glow">
      <div className="flex items-center justify-between">
        <h3 className="text-xs font-semibold tracking-widest text-muted-foreground uppercase">
          Protocol Contributions
        </h3>
        <button
          onClick={() => refetch()}
          disabled={isLoading}
          className={cn(
            'flex items-center gap-1.5 text-xs text-muted-foreground hover:text-cheese transition-colors',
            'disabled:opacity-50 disabled:cursor-not-allowed'
          )}
          aria-label="Refresh contributions"
        >
          <RefreshCw className={cn('w-3 h-3', isLoading && 'animate-spin')} />
        </button>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {totals.map((t) => (
          <div
            key={t.account}
            className="text-center space-y-1 rounded-lg border border-primary/10 bg-background/40 p-3"
          >
            <p className="text-[10px] font-semibold tracking-wider uppercase text-muted-foreground truncate">
              {t.displayName}
            </p>
            {isLoading ? (
              <Skeleton className="h-5 w-16 mx-auto bg-muted" />
            ) : (
              <p className="text-sm font-bold text-cheese">
                {t.total === null ? '—' : formatAmount(t.total)}
              </p>
            )}
            <p className="text-[10px] text-muted-foreground">CHEESE</p>
            <p className="text-[9px] text-muted-foreground/60 truncate">from {t.account}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
