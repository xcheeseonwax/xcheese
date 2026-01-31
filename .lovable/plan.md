

## Fix RPC Timeouts and Add Robust Endpoint Fallbacks

### Problem Identified

The page fails to load stats because:
1. **No timeout on fetch requests** - `wax.pink.gg` is timing out (as seen in console: `ERR_TIMED_OUT`)
2. Without a timeout, the browser waits ~30+ seconds before failing, making fallback logic useless
3. Some fetch functions (`fetchXCheeseBalance`, `fetchCheeseBalance`, `fetchUserUnstakes`) still only try the first endpoint

### Solution

Add a timeout wrapper to all RPC fetch calls (5 seconds) so the fallback endpoints are tried quickly when the primary fails.

### Summary of Changes

| File | Change |
|------|--------|
| `src/lib/xcheese.ts` | Add `fetchWithTimeout` helper, update all table fetcher functions to use timeouts and endpoint fallback |

---

### Technical Details

#### 1. Add timeout helper function (new, around line 190)

```typescript
// Fetch with timeout wrapper
async function fetchWithTimeout(
  url: string, 
  options: RequestInit, 
  timeoutMs: number = 5000
): Promise<Response> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);
  
  try {
    const response = await fetch(url, {
      ...options,
      signal: controller.signal,
    });
    return response;
  } finally {
    clearTimeout(timeoutId);
  }
}
```

#### 2. Update `fetchXCheeseConfig` (lines 194-227)

Replace `fetch` with `fetchWithTimeout`:

```typescript
export async function fetchXCheeseConfig(): Promise<XCheeseConfig | null> {
  const endpoints = XCHEESE_CONFIG.rpcEndpoints;
  
  for (const rpcUrl of endpoints) {
    try {
      const response = await fetchWithTimeout(
        `${rpcUrl}/v1/chain/get_table_rows`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            code: XCHEESE_CONFIG.contractAccount,
            scope: XCHEESE_CONFIG.contractAccount,
            table: 'config',
            limit: 1,
            json: true,
          }),
        },
        5000
      );
      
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

#### 3. Update `fetchUserUnstakes` (lines 229-252)

Add endpoint fallback loop and timeout:

```typescript
export async function fetchUserUnstakes(account: string): Promise<UnstakeRecord[]> {
  const endpoints = XCHEESE_CONFIG.rpcEndpoints;
  
  for (const rpcUrl of endpoints) {
    try {
      const response = await fetchWithTimeout(
        `${rpcUrl}/v1/chain/get_table_rows`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            code: XCHEESE_CONFIG.contractAccount,
            scope: account,
            table: 'unstakes',
            limit: 100,
            json: true,
          }),
        },
        5000
      );
      
      if (!response.ok) continue;
      
      const data = await response.json();
      return (data.rows || []) as UnstakeRecord[];
    } catch (error) {
      console.warn(`Failed to fetch unstakes from ${rpcUrl}:`, error);
      continue;
    }
  }
  
  console.error('Failed to fetch user unstakes from all endpoints');
  return [];
}
```

#### 4. Update `fetchXCheeseBalance` (lines 254-281)

Add endpoint fallback loop and timeout.

#### 5. Update `fetchCheeseBalance` (lines 283-315)

Add endpoint fallback loop and timeout.

#### 6. Update `fetchVoterInfo` (lines 454-491)

Add timeout to existing fallback logic.

---

### Why This Fixes The Issue

| Before | After |
|--------|-------|
| Requests hang for 30+ seconds before timing out | Requests timeout after 5 seconds |
| Only 2 functions have fallback logic | All table fetchers have fallback logic |
| Stats never load when first endpoint is down | Stats load from working endpoint within seconds |
| Vote timer stuck on "Loading..." | Timer displays correctly |

