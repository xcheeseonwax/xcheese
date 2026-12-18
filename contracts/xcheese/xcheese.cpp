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
        
        if (memo == "mint") {
            check(quantity.amount >= MIN_DEPOSIT_AMOUNT,
                  "Minimum deposit is 1.0000 CHEESE");

            // 1.5% total mint fee: 1% to backing, 0.5% nulled
            int64_t null_fee    = (quantity.amount * MINT_NULL_FEE_BPS)    / 10000;  // 0.5%
            int64_t backing_fee = (quantity.amount * MINT_BACKING_FEE_BPS) / 10000;  // 1.0%
            int64_t user_amount = quantity.amount - null_fee - backing_fee;          // 98.5%

            asset user_deposit = asset(user_amount, CHEESE_SYMBOL);

            // xCHEESE minted against the user's 98.5% portion at current rate
            asset xcheese_to_mint = calculate_xcheese_for_cheese(user_deposit, cfg);
            check(xcheese_to_mint.amount > 0, "Output too small after fees");

            // Backing keeps user_amount + backing_fee (the null_fee leaves the contract)
            cfg.cheese_backing += asset(user_amount + backing_fee, CHEESE_SYMBOL);
            cfg.xcheese_supply += xcheese_to_mint;

            config.set(cfg, get_self());

            issue_xcheese(from, xcheese_to_mint);

            // Null 0.5% of incoming CHEESE
            if (null_fee > 0) {
                asset null_amount = asset(null_fee, CHEESE_SYMBOL);
                action(
                    permission_level{get_self(), "active"_n},
                    CHEESE_CONTRACT,
                    "transfer"_n,
                    std::make_tuple(get_self(), NULL_ACCOUNT, null_amount,
                                    string("xCHEESE mint null fee"))
                ).send();
            }
        } else {
            // External donation — increases backing for all holders
            // Handles CHEESE arriving from Alcor swaps (vote rewards)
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
        
        check(memo == "redeem", "Invalid memo. Use 'redeem' for instant redemption");

        check(quantity.amount >= MIN_UNSTAKE_AMOUNT,
              "Minimum redeem is 1.0000 xCHEESE");

        // No fee, no null on redemption — user receives full proportional CHEESE
        asset cheese_payout = calculate_cheese_for_xcheese(quantity, cfg);
        check(cheese_payout.amount > 0, "Withdrawal amount too small");

        cfg.xcheese_supply -= quantity;
        cfg.cheese_backing -= cheese_payout;

        config.set(cfg, get_self());

        retire_xcheese(quantity);

        // Send CHEESE to user
        action(
            permission_level{get_self(), "active"_n},
            CHEESE_CONTRACT,
            "transfer"_n,
            std::make_tuple(get_self(), from, cheese_payout,
                          string("xCHEESE redemption"))
        ).send();
    }

    void xcheese_contract::on_wax_transfer(name from, name to, asset quantity, string memo) {
        // Only process incoming WAX transfers to this contract
        if (to != get_self() || from == get_self()) return;
        
        // Only process WAX
        if (quantity.symbol != WAX_SYMBOL) return;
        check(quantity.amount > 0, "Amount must be positive");
        
        config_table config(get_self(), get_self().value);
        check(config.exists(), "Contract not initialized");
        
        // Split: 20% to CPU (maintains vote weight). The other 80% stays liquid
        // in this contract and is converted to CHEESE later by swaprewards,
        // which enforces a minimum output. No swap happens here.
        int64_t cpu_amount = (quantity.amount * CPU_STAKE_BPS) / 10000;
        
        // Delegate 20% to CPU (self-delegate to maintain vote weight)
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
    }

    // ============================================
    // CLAIM REWARDS (PUBLIC)
    // ============================================

    void xcheese_contract::claimrewards() {
        // PUBLIC — anyone can call to trigger WAX vote reward claiming
        // The resulting WAX arrives via on_wax_transfer → 20% CPU delegation,
        // 80% stays liquid until swaprewards converts it to CHEESE
        
        config_table config(get_self(), get_self().value);
        check(config.exists(), "Contract not initialized");
        
        // Claim WAX voter rewards from the eosio system contract.
        // `voterclaim` is the current action (pays from eosio.voters, memo "voter pay");
        // the legacy `claimgbmvote` pays nothing for this account.
        action(
            permission_level{get_self(), "active"_n},
            EOSIO_CONTRACT,
            "voterclaim"_n,
            std::make_tuple(get_self())
        ).send();
    }

    // ============================================
    // SWAP REWARDS (CONTRACT AUTHORITY ONLY)
    // ============================================

    void xcheese_contract::swaprewards(asset wax_to_swap, asset min_cheese_out) {
        // The caller picks the price floor, so this must NOT be public:
        // a public caller could pass a tiny floor and sandwich the swap.
        require_auth(get_self());

        config_table config(get_self(), get_self().value);
        check(config.exists(), "Contract not initialized");
        auto cfg = config.get();

        check(wax_to_swap.is_valid(), "Invalid WAX quantity");
        check(wax_to_swap.symbol == WAX_SYMBOL, "wax_to_swap must be WAX with 8 decimals");
        check(wax_to_swap.amount > 0, "wax_to_swap must be positive");

        check(min_cheese_out.is_valid(), "Invalid CHEESE quantity");
        check(min_cheese_out.symbol == CHEESE_SYMBOL, "min_cheese_out must be CHEESE with 4 decimals");
        check(min_cheese_out.amount > 0, "min_cheese_out must be greater than zero");

        // Only liquid WAX held by this contract can be swapped
        ext_accounts_table wax_accounts(EOSIO_TOKEN, get_self().value);
        auto wax_itr = wax_accounts.find(WAX_SYMBOL.code().raw());
        check(wax_itr != wax_accounts.end(), "No liquid WAX balance");
        check(wax_to_swap.amount <= wax_itr->balance.amount, "wax_to_swap exceeds liquid WAX balance");

        // Resulting CHEESE arrives via on_cheese_transfer → added to backing
        swap_wax_to_cheese(wax_to_swap, min_cheese_out, cfg.alcor_pool_id);
    }

    // ============================================
    // HELPER FUNCTIONS
    // ============================================

    void xcheese_contract::swap_wax_to_cheese(asset wax_amount, asset min_cheese_out, uint64_t pool_id) {
        // Build Alcor swap memo: swapexactin#POOL_ID#RECIPIENT#MIN_OUT@TOKEN_CONTRACT#0
        // RECIPIENT must be this contract so the swapped CHEESE returns to the vault
        // and is added to backing by on_cheese_transfer.
        // MIN_OUT is the caller-supplied floor: Alcor aborts the swap (and this whole
        // transaction) if the output would be lower.
        string swap_memo = "swapexactin#" + std::to_string(pool_id) + "#"
                         + get_self().to_string() + "#" + min_cheese_out.to_string() + "@"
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
        
        // eosio.token only allows issuing to the issuer account, so mint in two
        // steps: issue to this contract, then transfer to the user. The outgoing
        // transfer is ignored by on_xcheese_transfer (from == get_self()).
        action(
            permission_level{get_self(), "active"_n},
            XCHEESE_TOKEN_CONTRACT,
            "issue"_n,
            std::make_tuple(get_self(), amount, string("xCHEESE mint"))
        ).send();

        action(
            permission_level{get_self(), "active"_n},
            XCHEESE_TOKEN_CONTRACT,
            "transfer"_n,
            std::make_tuple(get_self(), to, amount, string("xCHEESE mint"))
        ).send();
    }

    void xcheese_contract::retire_xcheese(asset amount) {
        check(amount.symbol == XCHEESE_SYMBOL, "Invalid symbol for retire");
        check(amount.amount > 0, "Cannot retire zero");
        
        action(
            permission_level{get_self(), "active"_n},
            XCHEESE_TOKEN_CONTRACT,
            "retire"_n,
            std::make_tuple(amount, string("xCHEESE redeem retire"))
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
