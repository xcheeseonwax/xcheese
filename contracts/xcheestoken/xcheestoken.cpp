#include "xcheestoken.hpp"

namespace xcheestoken {

    void xcheestoken_contract::create(name issuer, asset maximum_supply) {
        require_auth(get_self());
        
        auto sym = maximum_supply.symbol;
        check(sym.is_valid(), "Invalid symbol name");
        check(maximum_supply.is_valid(), "Invalid supply");
        check(maximum_supply.amount > 0, "Max supply must be positive");
        
        stats_table stats(get_self(), sym.code().raw());
        auto existing = stats.find(sym.code().raw());
        check(existing == stats.end(), "Token with symbol already exists");
        
        stats.emplace(get_self(), [&](auto& s) {
            s.supply.symbol = maximum_supply.symbol;
            s.max_supply = maximum_supply;
            s.issuer = issuer;
        });
    }

    void xcheestoken_contract::issue(name to, asset quantity, string memo) {
        auto sym = quantity.symbol;
        check(sym.is_valid(), "Invalid symbol name");
        check(memo.size() <= 256, "Memo too long");
        
        stats_table stats(get_self(), sym.code().raw());
        auto existing = stats.find(sym.code().raw());
        check(existing != stats.end(), "Token with symbol does not exist, create it first");
        const auto& st = *existing;
        
        // Allow issuer OR issuer's contract (eosio.code permission)
        check(has_auth(st.issuer), "Only issuer can issue tokens");
        
        check(quantity.is_valid(), "Invalid quantity");
        check(quantity.amount > 0, "Must issue positive quantity");
        check(quantity.symbol == st.supply.symbol, "Symbol mismatch");
        check(quantity.amount <= st.max_supply.amount - st.supply.amount, "Exceeds max supply");
        
        stats.modify(st, same_payer, [&](auto& s) {
            s.supply += quantity;
        });
        
        add_balance(to, quantity, st.issuer);
    }

    void xcheestoken_contract::retire(asset quantity, string memo) {
        auto sym = quantity.symbol;
        check(sym.is_valid(), "Invalid symbol name");
        check(memo.size() <= 256, "Memo too long");
        
        stats_table stats(get_self(), sym.code().raw());
        auto existing = stats.find(sym.code().raw());
        check(existing != stats.end(), "Token with symbol does not exist");
        const auto& st = *existing;
        
        // Allow issuer OR issuer's contract (eosio.code permission)
        check(has_auth(st.issuer), "Only issuer can retire tokens");
        
        check(quantity.is_valid(), "Invalid quantity");
        check(quantity.amount > 0, "Must retire positive quantity");
        check(quantity.symbol == st.supply.symbol, "Symbol mismatch");
        
        stats.modify(st, same_payer, [&](auto& s) {
            s.supply -= quantity;
        });
        
        // Retire from issuer's balance
        sub_balance(st.issuer, quantity);
    }

    void xcheestoken_contract::transfer(name from, name to, asset quantity, string memo) {
        check(from != to, "Cannot transfer to self");
        require_auth(from);
        check(is_account(to), "To account does not exist");
        
        auto sym = quantity.symbol.code();
        stats_table stats(get_self(), sym.raw());
        const auto& st = stats.get(sym.raw());
        
        require_recipient(from);
        require_recipient(to);
        
        check(quantity.is_valid(), "Invalid quantity");
        check(quantity.amount > 0, "Must transfer positive quantity");
        check(quantity.symbol == st.supply.symbol, "Symbol mismatch");
        check(memo.size() <= 256, "Memo too long");
        
        auto payer = has_auth(to) ? to : from;
        
        sub_balance(from, quantity);
        add_balance(to, quantity, payer);
    }

    void xcheestoken_contract::open(name owner, symbol symbol, name ram_payer) {
        require_auth(ram_payer);
        
        check(is_account(owner), "Owner account does not exist");
        
        auto sym_code_raw = symbol.code().raw();
        stats_table stats(get_self(), sym_code_raw);
        const auto& st = stats.get(sym_code_raw, "Symbol does not exist");
        check(st.supply.symbol == symbol, "Symbol precision mismatch");
        
        accounts_table accounts(get_self(), owner.value);
        auto it = accounts.find(sym_code_raw);
        
        if (it == accounts.end()) {
            accounts.emplace(ram_payer, [&](auto& a) {
                a.balance = asset{0, symbol};
            });
        }
    }

    void xcheestoken_contract::close(name owner, symbol symbol) {
        require_auth(owner);
        
        accounts_table accounts(get_self(), owner.value);
        auto it = accounts.find(symbol.code().raw());
        check(it != accounts.end(), "Balance row not found");
        check(it->balance.amount == 0, "Cannot close non-zero balance");
        accounts.erase(it);
    }

    void xcheestoken_contract::sub_balance(name owner, asset value) {
        accounts_table accounts(get_self(), owner.value);
        
        const auto& from = accounts.get(value.symbol.code().raw(), "No balance object found");
        check(from.balance.amount >= value.amount, "Overdrawn balance");
        
        if (from.balance.amount == value.amount) {
            accounts.erase(from);
        } else {
            accounts.modify(from, same_payer, [&](auto& a) {
                a.balance -= value;
            });
        }
    }

    void xcheestoken_contract::add_balance(name owner, asset value, name ram_payer) {
        accounts_table accounts(get_self(), owner.value);
        auto to = accounts.find(value.symbol.code().raw());
        
        if (to == accounts.end()) {
            accounts.emplace(ram_payer, [&](auto& a) {
                a.balance = value;
            });
        } else {
            accounts.modify(to, same_payer, [&](auto& a) {
                a.balance += value;
            });
        }
    }

} // namespace xcheestoken
