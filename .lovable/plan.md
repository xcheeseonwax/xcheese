

## Remove WAX/ClaimYield + Add WaxDAO Escrow Claim to Contract + Clean Up Frontend

Replace the WAX vote rewards system (`claimyield`) with a WaxDAO escrow-based inflation drip. The escrow claim will be piggybacked onto a simplified public action. Frontend removes the "Increase Backing" card and related code.

### Smart Contract Changes

**`contracts/xcheese/xcheese.hpp`**
- Remove constants: `WAX_SYMBOL`, `WAX_CONTRACT`, `ALCOR_CONTRACT`, `SYSTEM_CONTRACT`
- Remove `alcor_pool_id` from `config_s`
- Add `escrow_key` (uint64_t, default 0) to `config_s` for WaxDAO escrow record ID
- Add `WAXDAO_ESCROW` constant: `"waxdaoescrow"_n`
- Remove `claimyield()` action declaration
- Remove `on_wax_transfer()` notification handler
- Remove `get_wax_balance()` private helper
- Rename/replace `claimyield` with a new public action `claimescrow()` that calls `waxdaoescrow::claim` if `escrow_key > 0`
- Update `init()` to accept `escrow_key` instead of `alcor_pool_id`

**`contracts/xcheese/xcheese.cpp`**
- Remove entire `claimyield()` implementation (WAX claim + Alcor swap logic)
- Remove entire `on_wax_transfer()` handler
- Remove `get_wax_balance()` helper
- Update `init()` to store `escrow_key` instead of `alcor_pool_id`
- Add new `claimescrow()` action:
  ```text
  void claimescrow() {
      // PUBLIC - anyone can call
      config_table config(get_self(), get_self().value);
      check(config.exists(), "Contract not initialized");
      auto cfg = config.get();
      check(cfg.escrow_key > 0, "No escrow configured");

      action(
          permission_level{get_self(), "active"_n},
          WAXDAO_ESCROW,
          "claim"_n,
          std::make_tuple(get_self(), cfg.escrow_key)
      ).send();
      // Incoming CHEESE will auto-compound via on_cheese_transfer
  }
  ```

### Frontend Changes

**`src/lib/xcheese.ts`**
- Remove `alcorPoolId` from `XCHEESE_CONFIG`
- Remove `alcor_pool_id` from `XCheeseConfig` interface
- Remove `buildClaimYieldAction` function
- Remove `VoterInfo` interface, `fetchVoterInfo`, `canClaimVoteRewards`, `getSecondsUntilVoteRewardsClaimable` functions
- Remove `waxContract` from config

**`src/hooks/useVoteRewardStatus.ts`**
- Delete this file entirely

**`src/pages/XCheese.tsx`**
- Remove import of `useVoteRewardStatus`
- Remove `voteRewardStatus` hook usage
- Remove `isClaimingYield` state and `handleIncreaseBacking` handler
- Remove the entire "Increase Backing" card (lines 123-162)
- Remove unused imports (`TrendingUp`, `Clock`)

**`src/pages/Index.tsx`**
- No changes needed -- the "Triple Yield" card already references faucet rewards, donations, and fees (no WAX vote reward mentions)

### What Stays the Same
- All staking/unstaking logic (standard + instant) unchanged
- Exchange rate calculations unchanged
- Emergency processing unchanged
- The `on_cheese_transfer` handler still auto-compounds any incoming CHEESE with no memo (this is how escrow drip payments compound)

### Deployment Notes
- After deploying the updated contract, call `init(escrow_key)` with the WaxDAO escrow record ID
- The CHEESE protocol sets up the escrow on waxdao.io/escrow pointing to `xcheeseliqst`
- The `claimescrow` action signature needs verification against the actual `waxdaoescrow` ABI before deployment
- Later: add Supabase Edge Function + pg_cron to call `claimescrow` hourly for full automation

