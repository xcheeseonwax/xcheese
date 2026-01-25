#include "xcheese.hpp"

namespace xcheese {

    // ============================================
    // INITIALIZATION
    // ============================================

    void xcheese_contract::init(uint64_t alcor_pool_id) {
        require_auth(get_self());
        
        config_table config(get_self(), get_self().value);
        
        check(!config.exists(), "Contract already initialized");
        
        config_s cfg;
        cfg.alcor_pool_id = alcor_pool_id;
        config.set(cfg, get_self());
        
        // Initialize token stats for XCHEESE
        stats_table stats(get_self(), XCHEESE_SYMBOL.code().raw());
        auto stat_itr = stats.find(XCHEESE_SYMBOL.code().raw());
        
        if (stat_itr == stats.end()) {
            stats.emplace(get_self(), [&](auto& s) {
                s.supply = asset(0, XCHEESE_SYMBOL);
                s.max_supply = asset(1000000000000000, XCHEESE_SYMBOL); // 100 billion max
                s.issuer = get_self();
            });
        }
    }

    // ============================================
    // TRANSFER NOTIFICATIONS
    // ============================================

    void xcheese_contract::on_cheese_transfer(name from, name to, asset quantity, string memo) {
        // Only process incoming transfers
        if (to != get_self() || from == get_self()) return;
        
        check(quantity.symbol == CHEESE_SYMBOL, "Invalid token symbol");
        check(quantity.amount > 0, "Amount must be positive");
        
        config_table config(get_self(), get_self().value);
        check(config.exists(), "Contract not initialized");
        auto cfg = config.get();
        
        if (memo == "stake") {
            // Mint xCHEESE to sender
            asset xcheese_to_mint = calculate_xcheese_for_cheese(quantity, cfg);
            check(xcheese_to_mint.amount > 0, "Amount too small to stake");
            
            // Split: 70% to faucet, 30% to liquid reserve
            int64_t to_faucet = (quantity.amount * FAUCET_PERCENT) / 100;
            int64_t to_reserve = quantity.amount - to_faucet;
            
            asset faucet_amount = asset(to_faucet, CHEESE_SYMBOL);
            asset reserve_amount = asset(to_reserve, CHEESE_SYMBOL);
            
            // Update state
            cfg.cheese_backing += quantity;
            cfg.liquid_reserve += reserve_amount;
            cfg.staked_to_faucet += faucet_amount;
            cfg.xcheese_supply += xcheese_to_mint;
            
            config.set(cfg, get_self());
            
            // Mint xCHEESE to user
            mint_xcheese(from, xcheese_to_mint);
            
            // Stake 70% to cheesecheese faucet
            if (faucet_amount.amount > 0) {
                stake_to_faucet(faucet_amount);
            }
        } else {
            // Compound: just add to backing (yield from faucet/swaps)
            cfg.cheese_backing += quantity;
            cfg.liquid_reserve += quantity;
            config.set(cfg, get_self());
        }
    }

    void xcheese_contract::on_wax_transfer(name from, name to, asset quantity, string memo) {
        // Only process incoming WAX (likely from vote rewards claim)
        if (to != get_self() || from == get_self()) return;
        if (quantity.symbol != WAX_SYMBOL) return;
        
        // WAX will be swapped on next claimyield call
    }

    // ============================================
    // UNSTAKE FLOW
    // ============================================

