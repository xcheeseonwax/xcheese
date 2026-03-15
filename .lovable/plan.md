

# Compliance-Focused About Page Rewrite

## Overview

Rewrite the About page to lead with **governance** as xCHEESE's primary function, remove all promissory/investment language, delete the simulation section, and use neutral mechanical descriptions throughout.

## Key Changes to `src/pages/About.tsx`

### 1. New Hero — Lead with Governance
- "xCHEESE is the governance token of CheeseDAO on the WAX blockchain. It is minted by depositing CHEESE into a backing pool and can be redeemed at any time."
- Remove "grows in value over time" and "compound into the backing"

### 2. New Section: "Governance" (replaces Key Principle position)
- Explain that xCHEESE holders participate in CheeseDAO governance
- Holding xCHEESE represents a voice in the direction of the CHEESE ecosystem
- This becomes the lead narrative — the token exists for governance, the wrapper mechanics are secondary

### 3. Key Principle Card — Neutral Reframe
- Remove LSWAX comparison entirely
- Remove "price only goes up" language
- Title: "Exchange Rate Mechanics" instead of "1 xCHEESE > 1 CHEESE — Always"
- Body: "The exchange rate between xCHEESE and CHEESE is determined by the ratio of CHEESE in the backing pool to total xCHEESE in circulation. As protocol fees are processed, this ratio may change."
- Example box: Keep the math but remove "31% gain without doing anything" — instead: "your 65.68 xCHEESE would be redeemable for ~131.36 CHEESE based on the updated ratio"

### 4. Rename "Backing Growth" → "Protocol Mechanics"
- Subtitle: "The backing pool receives CHEESE from several protocol operations." (not "increasing the exchange rate for every holder")
- "Vote Rewards" desc: remove "added to backing" growth framing — just describe the mechanical flow
- "CheeseHub Revenue" desc: remove "further boosting the exchange rate" — just "flows into the backing pool"

### 5. Remove Simulation Section (lines 301-314)
- Delete the entire section
- Remove `SimulationPopup` import
- `SimulationPopup.tsx` file can remain (not breaking anything) or be deleted

### 6. CTA — Neutral
- "Ready to Grow Your CHEESE?" → "Get Started with xCHEESE"

### 7. Remove unused imports
- Remove `TrendingUp` (replaced with governance icon like `Vote` or `Users`), `SimulationPopup`

### Icons
- Add `Vote` or `Users` from lucide-react for the governance section

## File Changes

| File | Change |
|------|--------|
| `src/pages/About.tsx` | Full rewrite per above — governance-first narrative, remove simulation, neutral language |

