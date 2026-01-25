# xCHEESE Smart Contract Makefile
# Compiles the contract for WAX blockchain

CONTRACT = xcheese
CPP_FILE = $(CONTRACT).cpp
WASM_FILE = $(CONTRACT).wasm
ABI_FILE = $(CONTRACT).abi

# Compiler settings
CC = eosio-cpp
CFLAGS = -abigen -I.

# Default target
all: $(WASM_FILE)

# Compile the contract
$(WASM_FILE): $(CPP_FILE) $(CONTRACT).hpp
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
	@echo "Run: cleos push action $(CONTRACT) init '[ALCOR_POOL_ID]' -p $(CONTRACT)@active"
	@echo "Replace ALCOR_POOL_ID with the WAX/CHEESE pool ID from Alcor"

.PHONY: all clean deploy-testnet deploy-mainnet init
