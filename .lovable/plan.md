

# Add `claimfaucet` Action (Internal Only, Cron at 00:15 UTC)

## Overview

Add an internal `claimfaucet` action to the xCHEESE contract that claims daily faucet rewards from `cheesefaucet`. Only callable by the contract itself (`require_auth(get_self())`). A Supabase Edge Function triggered by `pg_cron` at 00:15 UTC daily will invoke it.

## Changes

### 1. `contracts/xcheese/xcheese.hpp`

- Add constants:
  ```cpp
  static constexpr name FAUCET_CONTRACT = "cheesefaucet"_n;
  static constexpr uint64_t FAUCET_TOKEN_ID = 2;
  ```
- Add action declaration:
  ```cpp
  [[eosio::action]]
  void claimfaucet();
  ```

### 2. `contracts/xcheese/xcheese.cpp`

Add action (contract-auth only):

```cpp
void xcheese_contract::claimfaucet() {
    require_auth(get_self());

    config_table config(get_self(), get_self().value);
    check(config.exists(), "Contract not initialized");

    action(
        permission_level{get_self(), "active"_n},
        FAUCET_CONTRACT,
        "claim"_n,
        std::make_tuple(FAUCET_TOKEN_ID, get_self())
    ).send();
    // Incoming CHEESE auto-compounds via on_cheese_transfer
}
```

### 3. `src/lib/xcheese.ts`

Add `buildClaimFaucetAction` helper and `FAUCET_TOKEN_ID` constant for the bot.

### 4. Frontend / Docs

- Update `README.md` to document the daily 00:15 UTC faucet claim.
- Update About page to mention automated daily compounding at 00:15 UTC.

### 5. Supabase Cron (future deployment step)

Once deployed, set up a Supabase Edge Function + `pg_cron` job scheduled at `15 0 * * *` (00:15 UTC daily) that signs and submits the `claimfaucet` transaction. This requires the bot to have a custom permission on the contract account — setup details documented in README.

