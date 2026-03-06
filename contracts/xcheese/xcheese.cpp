#include "xcheese.hpp"

namespace xcheese {

    // ============================================
    // INITIALIZATION
    // ============================================

    void xcheese_contract::init(uint64_t escrow_key) {
        require_auth(get_self());
        
        config_table config(get_self(), get_self().value);
        
        check(!config.exists(), "Contract already initialized");
        
        config_s cfg;
        cfg.escrow_key = escrow_key;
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
            
            // Calculate 1.5% deposit fee (1% backing + 0.5% burn)
            int64_t total_fee = (quantity.amount * DEPOSIT_TOTAL_FEE_BPS) / 10000;
            int64_t burn_fee = (quantity.amount * DEPOSIT_BURN_FEE_BPS) / 10000;
            int64_t backing_fee = total_fee - burn_fee;
            int64_t user_amount = quantity.amount - total_fee;
            
            asset user_deposit = asset(user_amount, CHEESE_SYMBOL);
            
            // Calculate xCHEESE based on user's portion (99%)
            // Fee stays in backing, boosting ratio for existing holders
            asset xcheese_to_mint = calculate_xcheese_for_cheese(user_deposit, cfg);
            check(xcheese_to_mint.amount > 0, "Output too small after fees");
            
            // Split user's portion: 70% to faucet, 30% to liquid reserve
            // GUARD: During emergency, keep everything liquid to avoid resetting cheesecheese timer
            if (cfg.emergency_unstake_pending) {
                // All goes to liquid reserve — no interaction with cheesecheese
                int64_t to_reserve = user_amount + backing_fee;
                cfg.cheese_backing += asset(user_amount + backing_fee, CHEESE_SYMBOL);
                cfg.liquid_reserve += asset(to_reserve, CHEESE_SYMBOL);
                cfg.xcheese_supply += xcheese_to_mint;
            } else {
                // Normal 70/30 split
                int64_t to_faucet = (user_amount * FAUCET_PERCENT) / 100;
                int64_t to_reserve = user_amount - to_faucet;
                
                // Only backing portion of fee goes to liquid reserve (burn portion leaves contract)
                to_reserve += backing_fee;
                
                asset faucet_amount = asset(to_faucet, CHEESE_SYMBOL);
                asset reserve_amount = asset(to_reserve, CHEESE_SYMBOL);
                
                // Backing = user deposit + backing fee (burn portion excluded)
                cfg.cheese_backing += asset(user_amount + backing_fee, CHEESE_SYMBOL);
                cfg.liquid_reserve += reserve_amount;
                cfg.staked_to_faucet += faucet_amount;
                cfg.xcheese_supply += xcheese_to_mint;
                
                // Stake 70% to cheesecheese
                if (faucet_amount.amount > 0) {
                    stake_to_faucet(faucet_amount);
                }
            }
            
            config.set(cfg, get_self());
            
            // Issue xCHEESE to user via token contract
            issue_xcheese(from, xcheese_to_mint);
            
            // Burn half the fee by sending to eosio.null
            if (burn_fee > 0) {
                asset burn_amount = asset(burn_fee, CHEESE_SYMBOL);
                action(
                    permission_level{get_self(), "active"_n},
                    CHEESE_CONTRACT,
                    "transfer"_n,
                    std::make_tuple(get_self(), BURN_ACCOUNT, burn_amount,
                                    string("xCHEESE deposit burn"))
                ).send();
            }
        } else if (from == STAKING_CONTRACT) {
            // Refund from cheesecheese -- already tracked in backing as staked_to_faucet
            // Only move to liquid reserve (SECURITY: prevents double-counting backing)
            cfg.liquid_reserve += quantity;
            
            // After emergency refund: re-stake surplus above target
            // This runs with CORRECT state (liquid_reserve just updated above)
            if (!cfg.emergency_unstake_pending) {
                int64_t target_liquid = std::max(
                    (cfg.cheese_backing.amount * LIQUID_PERCENT) / 100,
                    cfg.pending_unstake_total.amount
                );
                if (cfg.liquid_reserve.amount > target_liquid) {
                    int64_t surplus = cfg.liquid_reserve.amount - target_liquid;
                    asset surplus_amount = asset(surplus, CHEESE_SYMBOL);
                    stake_to_faucet(surplus_amount);
                    cfg.liquid_reserve -= surplus_amount;
                    cfg.staked_to_faucet += surplus_amount;
                }
            }
            
            config.set(cfg, get_self());
        } else {
            // External donation/yield -- new backing
            cfg.cheese_backing += quantity;
            cfg.liquid_reserve += quantity;
            
            // Rebalance-up: stake surplus once liquid exceeds 32% (2% buffer)
            // GUARD: Skip during emergency to avoid resetting cheesecheese timer
            if (!cfg.emergency_unstake_pending) {
                int64_t buffer_threshold = (cfg.cheese_backing.amount * (LIQUID_PERCENT + 2)) / 100;
                if (cfg.liquid_reserve.amount > buffer_threshold) {
                    // Stake everything above the 30% target
                    int64_t target_liquid = std::max(
                        (cfg.cheese_backing.amount * LIQUID_PERCENT) / 100,
                        cfg.pending_unstake_total.amount
                    );
                    int64_t surplus = cfg.liquid_reserve.amount - target_liquid;
                    asset surplus_amount = asset(surplus, CHEESE_SYMBOL);
                    stake_to_faucet(surplus_amount);
                    cfg.liquid_reserve -= surplus_amount;
                    cfg.staked_to_faucet += surplus_amount;
                }
            }
            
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
        
        // Block ALL unstakes during emergency — liquidity is reserved for resolution
        check(!cfg.emergency_unstake_pending, 
              "Unstaking disabled during emergency rebalance - call processemerg after 72h");
        
        if (memo == "unstake") {
            // Enforce minimum unstake (prevent dust attacks)
            check(quantity.amount >= MIN_UNSTAKE_AMOUNT, 
                  "Minimum unstake is 1.0000 xCHEESE");
            
            // Standard 72h cooldown unstake with 0.5% burn fee
            asset full_cheese_value = calculate_cheese_for_xcheese(quantity, cfg);
            check(full_cheese_value.amount > 0, "Withdrawal amount too small");
            
            // Calculate 0.5% burn fee
            int64_t burn_fee_amount = (full_cheese_value.amount * UNSTAKE_BURN_FEE_BPS) / 10000;
            int64_t user_receives = full_cheese_value.amount - burn_fee_amount;
            asset cheese_owed = asset(user_receives, CHEESE_SYMBOL);
            
            // Record unstake for user
            uint32_t now = current_time_point().sec_since_epoch();
            uint32_t available = now + COOLDOWN_SECONDS;
            
            unstakes_table unstakes(get_self(), from.value);
            unstakes.emplace(get_self(), [&](auto& u) {
                u.id = unstakes.available_primary_key();
                u.xcheese_burned = quantity;
                u.cheese_owed = cheese_owed;
                u.request_time = now;
                u.available_time = available;
            });
            
            // Update state:
            // - cheese_backing reduced by user_receives + burn (burn leaves the system)
            // - backing_portion of burn stays implicitly (we don't add it back)
            cfg.xcheese_supply -= quantity;
            cfg.cheese_backing -= asset(user_receives + burn_fee_amount, CHEESE_SYMBOL);
            cfg.pending_unstake_total += cheese_owed;
            cfg.liquid_reserve -= asset(burn_fee_amount, CHEESE_SYMBOL);
            
            // Retire the xCHEESE tokens
            retire_xcheese(quantity);
            
            // Burn 0.5% fee
            if (burn_fee_amount > 0) {
                asset burn_amount = asset(burn_fee_amount, CHEESE_SYMBOL);
                action(
                    permission_level{get_self(), "active"_n},
                    CHEESE_CONTRACT,
                    "transfer"_n,
                    std::make_tuple(get_self(), BURN_ACCOUNT, burn_amount,
                                    string("xCHEESE unstake burn fee"))
                ).send();
            }
            
            // Check if rebalance is needed after this unstake
            check_and_rebalance(cfg);
            
            config.set(cfg, get_self());
            
        } else if (memo == "instantunstake") {
            // Enforce minimum unstake (prevent dust attacks)
            check(quantity.amount >= MIN_UNSTAKE_AMOUNT, 
                  "Minimum unstake is 1.0000 xCHEESE");
            
            // Instant unstake with 14% penalty (no exit fee)
            asset full_cheese_value = calculate_cheese_for_xcheese(quantity, cfg);
            check(full_cheese_value.amount > 0, "Amount too small to unstake");
            
            // Check if liquid reserve can cover the full value
            check(cfg.liquid_reserve >= full_cheese_value, 
                  "Insufficient liquid reserve for instant unstake - use memo 'unstake' instead");
            
            // Calculate 5% penalty: 4% stays in backing, 1% burned to eosio.null
            int64_t penalty_amount = (full_cheese_value.amount * INSTANT_UNSTAKE_PENALTY_PERCENT) / 100;
            int64_t backing_penalty = (penalty_amount * 4) / 5;  // 4% of 5% = 80% of penalty
            int64_t burn_penalty = penalty_amount - backing_penalty; // 1% of 5% = 20% of penalty
            int64_t user_receives = full_cheese_value.amount - penalty_amount;
            
            asset user_payout = asset(user_receives, CHEESE_SYMBOL);
            
            // Validate output after penalty
            check(user_payout.amount > 0, "Payout too small after penalty");
            
            // Retire the xCHEESE tokens
            retire_xcheese(quantity);
            
            // Update state:
            // - Reduce cheese_backing by user_payout + burn_penalty (burn leaves contract)
            // - backing_penalty stays in backing
            cfg.xcheese_supply -= quantity;
            cfg.cheese_backing -= asset(user_receives + burn_penalty, CHEESE_SYMBOL);
            cfg.liquid_reserve -= asset(user_receives + burn_penalty, CHEESE_SYMBOL);
            
            // Check if rebalance is needed after instant unstake
            check_and_rebalance(cfg);
            
            config.set(cfg, get_self());
            
            // Transfer CHEESE to user (minus 5% penalty)
            action(
                permission_level{get_self(), "active"_n},
                CHEESE_CONTRACT,
                "transfer"_n,
                std::make_tuple(get_self(), from, user_payout, 
                              string("xCHEESE instant unstake (5% penalty)"))
            ).send();
            
            // Burn 1% of the 5% penalty
            if (burn_penalty > 0) {
                asset burn_amount = asset(burn_penalty, CHEESE_SYMBOL);
                action(
                    permission_level{get_self(), "active"_n},
                    CHEESE_CONTRACT,
                    "transfer"_n,
                    std::make_tuple(get_self(), BURN_ACCOUNT, burn_amount,
                                    string("xCHEESE instant unstake burn"))
                ).send();
            }
        } else {
            check(false, "Invalid memo. Use 'unstake' for 72h cooldown or 'instantunstake' for instant (5% penalty)");
        }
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
        
        // Check if another rebalance is needed
        check_and_rebalance(cfg);
        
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
        
        // Claim refund from cheesecheese (funds will arrive via transfer notification)
        action(
            permission_level{get_self(), "active"_n},
            STAKING_CONTRACT,
            "refund"_n,
            std::make_tuple(get_self())
        ).send();
        
        // Clear emergency flag and zero out staked_to_faucet (everything was unstaked)
        cfg.emergency_unstake_pending = false;
        cfg.emergency_unstake_time = 0;
        cfg.staked_to_faucet = asset(0, CHEESE_SYMBOL);
        
        // NOTE: Do NOT re-stake here. The refund inline action triggers on_cheese_transfer
        // which updates liquid_reserve. If we read cfg and call config.set() here, we'd
        // overwrite that update with stale data (Bug 2 fix).
        // Re-staking is handled in on_cheese_transfer's STAKING_CONTRACT branch instead.
        
        config.set(cfg, get_self());
    }

