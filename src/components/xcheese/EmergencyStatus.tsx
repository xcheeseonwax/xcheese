import { useXCheeseStats } from '@/hooks/useXCheeseStats';
import { formatCountdown } from '@/lib/xcheese';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { AlertTriangle, Clock, CheckCircle } from 'lucide-react';

interface EmergencyStatusProps {
  onProcessEmergency?: () => void;
  isProcessing?: boolean;
}

export function EmergencyStatus({ 
  onProcessEmergency, 
  isProcessing = false 
}: EmergencyStatusProps) {
  const stats = useXCheeseStats();

  // Don't render if no emergency pending
  if (!stats.emergencyPending) {
    return null;
  }

  const isReady = stats.emergencyTimeRemaining === 0;

  return (
    <Card className="bg-destructive/10 border-destructive/30 overflow-hidden relative">
      <div className="absolute inset-0 bg-gradient-to-r from-destructive/5 to-transparent" />
      <CardContent className="pt-6 relative">
        <div className="flex items-start gap-4">
          <div className="p-3 rounded-xl bg-destructive/20 border border-destructive/30 shrink-0">
            <AlertTriangle className="h-6 w-6 text-destructive" />
          </div>
          
          <div className="flex-1">
            <h3 className="font-display font-semibold text-lg text-destructive">
              Emergency Liquidity Mode
            </h3>
            <p className="text-sm text-muted-foreground mt-1">
              High unstake demand triggered an emergency withdrawal from the faucet. 
              Once the cooldown completes, anyone can process the emergency to restore liquidity.
            </p>
            
            <div className="flex items-center gap-4 mt-4">
              {isReady ? (
                <>
                  <div className="flex items-center gap-2 text-primary">
                    <CheckCircle className="h-5 w-5" />
                    <span className="font-medium">Ready to process!</span>
                  </div>
                  
                  <Button
                    variant="hero"
                    size="sm"
                    onClick={onProcessEmergency}
                    disabled={isProcessing}
                  >
                    {isProcessing ? 'Processing...' : 'Process Emergency'}
                  </Button>
                </>
              ) : (
                <div className="flex items-center gap-3 bg-muted/50 px-4 py-2 rounded-lg">
                  <Clock className="h-5 w-5 text-muted-foreground" />
                  <div>
                    <div className="text-xs text-muted-foreground">Cooldown remaining</div>
                    <div className="font-mono font-bold text-foreground">
                      {formatCountdown(stats.emergencyTimeRemaining)}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
