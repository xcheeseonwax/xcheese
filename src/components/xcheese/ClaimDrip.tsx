import { Button } from '@/components/ui/button';
import { RefreshCw } from 'lucide-react';

interface ClaimDripProps {
  onClaimDrip: () => void;
  isClaiming: boolean;
}

export const ClaimDrip = ({ onClaimDrip, isClaiming }: ClaimDripProps) => {
  return (
    <div className="w-full bg-card/60 backdrop-blur border border-primary/10 rounded-xl p-5">
      <div className="flex items-center justify-between gap-4">
        <div className="space-y-1 min-w-0">
          <h3 className="text-xs font-semibold tracking-widest text-muted-foreground uppercase">
            Cheese Drip
          </h3>
          <p className="text-xs text-muted-foreground">
            Compound pending drip rewards into the backing pool
          </p>
        </div>
        <Button
          size="sm"
          onClick={onClaimDrip}
          disabled={isClaiming}
          className="shrink-0 font-mono tracking-wider"
        >
          {isClaiming ? (
            <RefreshCw className="w-4 h-4 animate-spin mr-1.5" />
          ) : (
            <RefreshCw className="w-4 h-4 mr-1.5" />
          )}
          {isClaiming ? 'CLAIMING...' : 'CLAIM DRIP'}
        </Button>
      </div>
    </div>
  );
};
