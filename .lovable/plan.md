

## Fix Page Loading - Correct Contract Account Name and Add Endpoint Fallbacks

### Problem Identified

The page shows no stats because API calls are failing with this error:
```
Could not convert lower_bound string 'xcheeseliqstk' to any of the following: uint64_t, valid name
```

**Root cause**: The contract account name `xcheeseliqstk` has **13 characters**, but WAX account names can only be **12 characters or less**. The correct name is `xcheeseliqst`.

Additionally, the `fetchXCheeseConfig` function only tries one endpoint and doesn't retry on failure, unlike `fetchVoterInfo` which has proper fallback logic.

### Summary of Changes

| File | Change |
|------|--------|
| `src/lib/xcheese.ts` | Fix contract account name from `xcheeseliqstk` to `xcheeseliqst`, add endpoint retry logic to `fetchXCheeseConfig` |

---

### Technical Details

#### 1. Fix Contract Account Name (line 10)

Change:
```typescript
contractAccount: 'xcheeseliqstk', // 13 chars - INVALID
```

To:
```typescript
contractAccount: 'xcheeseliqst', // 12 chars - VALID
```

#### 2. Add Endpoint Fallback to `fetchXCheeseConfig` (lines 194-220)

Update the function to try multiple endpoints like `fetchVoterInfo` does:

```typescript
export async function fetchXCheeseConfig(): Promise<XCheeseConfig | null> {
  const endpoints = XCHEESE_CONFIG.rpcEndpoints;
  
  for (const rpcUrl of endpoints) {
    try {
      const response = await fetch(`${rpcUrl}/v1/chain/get_table_rows`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          code: XCHEESE_CONFIG.contractAccount,
          scope: XCHEESE_CONFIG.contractAccount,
          table: 'config',
          limit: 1,
          json: true,
        }),
      });
      
      if (!response.ok) continue;
      
      const data = await response.json();
      
      if (data.rows && data.rows.length > 0) {
        return data.rows[0] as XCheeseConfig;
      }
      return null;
    } catch (error) {
      console.warn(`Failed to fetch xCHEESE config from ${rpcUrl}:`, error);
      continue;
    }
  }
  
  console.error('Failed to fetch xCHEESE config from all endpoints');
  return null;
}
```

---

### Why This Fixes The Issue

| Before | After |
|--------|-------|
| Invalid 13-char account name causes all API calls to fail | Valid 12-char account name works correctly |
| Config fetch only tries one endpoint | Config fetch retries across 4 endpoints |
| Stats show loading forever | Stats load successfully |
| Vote reward timer fails | Timer displays correctly |