    void xcheese_contract::requestunstake(name user, asset xcheese_amount) {
        require_auth(user);
        
        check(xcheese_amount.symbol == XCHEESE_SYMBOL, "Invalid token symbol");
        check(xcheese_amount.amount > 0, "Amount must be positive");
        
        config_table config(get_self(), get_self().value);
        check(config.exists(), "Contract not initialized");
        auto cfg = config.get();
        
        // Calculate CHEESE owed at current ratio
        asset cheese_owed = calculate_cheese_for_xcheese(xcheese_amount, cfg);
        check(cheese_owed.amount > 0, "Amount too small to unstake");
        
        // Burn user's xCHEESE
        burn_xcheese(user, xcheese_amount);
        
        // Record unstake
        uint32_t now = current_time_point().sec_since_epoch();
        uint32_t available = now + COOLDOWN_SECONDS;
        
        unstakes_table unstakes(get_self(), user.value);
        unstakes.emplace(user, [&](auto& u) {
            u.id = unstakes.available_primary_key();
            u.xcheese_burned = xcheese_amount;
            u.cheese_owed = cheese_owed;
            u.request_time = now;
            u.available_time = available;
        });
        
        // Update state
        cfg.xcheese_supply -= xcheese_amount;
        cfg.cheese_backing -= cheese_owed;
        cfg.pending_unstake_total += cheese_owed;
        
        // Check if we need emergency unstake from faucet
        if (cfg.liquid_reserve < cfg.pending_unstake_total && !cfg.emergency_unstake_pending) {
            // Need to unstake from cheesecheese
            asset needed = cfg.pending_unstake_total - cfg.liquid_reserve;
            asset to_unstake = std::min(needed, cfg.staked_to_faucet);
            
            if (to_unstake.amount > 0) {
                unstake_from_faucet(to_unstake);
                cfg.emergency_unstake_pending = true;
                cfg.emergency_unstake_time = now;
                cfg.staked_to_faucet -= to_unstake;
            }
        }
        
        config.set(cfg, get_self());
    }

    void xcheese_contract::instantunstake(name user, asset xcheese_amount) {
        require_auth(user);
        
        check(xcheese_amount.symbol == XCHEESE_SYMBOL, "Invalid token symbol");
        check(xcheese_amount.amount > 0, "Amount must be positive");
        
        config_table config(get_self(), get_self().value);
        check(config.exists(), "Contract not initialized");
        auto cfg = config.get();
        
        // Calculate full CHEESE value at current ratio
        asset full_cheese_value = calculate_cheese_for_xcheese(xcheese_amount, cfg);
        check(full_cheese_value.amount > 0, "Amount too small to unstake");
        
        // Check if liquid reserve can cover the full value
        check(cfg.liquid_reserve >= full_cheese_value, 
              "Insufficient liquid reserve for instant unstake - use requestunstake instead");
        
        // Calculate 25% penalty
        int64_t penalty_amount = (full_cheese_value.amount * INSTANT_UNSTAKE_PENALTY_PERCENT) / 100;
        int64_t user_receives = full_cheese_value.amount - penalty_amount;
        
        asset penalty = asset(penalty_amount, CHEESE_SYMBOL);
        asset user_payout = asset(user_receives, CHEESE_SYMBOL);
        
        // Burn user's xCHEESE
        burn_xcheese(user, xcheese_amount);
        
        // Update state:
        // - Reduce xcheese_supply by burned amount
        // - Reduce cheese_backing ONLY by user_payout (penalty stays in backing)
        // - Reduce liquid_reserve by user_payout only (penalty stays in liquid reserve)
        // - Net effect: penalty increases backing ratio for remaining holders
        cfg.xcheese_supply -= xcheese_amount;
        cfg.cheese_backing -= user_payout;  // Penalty remains, increasing backing ratio
        cfg.liquid_reserve -= user_payout;  // Penalty stays in reserve
        
        config.set(cfg, get_self());
        
        // Transfer CHEESE to user (minus 25% penalty)
        action(
            permission_level{get_self(), "active"_n},
            CHEESE_CONTRACT,
            "transfer"_n,
            std::make_tuple(get_self(), user, user_payout, 
                          string("xCHEESE instant unstake (25% penalty applied)"))
        ).send();
    }

    void xcheese_contract::processemerg() {
        // PUBLIC - anyone can call
        
        config_table config(get_self(), get_self().value);
        check(config.exists(), "Contract not initialized");
        auto cfg = config.get();
        
        check(cfg.emergency_unstake_pending, "No emergency unstake pending");
        
        uint32_t now = current_time_point().sec_since_epoch();
        check(now >= cfg.emergency_unstake_time + COOLDOWN_SECONDS, 
              "Emergency cooldown not elapsed (72 hours)");
        
        // Claim from cheesecheese (funds will arrive via transfer notification)
        action(
            permission_level{get_self(), "active"_n},
            STAKING_CONTRACT,
            "claim"_n,
            std::make_tuple(get_self())
        ).send();
        
        // Re-stake surplus if any
        if (cfg.liquid_reserve > cfg.pending_unstake_total) {
            asset surplus = cfg.liquid_reserve - cfg.pending_unstake_total;
            
            // Split surplus: 70% back to faucet
            int64_t to_faucet = (surplus.amount * FAUCET_PERCENT) / 100;
            if (to_faucet > 0) {
                asset faucet_amount = asset(to_faucet, CHEESE_SYMBOL);
                stake_to_faucet(faucet_amount);
                cfg.liquid_reserve -= faucet_amount;
                cfg.staked_to_faucet += faucet_amount;
            }
        }
        
        // Clear emergency flag
        cfg.emergency_unstake_pending = false;
        cfg.emergency_unstake_time = 0;
        
        config.set(cfg, get_self());
    }

