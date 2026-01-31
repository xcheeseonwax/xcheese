

## Rename "Claim Now" to "Increase Backing" with Vote Reward Claimability Check

### Overview

This change will:
1. Rename the "Claim Now" button to "Increase Backing"
2. Update the UI text to reflect this is about claiming vote rewards and adding to backing
3. Add a fetcher function to check if vote rewards are claimable for `xcheeseliqstk`
4. Create a React hook to track vote reward claimability in real-time
5. Disable the button when rewards are not yet claimable (show countdown)

### How WAX Vote Rewards Work

The WAX blockchain tracks voter information in the `eosio` contract's `voters` table. When an account stakes WAX or votes for block producers, a `last_stake` timestamp is recorded. The `claimgbmvote` action can only be called 24 hours after this timestamp. This means:

- If `xcheeseliqstk` staked or voted less than 24 hours ago, rewards cannot be claimed
- If 24+ hours have passed since `last_stake`, rewards are claimable
- After calling `claimgbmvote`, the timer resets based on the next stake/vote action

### Summary of Changes

| File | Change |
|------|--------|
| `src/lib/xcheese.ts` | Add `VoterInfo` interface, `fetchVoterInfo()`, and `canClaimVoteRewards()` functions |
| `src/hooks/useVoteRewardStatus.ts` | New hook to track vote reward claimability with countdown |
| `src/pages/XCheese.tsx` | Update button text, use new hook, show countdown when not claimable |

---

### Technical Details

#### 1. Add Vote Reward Checking to `src/lib/xcheese.ts`

Add new types and functions:

```typescript
// WAX system contract voter info
export interface VoterInfo {
  owner: string;
  proxy: string;
  producers: string[];
  staked: number;
  last_stake: number; // Unix timestamp (seconds)
  last_vote_weight: string;
  proxied_vote_weight: string;
  is_proxy: number;
  flags1: number;
  reserved2: number;
  reserved3: string;
}

// Fetch voter info from eosio voters table
export async function fetchVoterInfo(
  account: string,
  rpcUrl: string = XCHEESE_CONFIG.rpcEndpoints[0]
): Promise<VoterInfo | null> {
  try {
    const response = await fetch(`${rpcUrl}/v1/chain/get_table_rows`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        code: 'eosio',
        scope: 'eosio',
        table: 'voters',
        lower_bound: account,
        upper_bound: account,
        limit: 1,
        json: true,
      }),
    });
    
    const data = await response.json();
    
    if (data.rows && data.rows.length > 0 && data.rows[0].owner === account) {
      return data.rows[0] as VoterInfo;
    }
    return null;
  } catch (error) {
    console.error('Failed to fetch voter info:', error);
    return null;
  }
}

// Check if vote rewards can be claimed (24h after last_stake)
export function canClaimVoteRewards(voterInfo: VoterInfo | null): boolean {
  if (!voterInfo) return false;
  
  const now = Math.floor(Date.now() / 1000);
  const cooldownEnd = voterInfo.last_stake + 86400; // 24 hours in seconds
  
  return now >= cooldownEnd;
}

// Get seconds until vote rewards are claimable
export function getSecondsUntilVoteRewardsClaimable(voterInfo: VoterInfo | null): number {
  if (!voterInfo) return 0;
  
  const now = Math.floor(Date.now() / 1000);
  const cooldownEnd = voterInfo.last_stake + 86400;
  
  return Math.max(0, cooldownEnd - now);
}
```

Also add the contract account constant:

```typescript
export const XCHEESE_CONFIG = {
  // Contract account
  contractAccount: 'xcheeseliqstk', // Updated from placeholder
  // ... rest stays the same
};
```

#### 2. Create New Hook `src/hooks/useVoteRewardStatus.ts`

