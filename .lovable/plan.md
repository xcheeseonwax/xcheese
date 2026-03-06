

# Update Token Contract Account Name + Max Supply + Fix Comment

## Changes needed across 5 files:

### 1. `contracts/xcheese/xcheese.hpp`
- **Line 24**: Remove duplicate "14%" comment, keep only "5%"
- **Line 54**: `"xcheestoken"_n` → `"xcheesetoken"_n`  (note: WAX account names are max 12 chars, `xcheesetoken` is exactly 12 ✓)
- **Line 176**: `"xcheestoken::transfer"` → `"xcheesetoken::transfer"`

### 2. `contracts/xcheese/xcheese.cpp`
- **Line 21**: Update comment — change `xcheestoken` → `xcheesetoken` and max supply from `100000000000.0000` → `21000000.0000`

### 3. `contracts/xcheestoken/Makefile`
- **Line 4**: `CONTRACT = xcheestoken` → `CONTRACT = xcheesetoken`
- **Line 35**: Update max supply from `100000000000.0000` → `21000000.0000` and account name

### 4. `src/lib/xcheese.ts`
- **Line 13**: `tokenContract: 'xcheestoken'` → `tokenContract: 'xcheesetoken'`

### 5. `src/lib/tokenRegistry.ts`
- **Line 25**: `contract: 'xcheesewaxxx'` → `contract: 'xcheesetoken'`

All 5 files updated in parallel. No logic changes — just account name alignment and max supply correction.

