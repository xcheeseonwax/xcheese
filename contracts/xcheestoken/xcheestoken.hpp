#pragma once

#include <eosio/eosio.hpp>
#include <eosio/asset.hpp>
#include <eosio/system.hpp>

using namespace eosio;
using namespace std;

namespace xcheestoken {

    // ============================================
    // TABLE STRUCTURES
    // ============================================

    /**
     * @brief User token balances (scoped by account)
     */
    struct [[eosio::table("accounts")]] account_s {
        asset balance;
        
        uint64_t primary_key() const { return balance.symbol.code().raw(); }
    };
    
    typedef multi_index<"accounts"_n, account_s> accounts_table;

    /**
     * @brief Token statistics (scoped by symbol)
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

    class [[eosio::contract("xcheestoken")]] xcheestoken_contract : public contract {
    public:
        using contract::contract;

        /**
         * @brief Create a new token
         * @param issuer - Account authorized to issue tokens
         * @param maximum_supply - Maximum supply with symbol
         */
        [[eosio::action]]
        void create(name issuer, asset maximum_supply);

        /**
         * @brief Issue tokens to an account
         * @param to - Recipient account
         * @param quantity - Amount to issue
         * @param memo - Transfer memo
         */
        [[eosio::action]]
        void issue(name to, asset quantity, string memo);

        /**
         * @brief Retire tokens from circulation
         * @param quantity - Amount to retire
         * @param memo - Memo
         */
        [[eosio::action]]
        void retire(asset quantity, string memo);

        /**
         * @brief Transfer tokens between accounts
         * @param from - Sender account
         * @param to - Recipient account
         * @param quantity - Amount to transfer
         * @param memo - Transfer memo
         */
        [[eosio::action]]
        void transfer(name from, name to, asset quantity, string memo);

        /**
         * @brief Open a token balance for an account
         * @param owner - Account to open balance for
         * @param symbol - Token symbol
         * @param ram_payer - Account paying for RAM
         */
        [[eosio::action]]
        void open(name owner, symbol symbol, name ram_payer);

        /**
         * @brief Close a zero balance
         * @param owner - Account to close balance for
         * @param symbol - Token symbol
         */
        [[eosio::action]]
        void close(name owner, symbol symbol);

        /**
         * @brief Get token supply
         */
        static asset get_supply(name token_contract_account, symbol_code sym_code) {
            stats_table stats(token_contract_account, sym_code.raw());
            const auto& st = stats.get(sym_code.raw());
            return st.supply;
        }

        /**
         * @brief Get account balance
         */
        static asset get_balance(name token_contract_account, name owner, symbol_code sym_code) {
            accounts_table accounts(token_contract_account, owner.value);
            const auto& ac = accounts.get(sym_code.raw());
            return ac.balance;
        }

    private:
        void sub_balance(name owner, asset value);
        void add_balance(name owner, asset value, name ram_payer);
    };

} // namespace xcheestoken
