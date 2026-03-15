

# Rename "Exchange Rate" → "Conversion Rate"

Consistent with the user's choice: **Conversion Rate** for the ratio, **Mint** for depositing (already used), **Redeem** for withdrawing (already used).

## Files to Update

### `src/lib/xcheese.ts`
- `ExchangeRate` interface → `ConversionRate`
- `calculateExchangeRate()` → `calculateConversionRate()`
- Section comment: `EXCHANGE RATE CALCULATIONS` → `CONVERSION RATE`

### `src/hooks/useXCheeseStats.ts`
- Import rename: `calculateExchangeRate` → `calculateConversionRate`, `ExchangeRate` if imported
- `exchangeRate` property → `conversionRate`

### `src/components/xcheese/XCheeseStats.tsx`
- Heading: "Exchange Rate" → "Conversion Rate"

### `src/pages/XCheese.tsx`
- Toast messages: "exchange rate" → "conversion rate"

### `src/pages/About.tsx`
- Section title: "Exchange Rate Mechanics" → "Conversion Rate Mechanics"
- Body text: all "exchange rate" → "conversion rate" (5 occurrences)

