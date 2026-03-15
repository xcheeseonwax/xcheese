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
        cfg.alcor_pool_id = 1252;
        config.set(cfg, get_self());
    }

    // ============================================
    // ADMIN ACTIONS
    // ============================================

    void xcheese_contract::setpoolid(uint64_t pool_id) {
        require_auth(get_self());
        
        config_table config(get_self(), get_self().value);
        check(config.exists(), "Contract not initialized");
        
        auto cfg = config.get();
        cfg.alcor_pool_id = pool_id;
        config.set(cfg, get_self());
    }

    // ============================================
    // TRANSFER NOTIFICATIONS
    // ============================================

    void xcheese_contract::on_cheese_transfer(name from, name to, asset quantity, string memo) {
        // Only process incoming transfers
        if (to != get_self() || from == get_self()) return;
        
        check(memo.size() <= MAX_MEMO_LENGTH, "Memo exceeds 256 bytes");
        check(quantity.symbol == CHEESE_SYMBOL, "Invalid token symbol");
        check(quantity.amount > 0, "Amount must be positive");
        
        config_table config(get_self(), get_self().value);
        check(config.exists(), "Contract not initialized");
        auto cfg = config.get();
        
        if (memo == "stake") {
            check(quantity.amount >= MIN_DEPOSIT_AMOUNT, 
                  "Minimum deposit is 1.0000 CHEESE");
            
            // Calculate 1.5% deposit fee (1% backing + 0.5% burn)
            int64_t total_fee = (quantity.amount * DEPOSIT_TOTAL_FEE_BPS) / 10000;
            int64_t burn_fee = (quantity.amount * DEPOSIT_BURN_FEE_BPS) / 10000;
            int64_t backing_fee = total_fee - burn_fee;
            int64_t user_amount = quantity.amount - total_fee;
            
            asset user_deposit = asset(user_amount, CHEESE_SYMBOL);
            
            // Calculate xCHEESE for user's 98.5% portion
            asset xcheese_to_mint = calculate_xcheese_for_cheese(user_deposit, cfg);
            check(xcheese_to_mint.amount > 0, "Output too small after fees");
            
            // All CHEESE stays liquid (100% reserve)
            cfg.cheese_backing += asset(user_amount + backing_fee, CHEESE_SYMBOL);
            cfg.xcheese_supply += xcheese_to_mint;
            
            config.set(cfg, get_self());
            
            issue_xcheese(from, xcheese_to_mint);
            
            // Burn 0.5% fee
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
            // This handles CHEESE arriving from Alcor swaps (vote rewards)
            // and any other direct donations
            cfg.cheese_backing += quantity;
            config.set(cfg, get_self());
        }
    }

    void xcheese_contract::on_xcheese_transfer(name from, name to, asset quantity, string memo) {
        if (to != get_self() || from == get_self()) return;
        
        check(memo.size() <= MAX_MEMO_LENGTH, "Memo exceeds 256 bytes");
        check(quantity.symbol == XCHEESE_SYMBOL, "Invalid token symbol");
        check(quantity.amount > 0, "Amount must be positive");
        
        config_table config(get_self(), get_self().value);
        check(config.exists(), "Contract not initialized");
        auto cfg = config.get();
        
        check(memo == "unstake", "Invalid memo. Use 'unstake' for instant redemption");
        
        check(quantity.amount >= MIN_UNSTAKE_AMOUNT, 
              "Minimum unstake is 1.0000 xCHEESE");
        
        // Calculate full CHEESE value at current ratio
        asset full_cheese_value = calculate_cheese_for_xcheese(quantity, cfg);
        check(full_cheese_value.amount > 0, "Withdrawal amount too small");
        
        // 0.5% burn fee on redemption
        int64_t burn_fee_amount = (full_cheese_value.amount * REDEEM_BURN_FEE_BPS) / 10000;
        int64_t user_receives = full_cheese_value.amount - burn_fee_amount;
        
        asset user_payout = asset(user_receives, CHEESE_SYMBOL);
        check(user_payout.amount > 0, "Payout too small after burn fee");
        
        cfg.xcheese_supply -= quantity;
        cfg.cheese_backing -= full_cheese_value;
        
        config.set(cfg, get_self());
        
        retire_xcheese(quantity);
        
        // Send CHEESE to user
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

    void xcheese_contract::on_wax_transfer(name from, name to, asset quantity, string memo) {
        // Only process incoming WAX transfers to this contract
        if (to != get_self() || from == get_self()) return;
        
        // Only process WAX
        if (quantity.symbol != WAX_SYMBOL) return;
        check(quantity.amount > 0, "Amount must be positive");
        
        config_table config(get_self(), get_self().value);
        check(config.exists(), "Contract not initialized");
        auto cfg = config.get();
        
        // Split: 20% staked to CPU (maintains vote weight), 80% swapped to CHEESE
        int64_t cpu_amount = (quantity.amount * CPU_STAKE_BPS) / 10000;
        int64_t swap_amount = quantity.amount - cpu_amount;
        
        // Stake 20% to CPU (self-delegate to maintain vote weight)
        if (cpu_amount > 0) {
            asset cpu_stake = asset(cpu_amount, WAX_SYMBOL);
            asset zero_net = asset(0, WAX_SYMBOL);
            action(
                permission_level{get_self(), "active"_n},
                EOSIO_CONTRACT,
                "delegatebw"_n,
                std::make_tuple(get_self(), get_self(), zero_net, cpu_stake, false)
            ).send();
        }
        
        // Swap 80% to CHEESE via Alcor
        if (swap_amount > 0) {
            asset wax_to_swap = asset(swap_amount, WAX_SYMBOL);
            swap_wax_to_cheese(wax_to_swap, cfg.alcor_pool_id);
        }
    }

    // ============================================
    // CLAIM REWARDS (PUBLIC)
    // ============================================

    void xcheese_contract::claimrewards() {
        // PUBLIC — anyone can call to trigger WAX vote reward claiming
        // The resulting WAX arrives via on_wax_transfer → CPU stake + Alcor swap
        // The resulting CHEESE arrives via on_cheese_transfer → auto-compounds backing
        
        config_table config(get_self(), get_self().value);
        check(config.exists(), "Contract not initialized");
        
        // Claim GBM vote rewards from eosio system contract
        // Same pattern as cheeseburner contract (cheese.null)
        action(
            permission_level{get_self(), "active"_n},
            EOSIO_CONTRACT,
            "claimgbmvote"_n,
            std::make_tuple(get_self())
        ).send();
    }

    // ============================================
    // HELPER FUNCTIONS
    // ============================================

    void xcheese_contract::swap_wax_to_cheese(asset wax_amount, uint64_t pool_id) {
        // Build Alcor swap memo: swapexactin#POOL_ID#CONTRACT#MIN_OUT#0
        // Min output set to 0 — front-running protection not critical for vote rewards
        string swap_memo = "swapexactin#" + std::to_string(pool_id) + "#" 
                         + CHEESE_CONTRACT.to_string() + "#0.0000 CHEESE@" 
                         + CHEESE_CONTRACT.to_string() + "#0";
        
        // Transfer WAX to Alcor swap contract with swap memo
        action(
            permission_level{get_self(), "active"_n},
            EOSIO_TOKEN,
            "transfer"_n,
            std::make_tuple(get_self(), ALCOR_SWAP_CONTRACT, wax_amount, swap_memo)
        ).send();
    }

    void xcheese_contract::issue_xcheese(name to, asset amount) {
        check(amount.symbol == XCHEESE_SYMBOL, "Invalid symbol for issue");
        check(amount.amount > 0, "Cannot issue zero");
        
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
        
        action(
            permission_level{get_self(), "active"_n},
            XCHEESE_TOKEN_CONTRACT,
            "retire"_n,
            std::make_tuple(amount, string("xCHEESE unstake burn"))
        ).send();
    }

    asset xcheese_contract::calculate_xcheese_for_cheese(asset cheese_in, const config_s& cfg) {
        if (cfg.xcheese_supply.amount == 0 || cfg.cheese_backing.amount == 0) {
            return asset(cheese_in.amount, XCHEESE_SYMBOL);
        }
        
        int128_t result = (int128_t)cheese_in.amount * cfg.xcheese_supply.amount / cfg.cheese_backing.amount;
        return asset((int64_t)result, XCHEESE_SYMBOL);
    }

    asset xcheese_contract::calculate_cheese_for_xcheese(asset xcheese_in, const config_s& cfg) {
        check(cfg.xcheese_supply.amount > 0, "No xCHEESE supply");
        check(cfg.cheese_backing.amount > 0, "No CHEESE backing");
        
        int128_t result = (int128_t)xcheese_in.amount * cfg.cheese_backing.amount / cfg.xcheese_supply.amount;
        return asset((int64_t)result, CHEESE_SYMBOL);
    }

} // namespace xcheese
