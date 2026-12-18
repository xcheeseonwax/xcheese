# xCHEESE Smart Contract Makefile
# Compiles the contract for WAX blockchain

# CONTRACT is the on-chain account name and must match the
# [[eosio::contract("xcheeseliqst")]] attribute in xcheese.hpp, otherwise
# the generated ABI comes out empty.
CONTRACT = xcheeseliqst
SOURCE = xcheese
CPP_FILE = $(SOURCE).cpp
WASM_FILE = $(CONTRACT).wasm
ABI_FILE = $(CONTRACT).abi

# Compiler settings
CC = eosio-cpp
CFLAGS = -abigen -contract $(CONTRACT) -I.

# Default target
all: $(WASM_FILE)

# Compile the contract
$(WASM_FILE): $(CPP_FILE) $(SOURCE).hpp
	$(CC) $(CFLAGS) -o $(WASM_FILE) $(CPP_FILE)

# Clean build artifacts
clean:
	rm -f $(WASM_FILE) $(ABI_FILE)

# Deploy to testnet (requires cleos configured)
deploy-testnet:
	cleos -u https://testnet.waxsweden.org set contract $(CONTRACT) . $(WASM_FILE) $(ABI_FILE) -p $(CONTRACT)@active

# Deploy to mainnet (requires cleos configured)
deploy-mainnet:
	cleos -u https://wax.greymass.com set contract $(CONTRACT) . $(WASM_FILE) $(ABI_FILE) -p $(CONTRACT)@active

# Initialize contract after deployment
init:
	@echo "Run: cleos push action $(CONTRACT) init '[]' -p $(CONTRACT)@active"

.PHONY: all clean deploy-testnet deploy-mainnet init
