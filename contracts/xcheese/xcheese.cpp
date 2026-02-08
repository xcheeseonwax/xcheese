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
        
        // NOTE: Token is now managed by xcheestoken contract
        // Run: cleos push action xcheestoken create '["xcheeseliqst", "100000000000.0000 XCHEESE"]' -p xcheestoken@active
    }

    // ============================================
    // TRANSFER NOTIFICATIONS
    // ============================================

    void xcheese_contract::on_cheese_transfer(name from, name to, asset quantity, string memo) {
        // Only process incoming transfers
        if (to != get_self() || from == get_self()) return;
        
        // Validate memo length (prevent RAM abuse)
        check(memo.size() <= MAX_MEMO_LENGTH, "Memo exceeds 256 bytes");
        
        check(quantity.symbol == CHEESE_SYMBOL, "Invalid token symbol");
        check(quantity.amount > 0, "Amount must be positive");
        
        config_table config(get_self(), get_self().value);
        check(config.exists(), "Contract not initialized");
        auto cfg = config.get();
        
        if (memo == "stake") {
            // Enforce minimum deposit (prevent dust attacks)
            check(quantity.amount >= MIN_DEPOSIT_AMOUNT, 
                  "Minimum deposit is 1.0000 CHEESE");
            
            // Calculate 1% deposit fee
            int64_t fee_amount = (quantity.amount * DEPOSIT_FEE_PERCENT) / 100;
            int64_t user_amount = quantity.amount - fee_amount;
            
            asset user_deposit = asset(user_amount, CHEESE_SYMBOL);
            
            // Calculate xCHEESE based on user's portion (99%)
            // Fee stays in backing, boosting ratio for existing holders
            asset xcheese_to_mint = calculate_xcheese_for_cheese(user_deposit, cfg);
            check(xcheese_to_mint.amount > 0, "Output too small after fees");
            
            // Split user's portion: 70% to faucet, 30% to liquid reserve
            int64_t to_faucet = (user_amount * FAUCET_PERCENT) / 100;
            int64_t to_reserve = user_amount - to_faucet;
            
            // Fee goes entirely to liquid reserve (immediately available)
            to_reserve += fee_amount;
            
            asset faucet_amount = asset(to_faucet, CHEESE_SYMBOL);
            asset reserve_amount = asset(to_reserve, CHEESE_SYMBOL);
            
            // Full deposit (including fee) goes to backing
            cfg.cheese_backing += quantity;
            cfg.liquid_reserve += reserve_amount;
            cfg.staked_to_faucet += faucet_amount;
            cfg.xcheese_supply += xcheese_to_mint;
            
            config.set(cfg, get_self());
            
            // Issue xCHEESE to user via token contract
            issue_xcheese(from, xcheese_to_mint);
            
            // Stake 70% to cheesecheese
            if (faucet_amount.amount > 0) {
                stake_to_faucet(faucet_amount);
            }
        } else {
            // Compound: just add to backing (yield from swaps + external donations)
            cfg.cheese_backing += quantity;
            cfg.liquid_reserve += quantity;
            config.set(cfg, get_self());
        }
    }

    void xcheese_contract::on_xcheese_transfer(name from, name to, asset quantity, string memo) {
        // Only process incoming xCHEESE transfers
        if (to != get_self() || from == get_self()) return;
        
        // Validate memo length (prevent RAM abuse)
        check(memo.size() <= MAX_MEMO_LENGTH, "Memo exceeds 256 bytes");
        
        check(quantity.symbol == XCHEESE_SYMBOL, "Invalid token symbol");
        check(quantity.amount > 0, "Amount must be positive");
        
        config_table config(get_self(), get_self().value);
        check(config.exists(), "Contract not initialized");
        auto cfg = config.get();
        
        if (memo == "unstake") {
            // Enforce minimum unstake (prevent dust attacks)
            check(quantity.amount >= MIN_UNSTAKE_AMOUNT, 
                  "Minimum unstake is 1.0000 xCHEESE");
            
            // Standard 72h cooldown unstake
            asset cheese_owed = calculate_cheese_for_xcheese(quantity, cfg);
            check(cheese_owed.amount > 0, "Withdrawal amount too small");
            
            // Apply 1% exit fee (fee stays in backing)
            int64_t fee_amount = (cheese_owed.amount * UNSTAKE_FEE_PERCENT) / 100;
            int64_t cheese_after_fee = cheese_owed.amount - fee_amount;
            asset cheese_to_claim = asset(cheese_after_fee, CHEESE_SYMBOL);
            check(cheese_to_claim.amount > 0, "Amount too small after exit fee");
            
            // Record unstake for user (with fee deducted)
            uint32_t now = current_time_point().sec_since_epoch();
            uint32_t available = now + COOLDOWN_SECONDS;
            
            unstakes_table unstakes(get_self(), from.value);
            unstakes.emplace(get_self(), [&](auto& u) {
                u.id = unstakes.available_primary_key();
                u.xcheese_burned = quantity;
                u.cheese_owed = cheese_to_claim;
                u.request_time = now;
                u.available_time = available;
            });
            
            // Update state: subtract only cheese_to_claim from backing (fee stays)
            cfg.xcheese_supply -= quantity;
            cfg.cheese_backing -= cheese_to_claim;
            cfg.pending_unstake_total += cheese_to_claim;
            
            // Retire the xCHEESE tokens
            retire_xcheese(quantity);
            
            // Check if we need emergency unstake from faucet
            if (cfg.liquid_reserve < cfg.pending_unstake_total && !cfg.emergency_unstake_pending) {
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
            
        } else if (memo == "instantunstake") {
            // Enforce minimum unstake (prevent dust attacks)
            check(quantity.amount >= MIN_UNSTAKE_AMOUNT, 
                  "Minimum unstake is 1.0000 xCHEESE");
            
            // Instant unstake with 1% exit fee + 14% penalty = 15% total
            asset full_cheese_value = calculate_cheese_for_xcheese(quantity, cfg);
            check(full_cheese_value.amount > 0, "Amount too small to unstake");
            
            // Check if liquid reserve can cover the full value
            check(cfg.liquid_reserve >= full_cheese_value, 
                  "Insufficient liquid reserve for instant unstake - use memo 'unstake' instead");
            
            // Calculate 1% exit fee and 14% penalty
            int64_t fee_amount = (full_cheese_value.amount * UNSTAKE_FEE_PERCENT) / 100;
            int64_t penalty_amount = (full_cheese_value.amount * INSTANT_UNSTAKE_PENALTY_PERCENT) / 100;
            int64_t user_receives = full_cheese_value.amount - fee_amount - penalty_amount;
            
            asset user_payout = asset(user_receives, CHEESE_SYMBOL);
            
            // Validate output after fee + penalty
            check(user_payout.amount > 0, "Payout too small after fees");
            
            // Retire the xCHEESE tokens
            retire_xcheese(quantity);
            
            // Update state:
            // - Reduce xcheese_supply by burned amount
            // - Reduce cheese_backing ONLY by user_payout (fee + penalty stay in backing)
            // - Reduce liquid_reserve by user_payout only
            cfg.xcheese_supply -= quantity;
            cfg.cheese_backing -= user_payout;
            cfg.liquid_reserve -= user_payout;
            
            config.set(cfg, get_self());
            
            // Transfer CHEESE to user (minus 1% fee and 14% penalty)
            action(
                permission_level{get_self(), "active"_n},
                CHEESE_CONTRACT,
                "transfer"_n,
                std::make_tuple(get_self(), from, user_payout, 
                              string("xCHEESE instant unstake (1% fee + 14% penalty = 15% total)"))
            ).send();
        } else {
            check(false, "Invalid memo. Use 'unstake' for 72h cooldown or 'instantunstake' for instant (15% total fee)");
        }
    }

    void xcheese_contract::on_wax_transfer(name from, name to, asset quantity, string memo) {
        // Only process incoming WAX (likely from vote rewards claim)
        if (to != get_self() || from == get_self()) return;
        if (quantity.symbol != WAX_SYMBOL) return;
        
        // WAX will be swapped on next claimyield call
    }

    // ============================================
    // CLAIM UNSTAKE
    // ============================================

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
    // EMERGENCY PROCESSING
    // ============================================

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

    // ============================================
    // YIELD AUTOMATION (PUBLIC)
    // ============================================

    void xcheese_contract::claimyield() {
        // PUBLIC - anyone can call to automate yield
        
        config_table config(get_self(), get_self().value);
        check(config.exists(), "Contract not initialized");
        auto cfg = config.get();
        
        // STEP 1: Claim WAX vote rewards
        action(
            permission_level{get_self(), "active"_n},
            SYSTEM_CONTRACT,
            "claimgbmvote"_n,
            std::make_tuple(get_self())
        ).send();
        
        // STEP 2: Swap WAX -> CHEESE via Alcor V2
        asset wax_balance = get_wax_balance();
        
        if (wax_balance.amount > 0 && cfg.alcor_pool_id > 0) {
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
        
        // NOTE: All incoming CHEESE (from swap + external donations) will auto-compound
        // via on_cheese_transfer notification handler
    }

    // ============================================
    // HELPER FUNCTIONS
    // ============================================

    void xcheese_contract::issue_xcheese(name to, asset amount) {
        check(amount.symbol == XCHEESE_SYMBOL, "Invalid symbol for issue");
        check(amount.amount > 0, "Cannot issue zero");
        
        // Call token contract to issue xCHEESE to user
        action(
            permission_level{get_self(), "active"_n},
            XCHEESE_TOKEN_CONTRACT,
            "issue"_n,
            std::make_tuple(to, amount, string("xCHEESE staking reward"))
        ).send();
    }

    void xcheese_contract::retire_xcheese(asset amount) {
        check(amount.symbol == XCHEESE_SYMBOL, "Invalid symbol for retire");
        check(amount.amount > 0, "Cannot retire zero");
        
        // xCHEESE is already in our contract (transferred by user)
        // Call token contract to retire from our balance
        action(
            permission_level{get_self(), "active"_n},
            XCHEESE_TOKEN_CONTRACT,
            "retire"_n,
            std::make_tuple(amount, string("xCHEESE unstake burn"))
        ).send();
    }

    asset xcheese_contract::get_wax_balance() {
        ext_accounts_table accounts(WAX_CONTRACT, get_self().value);
        auto acct_itr = accounts.find(WAX_SYMBOL.code().raw());
        
        if (acct_itr == accounts.end()) {
            return asset(0, WAX_SYMBOL);
        }
        return acct_itr->balance;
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
