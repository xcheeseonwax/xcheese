import { useXCheeseStats } from '@/hooks/useXCheeseStats';
import { formatCountdown } from '@/lib/xcheese';
import { Card, CardContent } from '@/components/ui/card';
import { RefreshCw, Clock, CheckCircle, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';

interface EmergencyStatusProps {
  onProcessEmergency?: () => void;
  isProcessing?: boolean;
}

export function EmergencyStatus({ 
  onProcessEmergency, 
  isProcessing = false 
}: EmergencyStatusProps) {
  const stats = useXCheeseStats();

  if (!stats.emergencyPending) {
    return null;
  }

  const isReady = stats.emergencyTimeRemaining === 0;

  return (
    <Card className="w-full bg-primary/5 backdrop-blur border-primary/20">
      <CardContent className="p-5 space-y-3">
        <div className="flex items-center gap-2 text-primary">
          <RefreshCw className="h-4 w-4" />
          <h3 className="text-xs font-semibold tracking-widest uppercase">
            Rebalancing In Progress
          </h3>
        </div>
        
        <p className="text-[10px] text-muted-foreground">
          Liquid reserve dropped below the target threshold — withdrawing from faucet staking to restore the 70/30 ratio. Unstaking is paused until this completes.
        </p>
        
        <div className="text-center pt-1">
          {isReady ? (
            <div className="space-y-2">
              <div className="flex items-center justify-center gap-2 text-cheese">
                <CheckCircle className="w-4 h-4" />
                <span className="text-sm font-semibold">Ready to finalize!</span>
              </div>
              <button
                onClick={onProcessEmergency}
                disabled={isProcessing}
                className={cn(
                  "px-6 py-2.5 rounded-xl text-xs font-bold tracking-wider transition-all",
                  !isProcessing && "bg-cheese-gradient text-primary-foreground hover:cheese-glow active:scale-95 cursor-pointer",
                  isProcessing && "bg-muted text-muted-foreground cursor-not-allowed opacity-60"
                )}
              >
                {isProcessing ? (
                  <span className="flex items-center gap-2">
                    <Loader2 className="h-3 w-3 animate-spin" />
                    PROCESSING...
                  </span>
                ) : 'FINALIZE REBALANCE'}
              </button>
            </div>
          ) : (
            <div className="flex items-center justify-center gap-2 text-muted-foreground">
              <Clock className="w-4 h-4" />
              <span className="text-sm">
                Cooldown: <span className="font-mono font-semibold text-cheese">{formatCountdown(stats.emergencyTimeRemaining)}</span>
              </span>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
