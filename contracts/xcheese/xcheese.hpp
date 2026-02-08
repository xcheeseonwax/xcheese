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
    
    // 72 hours in seconds
    static constexpr uint32_t COOLDOWN_SECONDS = 259200;
    
    // Split ratios (70% staked to cheesecheese, 30% liquid)
    static constexpr uint8_t FAUCET_PERCENT = 70;
    static constexpr uint8_t LIQUID_PERCENT = 30;
    
    // Instant unstake penalty (14%)
    static constexpr uint8_t INSTANT_UNSTAKE_PENALTY_PERCENT = 14;
    
    // Deposit fee (1% goes to backing, boosting existing holders)
    static constexpr uint8_t DEPOSIT_FEE_PERCENT = 1;
    
    // Unstake exit fee (1% stays in backing, boosting existing holders)
    static constexpr uint8_t UNSTAKE_FEE_PERCENT = 1;
    
    // Seconds per day for UTC day calculation
    static constexpr uint32_t SECONDS_PER_DAY = 86400;
    
    // Token symbols
    static constexpr symbol CHEESE_SYMBOL = symbol("CHEESE", 4);
    static constexpr symbol XCHEESE_SYMBOL = symbol("XCHEESE", 4);
    static constexpr symbol WAX_SYMBOL = symbol("WAX", 8);
    
    // Contract accounts
    static constexpr name CHEESE_CONTRACT = "cheeseburger"_n;
    static constexpr name STAKING_CONTRACT = "cheesecheese"_n;
    static constexpr name ALCOR_CONTRACT = "alcorammswap"_n;
    static constexpr name WAX_CONTRACT = "eosio.token"_n;
    static constexpr name SYSTEM_CONTRACT = "eosio"_n;
    
    // xCHEESE token contract (separate standard eosio.token)
    static constexpr name XCHEESE_TOKEN_CONTRACT = "xcheestoken"_n;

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
     */
    struct [[eosio::table("config")]] config_s {
        // Total CHEESE backing all xCHEESE (reserve + staked)
        asset cheese_backing = asset(0, CHEESE_SYMBOL);
        
        // Total xCHEESE tokens minted (tracked here for ratio calculations)
        asset xcheese_supply = asset(0, XCHEESE_SYMBOL);
        
        // CHEESE available for immediate unstakes
        asset liquid_reserve = asset(0, CHEESE_SYMBOL);
        
        // CHEESE currently staked to cheesecheese
        asset staked_to_faucet = asset(0, CHEESE_SYMBOL);
        
        // Sum of all pending user unstake claims
        asset pending_unstake_total = asset(0, CHEESE_SYMBOL);
        
        // Emergency unstake state
        bool emergency_unstake_pending = false;
        uint32_t emergency_unstake_time = 0;
        
        // Alcor V2 pool ID for WAX/CHEESE swaps
        uint64_t alcor_pool_id = 0;
    };
    
    typedef singleton<"config"_n, config_s> config_table;
    typedef multi_index<"config"_n, config_s> config_table_abi;

    /**
     * @brief Pending unstake records (scoped by user account)
     */
    struct [[eosio::table("unstakes")]] unstake_s {
        uint64_t id;                    // Primary key
        asset xcheese_burned;           // xCHEESE amount burned
        asset cheese_owed;              // CHEESE owed at burn-time ratio
        uint32_t request_time;          // When unstake was requested
        uint32_t available_time;        // request_time + 72 hours
        
        uint64_t primary_key() const { return id; }
        uint64_t by_available() const { return available_time; }
    };
    
    typedef multi_index<"unstakes"_n, unstake_s,
        indexed_by<"byavailable"_n, const_mem_fun<unstake_s, uint64_t, &unstake_s::by_available>>
    > unstakes_table;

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
         * @param alcor_pool_id - Alcor V2 pool ID for WAX/CHEESE swaps
         */
        [[eosio::action]]
        void init(uint64_t alcor_pool_id);

        /**
         * @brief Claim completed unstake
         * @param user - Account claiming unstake
         * @param unstake_id - ID of the unstake record
         */
        [[eosio::action]]
        void claimunstake(name user, uint64_t unstake_id);

        /**
         * @brief Process emergency unstake from cheesecheese (PUBLIC)
         * Anyone can call after 72h emergency cooldown
         */
        [[eosio::action]]
        void processemerg();

        /**
         * @brief Claim all yield sources (PUBLIC)
         * Anyone can call - automates vote rewards claim + WAX swap
         */
        [[eosio::action]]
        void claimyield();

        /**
         * @brief Handle incoming CHEESE transfers (staking)
         */
        [[eosio::on_notify("cheeseburger::transfer")]]
        void on_cheese_transfer(name from, name to, asset quantity, string memo);

        /**
         * @brief Handle incoming xCHEESE transfers (unstaking)
         * Users transfer xCHEESE to this contract to initiate unstake
         */
        [[eosio::on_notify("xcheestoken::transfer")]]
        void on_xcheese_transfer(name from, name to, asset quantity, string memo);

        /**
         * @brief Handle incoming WAX transfers (from Alcor swap)
         */
        [[eosio::on_notify("eosio.token::transfer")]]
        void on_wax_transfer(name from, name to, asset quantity, string memo);

    private:
        // Helper functions
        void issue_xcheese(name to, asset amount);
        void retire_xcheese(asset amount);
        asset get_wax_balance();
        void stake_to_faucet(asset amount);
        void unstake_from_faucet(asset amount);
        asset calculate_xcheese_for_cheese(asset cheese_in, const config_s& cfg);
        asset calculate_cheese_for_xcheese(asset xcheese_in, const config_s& cfg);
    };

} // namespace xcheese