    // ============================================
    // ESCROW CLAIM (PUBLIC)
    // ============================================

    void xcheese_contract::claimescrow() {
        // PUBLIC - anyone can call to claim WaxDAO escrow inflation drip
        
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

    void xcheese_contract::check_and_rebalance(config_s& cfg) {
        // Never stack emergency unstakes (only one in-flight at a time)
        if (cfg.emergency_unstake_pending) return;
        
        int64_t threshold = (cfg.cheese_backing.amount * REBALANCE_THRESHOLD_PERCENT) / 100;
        
        // Trigger if liquid is below 10% OR below what's owed to pending claimants
        bool low_liquidity = cfg.liquid_reserve.amount < threshold;
        bool cant_cover_claims = cfg.liquid_reserve.amount < cfg.pending_unstake_total.amount;
        
        if (!low_liquidity && !cant_cover_claims) return;
        
        // Overshoot: unstake EVERYTHING from cheesecheese
        // Staking back is instant, but unstaking takes 72h
        asset to_unstake = cfg.staked_to_faucet;
        if (to_unstake.amount > 0) {
            unstake_from_faucet(to_unstake);
            cfg.emergency_unstake_pending = true;
            cfg.emergency_unstake_time = current_time_point().sec_since_epoch();
            cfg.staked_to_faucet = asset(0, CHEESE_SYMBOL);
        }
    }

} // namespace xcheese
