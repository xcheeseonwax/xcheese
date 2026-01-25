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
    
    // Minimum CHEESE staked to faucet for claims (5,000.0000 CHEESE)
    static constexpr int64_t MIN_FAUCET_STAKE = 50000000;
    
    // Split ratios (70% to faucet, 30% liquid)
    static constexpr uint8_t FAUCET_PERCENT = 70;
    static constexpr uint8_t LIQUID_PERCENT = 30;
    
    // Instant unstake penalty (25%)
    static constexpr uint8_t INSTANT_UNSTAKE_PENALTY_PERCENT = 25;
    
    // Seconds per day for UTC day calculation
    static constexpr uint32_t SECONDS_PER_DAY = 86400;
    
    // Token symbols
    static constexpr symbol CHEESE_SYMBOL = symbol("CHEESE", 4);
    static constexpr symbol XCHEESE_SYMBOL = symbol("XCHEESE", 4);
    static constexpr symbol WAX_SYMBOL = symbol("WAX", 8);
    
    // Contract accounts
    static constexpr name CHEESE_CONTRACT = "cheeseburger"_n;
    static constexpr name FAUCET_CONTRACT = "cheesefaucet"_n;
    static constexpr name STAKING_CONTRACT = "cheesecheese"_n;
    static constexpr name ALCOR_CONTRACT = "alcorammswap"_n;
    static constexpr name WAX_CONTRACT = "eosio.token"_n;
    static constexpr name SYSTEM_CONTRACT = "eosio"_n;

    // ============================================
    // TABLE STRUCTURES
    // ============================================

    /**
     * @brief Configuration singleton storing global state
     */
    struct [[eosio::table("config")]] config_s {
        // Total CHEESE backing all xCHEESE (reserve + staked)
        asset cheese_backing = asset(0, CHEESE_SYMBOL);
        
        // Total xCHEESE tokens minted
        asset xcheese_supply = asset(0, XCHEESE_SYMBOL);
        
        // CHEESE available for immediate unstakes
        asset liquid_reserve = asset(0, CHEESE_SYMBOL);
        
        // CHEESE currently staked to cheesecheese faucet
        asset staked_to_faucet = asset(0, CHEESE_SYMBOL);
        
        // Sum of all pending user unstake claims
        asset pending_unstake_total = asset(0, CHEESE_SYMBOL);
        
        // Emergency unstake state
        bool emergency_unstake_pending = false;
        uint32_t emergency_unstake_time = 0;
        
        // Last faucet claim timestamp (for UTC day check)
        uint32_t last_faucet_claim = 0;
        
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

    /**
     * @brief xCHEESE token balance (scoped by user account)
     */
    struct [[eosio::table("accounts")]] account_s {
        asset balance;
        
        uint64_t primary_key() const { return balance.symbol.code().raw(); }
    };
    
    typedef multi_index<"accounts"_n, account_s> accounts_table;

    /**
     * @brief Token stats (scoped by token symbol)
     */
    struct [[eosio::table("stat")]] stat_s {
        asset supply;
        asset max_supply;
        name issuer;
        
        uint64_t primary_key() const { return supply.symbol.code().raw(); }
    };
    
    typedef multi_index<"stat"_n, stat_s> stats_table;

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
         * @brief Request unstake of xCHEESE (72h cooldown)
         * @param user - Account requesting unstake
         * @param xcheese_amount - Amount of xCHEESE to burn
         */
        [[eosio::action]]
        void requestunstake(name user, asset xcheese_amount);

        /**
         * @brief Instant unstake of xCHEESE with 25% penalty
         * @param user - Account requesting instant unstake
         * @param xcheese_amount - Amount of xCHEESE to burn
         * @note User receives 75% of CHEESE value, 25% penalty added to liquid reserve (benefits all holders)
         */
        [[eosio::action]]
        void instantunstake(name user, asset xcheese_amount);

        /**
         * @brief Process emergency unstake from cheesecheese (PUBLIC)
         * Anyone can call after 72h emergency cooldown
         */
        [[eosio::action]]
        void processemerg();

        /**
         * @brief Claim completed unstake
         * @param user - Account claiming unstake
         * @param unstake_id - ID of the unstake record
         */
        [[eosio::action]]
        void claimunstake(name user, uint64_t unstake_id);

        /**
         * @brief Claim all yield sources (PUBLIC)
         * Anyone can call - automates faucet claim + vote rewards + WAX swap
         */
        [[eosio::action]]
        void claimyield();

        /**
         * @brief Handle incoming CHEESE transfers
         */
        [[eosio::on_notify("cheeseburger::transfer")]]
        void on_cheese_transfer(name from, name to, asset quantity, string memo);

        /**
         * @brief Handle incoming WAX transfers (from Alcor swap)
         */
        [[eosio::on_notify("eosio.token::transfer")]]
        void on_wax_transfer(name from, name to, asset quantity, string memo);

    private:
        // Helper functions
        void mint_xcheese(name to, asset amount);
        void burn_xcheese(name from, asset amount);
        void add_balance(name owner, asset value);
        void sub_balance(name owner, asset value);
        asset get_wax_balance();
        uint32_t get_utc_day(uint32_t timestamp);
        void stake_to_faucet(asset amount);
        void unstake_from_faucet(asset amount);
        asset calculate_xcheese_for_cheese(asset cheese_in, const config_s& cfg);
        asset calculate_cheese_for_xcheese(asset xcheese_in, const config_s& cfg);
    };

} // namespace xcheese
