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
    
    // Mint fee: 1.5% total
    static constexpr uint16_t MINT_BACKING_FEE_BPS = 100;  // 1.0% added to backing
    static constexpr uint16_t MINT_NULL_FEE_BPS    = 50;   // 0.5% sent to eosio.null
    static constexpr uint16_t MINT_TOTAL_FEE_BPS   = 150;  // 1.5% total (sanity reference)

    // Redeem: no fee, no null
    
    // Token symbols
    static constexpr symbol CHEESE_SYMBOL = symbol("CHEESE", 4);
    static constexpr symbol XCHEESE_SYMBOL = symbol("XCHEESE", 4);
    static constexpr symbol WAX_SYMBOL = symbol("WAX", 8);
    
    // Contract accounts
    static constexpr name CHEESE_CONTRACT = "cheeseburger"_n;
    static constexpr name NULL_ACCOUNT = "eosio.null"_n;
    static constexpr name XCHEESE_TOKEN_CONTRACT = "x.cheese"_n;
    
    // WAX system contracts
    static constexpr name EOSIO_CONTRACT = "eosio"_n;
    static constexpr name EOSIO_TOKEN = "eosio.token"_n;
    
    // Alcor DEX
    static constexpr name ALCOR_SWAP_CONTRACT = "swap.alcor"_n;
    
    // WAX vote reward CPU delegation split (basis points)
    // 20% delegated to CPU (maintains vote weight), 80% left liquid for swaprewards
    static constexpr uint16_t CPU_STAKE_BPS = 2000;   // 20%

    // Minimum amounts
    static constexpr int64_t MIN_DEPOSIT_AMOUNT = 10000;  // 1.0000 CHEESE
    static constexpr int64_t MIN_UNSTAKE_AMOUNT = 10000;  // 1.0000 xCHEESE

    // Memo length limit
    static constexpr uint32_t MAX_MEMO_LENGTH = 256;

    // ============================================
    // TABLE STRUCTURES
    // ============================================

    struct [[eosio::table("config"), eosio::contract("xcheeseliqst")]] config_s {
        // Total CHEESE backing all xCHEESE
        asset cheese_backing = asset(0, CHEESE_SYMBOL);
        
        // Total xCHEESE tokens minted
        asset xcheese_supply = asset(0, XCHEESE_SYMBOL);
        
        // Alcor pool ID for WAX→CHEESE swaps
        uint64_t alcor_pool_id = 1252;
    };
    
    typedef singleton<"config"_n, config_s> config_table;
    typedef multi_index<"config"_n, config_s> config_table_abi;

    // ============================================
    // EXTERNAL TOKEN TABLE
    // ============================================
    
    struct account_s {
        asset balance;
        uint64_t primary_key() const { return balance.symbol.code().raw(); }
    };
    
    typedef multi_index<"accounts"_n, account_s> ext_accounts_table;

    // ============================================
    // CONTRACT CLASS
    // ============================================

    class [[eosio::contract("xcheeseliqst")]] xcheese_contract : public contract {
    public:
        using contract::contract;

        [[eosio::action]]
        void init();

        /**
         * @brief Set the Alcor pool ID for WAX→CHEESE swaps (admin only)
         */
        [[eosio::action]]
        void setpoolid(uint64_t pool_id);

        /**
         * @brief Claim WAX vote rewards and delegate 20% to CPU.
         * The remaining 80% stays liquid in the contract until swaprewards converts it.
         * Anyone can call — public action
         */
        [[eosio::action]]
        void claimrewards();

        /**
         * @brief Swap liquid WAX to CHEESE via Alcor with a mandatory minimum output.
         * Requires this contract's own authority (operator / linked keeper permission),
         * because the caller chooses the price floor. The swap reverts if Alcor would
         * return less than min_cheese_out, and the CHEESE can only return to this contract.
         */
        [[eosio::action]]
        void swaprewards(asset wax_to_swap, asset min_cheese_out);

        /**
         * @brief Handle incoming CHEESE transfers (minting / donations)
         */
        [[eosio::on_notify("cheeseburger::transfer")]]
        void on_cheese_transfer(name from, name to, asset quantity, string memo);

        /**
         * @brief Handle incoming xCHEESE transfers (instant redemption)
         */
        [[eosio::on_notify("x.cheese::transfer")]]
        void on_xcheese_transfer(name from, name to, asset quantity, string memo);

        /**
         * @brief Handle incoming WAX from vote rewards — delegate CPU + swap to CHEESE
         */
        [[eosio::on_notify("eosio.token::transfer")]]
        void on_wax_transfer(name from, name to, asset quantity, string memo);

    private:
        void issue_xcheese(name to, asset amount);
        void retire_xcheese(asset amount);
        asset calculate_xcheese_for_cheese(asset cheese_in, const config_s& cfg);
        asset calculate_cheese_for_xcheese(asset xcheese_in, const config_s& cfg);
        void swap_wax_to_cheese(asset wax_amount, asset min_cheese_out, uint64_t pool_id);
    };

} // namespace xcheese
