import { Button } from '@/components/ui/button';
import { RefreshCw, Clock } from 'lucide-react';
import { useClaimCooldown } from '@/hooks/useClaimCooldown';

interface ClaimRewardsProps {
  onClaimRewards: () => void;
  isClaiming: boolean;
}

export const ClaimRewards = ({ onClaimRewards, isClaiming }: ClaimRewardsProps) => {
  const { canClaim, formattedCountdown, isLoading } = useClaimCooldown();
  const isDisabled = isClaiming || !canClaim || isLoading;

  return (
    <div className="w-full bg-card/60 backdrop-blur border border-primary/10 rounded-xl p-5">
      <div className="flex items-center justify-between gap-4">
        <div className="space-y-1 min-w-0">
          <h3 className="text-xs font-semibold tracking-widest text-muted-foreground uppercase">
            Vote Rewards
          </h3>
          <p className="text-xs text-muted-foreground">
            Claim WAX vote rewards for later conversion to CHEESE backing
          </p>
          {!canClaim && !isLoading && (
            <p className="text-[10px] text-muted-foreground flex items-center gap-1">
              <Clock className="w-3 h-3" />
              Next claim in: {formattedCountdown}
            </p>
          )}
          {canClaim && !isLoading && (
            <p className="text-[10px] text-primary font-medium">Ready!</p>
          )}
        </div>
        <Button
          size="sm"
          onClick={onClaimRewards}
          disabled={isDisabled}
          className="shrink-0 font-mono tracking-wider"
        >
          {isClaiming ? (
            <RefreshCw className="w-4 h-4 animate-spin mr-1.5" />
          ) : (
            <RefreshCw className="w-4 h-4 mr-1.5" />
          )}
          {isClaiming ? 'CLAIMING...' : 'CLAIM REWARDS'}
        </Button>
      </div>
    </div>
  );
};
