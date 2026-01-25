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
    <Card className="bg-destructive/10 border-destructive animate-pulse-glow">
      <CardContent className="pt-6">
        <div className="flex items-start gap-4">
          <div className="p-3 rounded-full bg-destructive/20">
            <AlertTriangle className="h-6 w-6 text-destructive" />
          </div>
          
          <div className="flex-1">
            <h3 className="font-semibold text-lg text-destructive">
              Emergency Liquidity Mode Active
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
                <div className="flex items-center gap-2 text-muted-foreground">
                  <Clock className="h-5 w-5" />
                  <span>
                    Cooldown: <span className="font-mono font-bold text-foreground">
                      {formatCountdown(stats.emergencyTimeRemaining)}
                    </span>
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
