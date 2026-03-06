

# Security Audit: xCHEESE Contract

## BUG 1 — CRITICAL: Missing closing brace in deposit handler

**Location:** `contracts/xcheese/xcheese.cpp`, lines 88-105

The `else` block (normal 70/30 split path, line 68) is **never closed**. The closing `}` on line 88 belongs to `if (faucet_amount.amount > 0)`. This means:

- `config.set()` (line 90)
- `issue_xcheese()` (line 93)
- The burn transfer (lines 96-104)

...are all **inside the else block**. During emergency mode (when `cfg.emergency_unstake_pending == true`), the code takes the `if` branch at line 62, updates `cfg` in memory, but then **skips** `config.set`, `issue_xcheese`, and the burn.

**Impact:** During emergency mode, a user sends CHEESE with memo "stake" and:
- Their CHEESE is received by the contract (gone from their wallet)
- `cfg` is updated in memory but **never persisted** — state changes are lost
- xCHEESE is **never minted** to the user — they lose their deposit entirely
- The burn fee is never sent — CHEESE sits in the contract untracked

This is a **funds-loss bug**. Any deposit during emergency mode silently fails.

**Fix:** Add the missing `}` to close the else block before `config.set`:

```text
Current (broken):
    if (faucet_amount.amount > 0) {
        stake_to_faucet(faucet_amount);
    }
                                     <-- missing }
config.set(cfg, get_self());

Fixed:
    if (faucet_amount.amount > 0) {
        stake_to_faucet(faucet_amount);
    }
}                                    <-- closes else block

config.set(cfg, get_self());
```

---

## BUG 2 — HIGH: State overwrite in processemerg

**Location:** `contracts/xcheese/xcheese.cpp`, lines 319-358

`processemerg` does this sequence:

1. Reads `cfg` from singleton (line 324)
2. Sends inline `refund` action to `cheesecheese` (line 333)
3. The refund triggers a CHEESE transfer back to this contract
4. `on_cheese_transfer` fires (line 106-110), reads the singleton, adds to `liquid_reserve`, calls `config.set()`
5. Back in `processemerg`, it continues using the **stale** `cfg` from step 1
6. Calls `config.set()` on line 358, **overwriting** the liquid_reserve update from step 4

**Impact:** The refund CHEESE arrives in the contract's token balance, but `liquid_reserve` doesn't reflect it. The singleton thinks the contract has less liquidity than it actually does. This creates a phantom deficit — claims may fail with "Insufficient liquidity" even though the CHEESE is sitting in the contract.

**Fix:** Restructure `processemerg` to re-read the singleton after the refund inline action completes. On EOSIO, inline actions execute within the same transaction but the singleton write from the notification handler will persist. The simplest fix is to split into two steps:
- `processemerg` only calls `refund` and clears the emergency flag
- The re-stake logic moves into the `on_cheese_transfer` handler (the `from == STAKING_CONTRACT` branch), where it executes with the correct state after the refund lands

---

## Other observations (not bugs, but worth noting)

**claimunstake during emergency:** Not blocked. Existing pending claims with elapsed cooldowns can still be claimed if `liquid_reserve` covers them. This seems intentional and correct — these users already "paid" their fees and had their xCHEESE burned.

**Instant unstake doesn't reserve for pending claims:** The liquid check (`cfg.liquid_reserve >= full_cheese_value`) doesn't subtract `pending_unstake_total`. A large instant unstake could drain liquidity below what's owed to pending claimants, triggering an emergency. This is handled by `check_and_rebalance` running afterward, so it's not a vulnerability — just aggressive design.

**No integer overflow protection on int128_t casts:** The ratio calculations use `int128_t` which is safe for the expected ranges (max supply 100B at 4 decimals = 10^15, well within int128 range). Not a concern.

---

## Summary of required fixes

| # | Severity | Issue | Location |
|---|----------|-------|----------|
| 1 | **CRITICAL** | Missing `}` — deposits during emergency lose user funds | Line 88 |
| 2 | **HIGH** | `processemerg` overwrites refund state update | Lines 319-358 |

Both fixes are straightforward. Bug 1 is a single character. Bug 2 requires moving the re-stake logic to the transfer notification handler.

