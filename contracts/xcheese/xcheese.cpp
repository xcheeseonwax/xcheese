#include "xcheese.hpp"

namespace xcheese {

    // ============================================
    // INITIALIZATION
    // ============================================

    void xcheese_contract::init() {
        require_auth(get_self());
        
        config_table config(get_self(), get_self().value);
        
        check(!config.exists(), "Contract already initialized");
        
        config_s cfg;
        config.set(cfg, get_self());
        
        // NOTE: Token is now managed by xcheesetoken contract
        // Run: cleos push action xcheesetoken create '["xcheeseliqst", "21000000.0000 XCHEESE"]' -p xcheesetoken@active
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
            
            // Calculate xCHEESE based on user's portion (98.5%)
            // Backing fee stays in backing, boosting ratio for existing holders
            asset xcheese_to_mint = calculate_xcheese_for_cheese(user_deposit, cfg);
            check(xcheese_to_mint.amount > 0, "Output too small after fees");
            
            // All CHEESE stays liquid (100% reserve, xSOV-style)
            cfg.cheese_backing += asset(user_amount + backing_fee, CHEESE_SYMBOL);
            cfg.xcheese_supply += xcheese_to_mint;
            
            config.set(cfg, get_self());
            
            // Issue xCHEESE to user via token contract
            issue_xcheese(from, xcheese_to_mint);
            
            // Burn 0.5% fee by sending to eosio.null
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
        } else {
            // External donation/yield — increases backing for all holders
            cfg.cheese_backing += quantity;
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
        
        check(memo == "unstake", "Invalid memo. Use 'unstake' for instant redemption");
        
        // Enforce minimum unstake (prevent dust attacks)
        check(quantity.amount >= MIN_UNSTAKE_AMOUNT, 
              "Minimum unstake is 1.0000 xCHEESE");
        
        // Calculate full CHEESE value at current ratio
        asset full_cheese_value = calculate_cheese_for_xcheese(quantity, cfg);
        check(full_cheese_value.amount > 0, "Withdrawal amount too small");
        
        // Calculate 0.5% burn fee on redemption
        int64_t burn_fee_amount = (full_cheese_value.amount * REDEEM_BURN_FEE_BPS) / 10000;
        int64_t user_receives = full_cheese_value.amount - burn_fee_amount;
        
        asset user_payout = asset(user_receives, CHEESE_SYMBOL);
        check(user_payout.amount > 0, "Payout too small after burn fee");
        
        // Update state: remove backing and supply
        cfg.xcheese_supply -= quantity;
        cfg.cheese_backing -= full_cheese_value;
        
        config.set(cfg, get_self());
        
        // Retire the xCHEESE tokens
        retire_xcheese(quantity);
        
        // Transfer CHEESE to user (minus 0.5% burn fee)
        action(
            permission_level{get_self(), "active"_n},
            CHEESE_CONTRACT,
            "transfer"_n,
            std::make_tuple(get_self(), from, user_payout, 
                          string("xCHEESE redemption"))
        ).send();
        
        // Burn 0.5% fee
        if (burn_fee_amount > 0) {
            asset burn_amount = asset(burn_fee_amount, CHEESE_SYMBOL);
            action(
                permission_level{get_self(), "active"_n},
                CHEESE_CONTRACT,
                "transfer"_n,
                std::make_tuple(get_self(), BURN_ACCOUNT, burn_amount,
                                string("xCHEESE redemption burn fee"))
            ).send();
        }
    }

    // ============================================
    // CLAIM REWARDS (PUBLIC)
    // ============================================

    void xcheese_contract::claimrewards() {
        // PUBLIC - anyone can call to claim WAX vote rewards
        // and convert them to CHEESE backing
        
        config_table config(get_self(), get_self().value);
        check(config.exists(), "Contract not initialized");
        
        // TODO: Implement WAX vote reward claiming and DEX swap to CHEESE
        // The exact mechanism depends on:
        // 1. How the contract's WAX vote rewards are set up (votepay, etc.)
        // 2. Which DEX to use for WAX→CHEESE swap (Alcor, etc.)
        // 
        // Incoming CHEESE from the swap will auto-compound via on_cheese_transfer
        // (received without "stake" memo → treated as donation → increases backing)
        
        check(false, "claimrewards: not yet implemented — pending WAX reward + DEX swap integration");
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