    void xcheese_contract::claimunstake(name user, uint64_t unstake_id) {
        require_auth(user);
        
        config_table config(get_self(), get_self().value);
        check(config.exists(), "Contract not initialized");
        auto cfg = config.get();
        
        unstakes_table unstakes(get_self(), user.value);
        auto unstake_itr = unstakes.find(unstake_id);
        check(unstake_itr != unstakes.end(), "Unstake record not found");
        
        uint32_t now = current_time_point().sec_since_epoch();
        check(now >= unstake_itr->available_time, "Cooldown not elapsed (72 hours)");
        
        asset cheese_owed = unstake_itr->cheese_owed;
        
        check(cfg.liquid_reserve >= cheese_owed, "Insufficient liquidity - try processemerg");
        
        // Update state
        cfg.liquid_reserve -= cheese_owed;
        cfg.pending_unstake_total -= cheese_owed;
        config.set(cfg, get_self());
        
        // Remove unstake record
        unstakes.erase(unstake_itr);
        
        // Transfer CHEESE to user
        action(
            permission_level{get_self(), "active"_n},
            CHEESE_CONTRACT,
            "transfer"_n,
            std::make_tuple(get_self(), user, cheese_owed, string("xCHEESE unstake claim"))
        ).send();
    }

    // ============================================
    // YIELD AUTOMATION (PUBLIC)
    // ============================================

    void xcheese_contract::claimyield() {
        // PUBLIC - anyone can call to automate yield
        
        config_table config(get_self(), get_self().value);
        check(config.exists(), "Contract not initialized");
        auto cfg = config.get();
        
        uint32_t now = current_time_point().sec_since_epoch();
        
        // ========================================
        // STEP 1: Claim CHEESE from cheesefaucet
        // ========================================
        // Only if: new UTC day AND minimum stake requirement met
        
        uint32_t current_day = get_utc_day(now);
        uint32_t last_claim_day = get_utc_day(cfg.last_faucet_claim);
        
        if (current_day > last_claim_day && cfg.staked_to_faucet.amount >= MIN_FAUCET_STAKE) {
            action(
                permission_level{get_self(), "active"_n},
                FAUCET_CONTRACT,
                "claim"_n,
                std::make_tuple(get_self())
            ).send();
            
            cfg.last_faucet_claim = now;
        }
        
        // ========================================
        // STEP 2: Claim WAX vote rewards
        // ========================================
        
        action(
            permission_level{get_self(), "active"_n},
            SYSTEM_CONTRACT,
            "claimgbmvote"_n,
            std::make_tuple(get_self())
        ).send();
        
        // ========================================
        // STEP 3: Swap WAX -> CHEESE via Alcor V2
        // ========================================
        
        asset wax_balance = get_wax_balance();
        
        if (wax_balance.amount > 0 && cfg.alcor_pool_id > 0) {
            // Build Alcor V2 swap memo: swapexactin#POOL_ID#RECIPIENT#MIN_OUT#0
            string memo = "swapexactin#" + std::to_string(cfg.alcor_pool_id) + "#" 
                        + get_self().to_string() 
                        + "#0.0001 CHEESE@cheeseburger#0";
            
            action(
                permission_level{get_self(), "active"_n},
                WAX_CONTRACT,
                "transfer"_n,
                std::make_tuple(get_self(), ALCOR_CONTRACT, wax_balance, memo)
            ).send();
        }
        
        config.set(cfg, get_self());
        
        // NOTE: All incoming CHEESE (from faucet + swap) will auto-compound
        // via on_cheese_transfer notification handler
    }

    // ============================================
    // HELPER FUNCTIONS
    // ============================================

