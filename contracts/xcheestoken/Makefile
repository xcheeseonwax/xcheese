# xCHEESE Token Contract Makefile
# Standard eosio.token implementation for tradeable xCHEESE

CONTRACT = xcheestoken
ACCOUNT = x.cheese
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
	cleos -u https://testnet.waxsweden.org set contract $(ACCOUNT) . $(WASM_FILE) $(ABI_FILE) -p $(ACCOUNT)@active

# Deploy to mainnet (requires cleos configured)
deploy-mainnet:
	cleos -u https://wax.greymass.com set contract $(ACCOUNT) . $(WASM_FILE) $(ABI_FILE) -p $(ACCOUNT)@active

# Initialize token after deployment
# Replace STAKING_CONTRACT with the xcheeseliqst account name
init:
	@echo "Run: cleos push action $(ACCOUNT) create '[\"xcheeseliqst\", \"21000000.0000 XCHEESE\"]' -p $(ACCOUNT)@active"
	@echo "This creates xCHEESE with xcheeseliqst as the authorized issuer"

.PHONY: all clean deploy-testnet deploy-mainnet init
