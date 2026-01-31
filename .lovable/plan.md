

## Separate xCHEESE Token Contract from Staking Contract

### Overview

Refactor the architecture to use two separate contracts:
1. **`xcheestoken`** - Standard eosio.token for xCHEESE (tradeable on DEXs)
2. **`xcheeseliqst`** - Liquid staking protocol (issues/retires via token contract)

This makes xCHEESE fully transferable and tradeable on Alcor and other WAX DEXs.

### Architecture Comparison

| Aspect | Current (Single Contract) | New (Separated) |
|--------|---------------------------|-----------------|
| xCHEESE transfers | Not possible | Full eosio.token support |
| DEX trading | Not possible | Tradeable on Alcor |
| Contract complexity | All-in-one | Clear separation of concerns |
| Token issuance | Internal functions | Inline actions to token contract |

### New File Structure

```text
contracts/
├── xcheestoken/          # NEW - Token contract
│   ├── xcheestoken.hpp
│   ├── xcheestoken.cpp
│   └── Makefile
└── xcheese/              # MODIFIED - Staking only
    ├── xcheese.hpp
    ├── xcheese.cpp
    └── Makefile
```

### Summary of Changes

| File | Action | Description |
|------|--------|-------------|
| `contracts/xcheestoken/xcheestoken.hpp` | Create | Standard eosio.token header for xCHEESE |
| `contracts/xcheestoken/xcheestoken.cpp` | Create | Token implementation with create, issue, retire, transfer |
| `contracts/xcheestoken/Makefile` | Create | Build configuration for token contract |
| `contracts/xcheese/xcheese.hpp` | Modify | Remove internal token tables, add token contract reference |
| `contracts/xcheese/xcheese.cpp` | Modify | Replace mint/burn with inline actions to token contract |
| `src/lib/xcheese.ts` | Modify | Add token contract account, update balance fetcher |

---

### Technical Details

#### 1. New Token Contract (`xcheestoken`)

Standard eosio.token implementation with:

```cpp
// xcheestoken.hpp
class [[eosio::contract("xcheestoken")]] xcheestoken : public contract {
public:
    // Standard token actions
    [[eosio::action]] void create(name issuer, asset maximum_supply);
    [[eosio::action]] void issue(name to, asset quantity, string memo);
    [[eosio::action]] void retire(asset quantity, string memo);
    [[eosio::action]] void transfer(name from, name to, asset quantity, string memo);
    [[eosio::action]] void open(name owner, symbol symbol, name ram_payer);
    [[eosio::action]] void close(name owner, symbol symbol);
    
    // Standard tables: accounts, stat
};
```

**Deployment**: Deploy to `xcheestoken` account with `xcheeseliqst` as the issuer.

#### 2. Modified Staking Contract (`xcheeseliqst`)

Remove embedded token logic and use inline actions:

```cpp
// In xcheese.hpp - Add token contract constant
static constexpr name XCHEESE_TOKEN_CONTRACT = "xcheestoken"_n;

// Remove these internal tables/functions:
// - accounts_table (now in token contract)
// - stats_table (now in token contract)
// - mint_xcheese(), burn_xcheese()
// - add_balance(), sub_balance()
```

```cpp
// In xcheese.cpp - Replace mint with issue action
void xcheese_contract::issue_xcheese(name to, asset amount) {
    action(
        permission_level{get_self(), "active"_n},
        XCHEESE_TOKEN_CONTRACT,
        "issue"_n,
        std::make_tuple(to, amount, string("xCHEESE staking reward"))
    ).send();
}

// Replace burn with retire action (requires transfer first)
void xcheese_contract::retire_xcheese(name from, asset amount) {
    // Token contract retire action burns from issuer's balance
    action(
        permission_level{get_self(), "active"_n},
        XCHEESE_TOKEN_CONTRACT,
        "retire"_n,
        std::make_tuple(amount, string("xCHEESE unstake burn"))
    ).send();
}
```

**Unstaking Flow Change**: Users must now transfer xCHEESE to the staking contract before it can be retired:

```cpp
// Handle incoming xCHEESE for unstaking
[[eosio::on_notify("xcheestoken::transfer")]]
void on_xcheese_transfer(name from, name to, asset quantity, string memo);
```

#### 3. Frontend Updates (`src/lib/xcheese.ts`)

```typescript
export const XCHEESE_CONFIG = {
  contractAccount: 'xcheeseliqst',      // Staking contract
  tokenContract: 'xcheestoken',          // NEW - Token contract
  cheeseContract: 'cheeseburger',
  // ... rest unchanged
};

// Update fetchXCheeseBalance to query token contract
export async function fetchXCheeseBalance(account: string): Promise<number> {
  // Query from xcheestoken instead of xcheeseliqst
  const response = await fetchWithTimeout(
    `${rpcUrl}/v1/chain/get_table_rows`,
    {
      code: XCHEESE_CONFIG.tokenContract,  // Changed
      scope: account,
      table: 'accounts',
      // ...
    }
  );
}
```

---

### Deployment Sequence

1. Deploy `xcheestoken` to a new WAX account
2. Call `xcheestoken::create` with `xcheeseliqst` as issuer
3. Deploy updated `xcheeseliqst` contract
4. Grant `eosio.code` permission for staking contract to issue/retire tokens
5. Update frontend `tokenContract` config

---

### User Flow Changes

**Staking** (unchanged for user):
- User sends CHEESE to `xcheeseliqst` with memo "stake"
- Contract issues xCHEESE to user via token contract

**Unstaking** (new step for user):
- User transfers xCHEESE to `xcheeseliqst` with memo "unstake" 
- Contract retires xCHEESE and starts 72h cooldown
- User claims CHEESE after cooldown

**Trading** (new capability):
- Users can now transfer xCHEESE to any account
- xCHEESE can be listed and traded on Alcor DEX

