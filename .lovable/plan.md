

## Fix Vote Reward Cooldown Timer Using Correct WAX Table Field

### Problem

The current implementation uses `last_stake` (a Unix timestamp in seconds) to calculate the vote reward cooldown. However, this is incorrect - the WAX blockchain uses `unpaid_voteshare_last_updated` (an ISO timestamp string) to track when vote rewards were last claimed or updated.

### How It Actually Works

The WAX voters table has this structure for vote reward timing:
- `unpaid_voteshare_last_updated`: ISO timestamp string (e.g., `"2026-01-30T14:30:00"`) - This is what determines when the next claim is available
- The cooldown is 24 hours from this timestamp
- This matches what WAX block explorers show for claim cooldowns

### Summary of Changes

| File | Change |
|------|--------|
| `src/lib/xcheese.ts` | Update `VoterInfo` interface to include `unpaid_voteshare_last_updated`, fix `canClaimVoteRewards()` and `getSecondsUntilVoteRewardsClaimable()` to use this field |

---

### Technical Details

#### Update `src/lib/xcheese.ts`

**1. Update VoterInfo interface (lines 429-441):**

```typescript
export interface VoterInfo {
  owner: string;
  proxy: string;
  producers: string[];
  staked: number;
  last_stake: number; // Unix timestamp (seconds) - for staking, not vote claims
  last_vote_weight: string;
  proxied_vote_weight: string;
  is_proxy: number;
  flags1: number;
  reserved2: number;
  reserved3: string;
  // Vote reward fields
  unpaid_voteshare: string;
  unpaid_voteshare_last_updated: string; // ISO timestamp for vote reward cooldown
  unpaid_voteshare_change_rate: string;
}
```

**2. Update `canClaimVoteRewards()` (lines 482-488):**

```typescript
export function canClaimVoteRewards(voterInfo: VoterInfo | null): boolean {
  if (!voterInfo || !voterInfo.unpaid_voteshare_last_updated) return false;
  
  // Parse the ISO timestamp and add 24 hours
  const lastUpdate = new Date(voterInfo.unpaid_voteshare_last_updated + 'Z').getTime();
  const cooldownEnd = lastUpdate + 86400000; // 24 hours in milliseconds
  const now = Date.now();
  
  return now >= cooldownEnd;
}
```

**3. Update `getSecondsUntilVoteRewardsClaimable()` (lines 491-498):**

```typescript
export function getSecondsUntilVoteRewardsClaimable(voterInfo: VoterInfo | null): number {
  if (!voterInfo || !voterInfo.unpaid_voteshare_last_updated) return 0;
  
  // Parse the ISO timestamp and add 24 hours
  const lastUpdate = new Date(voterInfo.unpaid_voteshare_last_updated + 'Z').getTime();
  const cooldownEnd = lastUpdate + 86400000; // 24 hours in milliseconds
  const now = Date.now();
  
  return Math.max(0, Math.floor((cooldownEnd - now) / 1000));
}
```

---

### Key Differences from Current Implementation

| Aspect | Current (Wrong) | Fixed |
|--------|----------------|-------|
| Field used | `last_stake` (seconds) | `unpaid_voteshare_last_updated` (ISO string) |
| Timestamp format | Unix seconds | ISO string like `"2026-01-30T14:30:00"` |
| Time math | `last_stake + 86400` seconds | `new Date(timestamp + 'Z').getTime() + 86400000` ms |
| When it updates | On stake/unstake | On vote reward claim (`claimgbmvote`) |

---

### Why This Matters

- `last_stake` updates when the account stakes or unstakes WAX - not relevant to vote reward claiming
- `unpaid_voteshare_last_updated` updates when `claimgbmvote` is called - this is the correct cooldown timer
- The 24-hour cooldown is enforced by the WAX system contract based on `unpaid_voteshare_last_updated`

### No Changes Needed

- `useVoteRewardStatus.ts` - Works correctly, just calls the updated functions
- `XCheese.tsx` - Already displays countdown using `formatCountdown(voteRewardStatus.secondsUntilClaimable)`