```typescript
import { useState, useEffect, useCallback } from 'react';
import {
  VoterInfo,
  fetchVoterInfo,
  canClaimVoteRewards,
  getSecondsUntilVoteRewardsClaimable,
  XCHEESE_CONFIG,
} from '@/lib/xcheese';

export interface VoteRewardStatus {
  voterInfo: VoterInfo | null;
  canClaim: boolean;
  secondsUntilClaimable: number;
  isLoading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
}

export function useVoteRewardStatus(refreshInterval: number = 30000): VoteRewardStatus {
  const [voterInfo, setVoterInfo] = useState<VoterInfo | null>(null);
  const [secondsUntilClaimable, setSecondsUntilClaimable] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    try {
      setError(null);
      const data = await fetchVoterInfo(XCHEESE_CONFIG.contractAccount);
      setVoterInfo(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch voter info');
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Initial fetch and refresh interval
  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, refreshInterval);
    return () => clearInterval(interval);
  }, [fetchData, refreshInterval]);

  // Update countdown every second
  useEffect(() => {
    const updateCountdown = () => {
      setSecondsUntilClaimable(getSecondsUntilVoteRewardsClaimable(voterInfo));
    };
    
    updateCountdown();
    const interval = setInterval(updateCountdown, 1000);
    return () => clearInterval(interval);
  }, [voterInfo]);

  return {
    voterInfo,
    canClaim: canClaimVoteRewards(voterInfo),
    secondsUntilClaimable,
    isLoading,
    error,
    refetch: fetchData,
  };
}
```

#### 3. Update `src/pages/XCheese.tsx`

Import the new hook and update the UI:

```typescript
import { useVoteRewardStatus } from '@/hooks/useVoteRewardStatus';
import { formatCountdown } from '@/lib/xcheese';
import { TrendingUp, Clock } from 'lucide-react'; // Add Clock icon

const XCheese = () => {
  // ... existing code
  
  // Add vote reward status
  const voteRewardStatus = useVoteRewardStatus();
  
  // Update the Card section (around line 115-152):
  <Card className="max-w-2xl mx-auto bg-gradient-card border-primary/20 hover:border-primary/40 transition-all overflow-hidden relative">
    <div className="absolute inset-0 bg-gradient-glow opacity-30" />
    <CardContent className="pt-6 relative">
      <div className="flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="p-3 rounded-xl bg-primary/20 border border-primary/30 shadow-glow-sm">
            <TrendingUp className="h-6 w-6 text-primary" />
          </div>
          <div>
            <h3 className="font-display font-semibold text-lg">
              Increase Backing for Everyone
            </h3>
            <p className="text-sm text-muted-foreground">
              {voteRewardStatus.canClaim 
                ? "Claims WAX vote rewards → Buys CHEESE on Alcor → Adds to backing"
                : `Vote rewards claimable in ${formatCountdown(voteRewardStatus.secondsUntilClaimable)}`
              }
            </p>
          </div>
        </div>
        
        <Button
          variant="hero"
          size="lg"
          onClick={handleClaimYield}
          disabled={isClaimingYield || !voteRewardStatus.canClaim}
          className="min-w-[180px]"
        >
          {isClaimingYield ? (
            'Processing...'
          ) : voteRewardStatus.canClaim ? (
            <>
              <TrendingUp className="h-5 w-5 mr-2" />
              Increase Backing
            </>
          ) : (
            <>
              <Clock className="h-5 w-5 mr-2" />
              {formatCountdown(voteRewardStatus.secondsUntilClaimable)}
            </>
          )}
        </Button>
      </div>
    </CardContent>
  </Card>
};
```

Also update the Key Features card to mention the 24-hour cooldown:

```typescript
<li className="flex items-start gap-3">
  <span className="w-2 h-2 mt-1.5 rounded-full bg-primary shrink-0" />
  <span>Public increase backing action - anyone can trigger after 24h cooldown</span>
</li>
```

---

### Behavior Summary

| State | Button Text | Button State | Subtitle |
|-------|-------------|--------------|----------|
| Loading | Countdown | Disabled | Loading... |
| Can claim (24h+ since last stake/vote) | "Increase Backing" | Enabled | "Claims WAX vote rewards → Buys CHEESE..." |
| Cannot claim (within 24h) | Countdown (e.g., "18h 42m 15s") | Disabled | "Vote rewards claimable in 18h 42m 15s" |
| Processing transaction | "Processing..." | Disabled | Same as current state |

---

### Additional Notes

- The contract account name is updated from `xcheesewaxxx` placeholder to `xcheeseliqstk`
- The voter info is fetched from the `eosio` system contract's `voters` table
- The countdown updates every second for a live timer effect
- The data refreshes every 30 seconds to catch any changes from external stake/vote actions