    void xcheese_contract::mint_xcheese(name to, asset amount) {
        check(amount.symbol == XCHEESE_SYMBOL, "Invalid symbol for mint");
        check(amount.amount > 0, "Cannot mint zero");
        
        // Update supply
        stats_table stats(get_self(), XCHEESE_SYMBOL.code().raw());
        auto stat_itr = stats.find(XCHEESE_SYMBOL.code().raw());
        check(stat_itr != stats.end(), "Token not initialized");
        
        stats.modify(stat_itr, same_payer, [&](auto& s) {
            s.supply += amount;
        });
        
        // Add to user balance
        add_balance(to, amount);
    }

    void xcheese_contract::burn_xcheese(name from, asset amount) {
        check(amount.symbol == XCHEESE_SYMBOL, "Invalid symbol for burn");
        check(amount.amount > 0, "Cannot burn zero");
        
        // Subtract from user balance
        sub_balance(from, amount);
        
        // Update supply
        stats_table stats(get_self(), XCHEESE_SYMBOL.code().raw());
        auto stat_itr = stats.find(XCHEESE_SYMBOL.code().raw());
        check(stat_itr != stats.end(), "Token not initialized");
        
        stats.modify(stat_itr, same_payer, [&](auto& s) {
            s.supply -= amount;
        });
    }

    void xcheese_contract::add_balance(name owner, asset value) {
        accounts_table accounts(get_self(), owner.value);
        auto acct_itr = accounts.find(value.symbol.code().raw());
        
        if (acct_itr == accounts.end()) {
            accounts.emplace(get_self(), [&](auto& a) {
                a.balance = value;
            });
        } else {
            accounts.modify(acct_itr, same_payer, [&](auto& a) {
                a.balance += value;
            });
        }
    }

    void xcheese_contract::sub_balance(name owner, asset value) {
        accounts_table accounts(get_self(), owner.value);
        auto acct_itr = accounts.find(value.symbol.code().raw());
        
        check(acct_itr != accounts.end(), "No balance found");
        check(acct_itr->balance.amount >= value.amount, "Insufficient balance");
        
        if (acct_itr->balance.amount == value.amount) {
            accounts.erase(acct_itr);
        } else {
            accounts.modify(acct_itr, same_payer, [&](auto& a) {
                a.balance -= value;
            });
        }
    }

    asset xcheese_contract::get_wax_balance() {
        accounts_table accounts(WAX_CONTRACT, get_self().value);
        auto acct_itr = accounts.find(WAX_SYMBOL.code().raw());
        
        if (acct_itr == accounts.end()) {
            return asset(0, WAX_SYMBOL);
        }
        return acct_itr->balance;
    }

    uint32_t xcheese_contract::get_utc_day(uint32_t timestamp) {
        return timestamp / SECONDS_PER_DAY;
    }

    void xcheese_contract::stake_to_faucet(asset amount) {
        action(
            permission_level{get_self(), "active"_n},
            CHEESE_CONTRACT,
            "transfer"_n,
            std::make_tuple(get_self(), STAKING_CONTRACT, amount, string("stake"))
        ).send();
    }

    void xcheese_contract::unstake_from_faucet(asset amount) {
        action(
            permission_level{get_self(), "active"_n},
            STAKING_CONTRACT,
            "unstake"_n,
            std::make_tuple(get_self(), amount)
        ).send();
    }

    asset xcheese_contract::calculate_xcheese_for_cheese(asset cheese_in, const config_s& cfg) {
        // If first deposit, 1:1 ratio
        if (cfg.xcheese_supply.amount == 0 || cfg.cheese_backing.amount == 0) {
            return asset(cheese_in.amount, XCHEESE_SYMBOL);
        }
        
        // xcheese = cheese_in * (xcheese_supply / cheese_backing)
        int128_t result = (int128_t)cheese_in.amount * cfg.xcheese_supply.amount / cfg.cheese_backing.amount;
        return asset((int64_t)result, XCHEESE_SYMBOL);
    }

    asset xcheese_contract::calculate_cheese_for_xcheese(asset xcheese_in, const config_s& cfg) {
        check(cfg.xcheese_supply.amount > 0, "No xCHEESE supply");
        check(cfg.cheese_backing.amount > 0, "No CHEESE backing");
        
        // cheese = xcheese_in * (cheese_backing / xcheese_supply)
        int128_t result = (int128_t)xcheese_in.amount * cfg.cheese_backing.amount / cfg.xcheese_supply.amount;
        return asset((int64_t)result, CHEESE_SYMBOL);
    }

} // namespace xcheese
