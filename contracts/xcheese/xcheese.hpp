#pragma once

#include <eosio/eosio.hpp>
#include <eosio/asset.hpp>
#include <eosio/singleton.hpp>
#include <eosio/system.hpp>

using namespace eosio;
using namespace std;

namespace xcheese {

    // ============================================
    // CONSTANTS
    // ============================================
    
    // Deposit fee: 1.5% total (1% backing + 0.5% burn)
    // Using basis points for precision (10000 = 100%)
    static constexpr uint16_t DEPOSIT_BACKING_FEE_BPS = 100;  // 1.0%
    static constexpr uint16_t DEPOSIT_BURN_FEE_BPS = 50;      // 0.5%
    static constexpr uint16_t DEPOSIT_TOTAL_FEE_BPS = 150;    // 1.5%
    
    // Redemption burn fee: 0.5% burned to eosio.null
    static constexpr uint16_t REDEEM_BURN_FEE_BPS = 50;       // 0.5%
    
    // Token symbols
    static constexpr symbol CHEESE_SYMBOL = symbol("CHEESE", 4);
    static constexpr symbol XCHEESE_SYMBOL = symbol("XCHEESE", 4);
    
    // Contract accounts
    static constexpr name CHEESE_CONTRACT = "cheeseburger"_n;
    static constexpr name BURN_ACCOUNT = "eosio.null"_n;
    
    // xCHEESE token contract (separate standard eosio.token)
    static constexpr name XCHEESE_TOKEN_CONTRACT = "xcheesetoken"_n;

    // Minimum amounts (prevent dust attacks and rounding exploits)
    static constexpr int64_t MIN_DEPOSIT_AMOUNT = 10000;  // 1.0000 CHEESE
    static constexpr int64_t MIN_UNSTAKE_AMOUNT = 10000;  // 1.0000 xCHEESE
    
    // Memo length limit (prevent RAM abuse)
    static constexpr uint32_t MAX_MEMO_LENGTH = 256;

    // ============================================
    // TABLE STRUCTURES
    // ============================================

    /**
     * @brief Configuration singleton storing global state
     * Simplified xSOV-style: no lockups, no staking split, 100% liquid
     */
    struct [[eosio::table("config")]] config_s {
        // Total CHEESE backing all xCHEESE
        asset cheese_backing = asset(0, CHEESE_SYMBOL);
        
        // Total xCHEESE tokens minted (tracked here for ratio calculations)
        asset xcheese_supply = asset(0, XCHEESE_SYMBOL);
    };
    
    typedef singleton<"config"_n, config_s> config_table;
    typedef multi_index<"config"_n, config_s> config_table_abi;

    // ============================================
    // EXTERNAL TOKEN TABLE (for reading balances)
    // ============================================
    
    /**
     * @brief Standard eosio.token accounts table structure
     */
    struct account_s {
        asset balance;
        uint64_t primary_key() const { return balance.symbol.code().raw(); }
    };
    
    typedef multi_index<"accounts"_n, account_s> ext_accounts_table;

    // ============================================
    // CONTRACT CLASS
    // ============================================

    class [[eosio::contract("xcheese")]] xcheese_contract : public contract {
    public:
        using contract::contract;

        /**
         * @brief Initialize contract configuration
         */
        [[eosio::action]]
        void init();

        /**
         * @brief Claim WAX vote rewards and convert to CHEESE backing (PUBLIC)
         * Anyone can call — claims vote rewards, swaps to CHEESE, adds to backing
         */
        [[eosio::action]]
        void claimrewards();

        /**
         * @brief Handle incoming CHEESE transfers (staking / donations)
         */
        [[eosio::on_notify("cheeseburger::transfer")]]
        void on_cheese_transfer(name from, name to, asset quantity, string memo);

        /**
         * @brief Handle incoming xCHEESE transfers (instant redemption)
         * Users transfer xCHEESE to this contract with memo "unstake" for instant redemption
         */
        [[eosio::on_notify("xcheesetoken::transfer")]]
        void on_xcheese_transfer(name from, name to, asset quantity, string memo);

    private:
        // Helper functions
        void issue_xcheese(name to, asset amount);
        void retire_xcheese(asset amount);
        asset calculate_xcheese_for_cheese(asset cheese_in, const config_s& cfg);
        asset calculate_cheese_for_xcheese(asset xcheese_in, const config_s& cfg);
    };

} // namespace xcheese
