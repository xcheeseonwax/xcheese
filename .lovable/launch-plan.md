# xCHEESE Launch Checklist — No-CLI Edition (waxblock.io + Anchor 1.3.12)

Everything below assumes you're working entirely from **Anchor desktop wallet** + **waxblock.io** (or bloks.io as a backup). No `cleos`, no terminal. The only thing you can't do this way is **compile the C++ contract** — that produces the `.wasm` + `.abi` files. Options for that are at the end of section 1.

Items are marked **[Anchor]**, **[waxblock]**, **[You — off-platform]**, or **[I do — in this codebase]**.

---

## 1. Smart contracts on WAX mainnet

### 1a. Create the two accounts
You need two WAX accounts whose names exactly match `src/lib/xcheese.ts`:
- `xcheeseliqst` — the liquid wrapper / staking contract
- `x.cheese` — the XCHEESE token contract

**[Anchor]** From an existing funded WAX account: Tools → Create Account (or use https://wax.bloks.io/wallet/create-account). For each account, set both `owner` and `active` keys to a key you control in Anchor. Fund each with ~50 WAX to start.

### 1b. Buy resources for each account
**[Anchor / waxblock]** On https://waxblock.io go to the account page → Resources tab:
- **RAM**: `xcheeseliqst` needs ~200 KB (buy ~300 KB to be safe). `x.cheese` needs ~50 KB plus growth per holder.
- **CPU / NET**: stake ~20 WAX to CPU and ~5 WAX to NET on `xcheeseliqst`. The contract needs CPU every time someone mints, redeems, or claims rewards. Staking from `xcheeseliqst` to itself also makes it eligible to vote (required in 1f).

### 1c. Compile the contracts to .wasm + .abi
You cannot do this from Anchor or waxblock. Pick one:
- **Easiest:** ask a WAX dev (Telegram WAX devs / waxdao community) to compile `contracts/xcheese/xcheese.cpp` + `xcheese.hpp` with WAX CDT and send you back `xcheeseliqst.wasm` + `xcheeseliqst.abi`. The build must use the contract name `xcheeseliqst` (`eosio-cpp -abigen -contract xcheeseliqst -I. -o xcheeseliqst.wasm xcheese.cpp`), otherwise the ABI comes out empty.
- **Self-serve, no install:** use an online CDT playground (e.g. https://eosstudio.io or a Gitpod with `cdt-cpp` preinstalled). Upload the two files, build, download the artifacts.
- For the **XCHEESE token contract** itself, use the prebuilt standard `eosio.token` WASM+ABI — it's already compiled and available from the EOSIO contracts repo; no compilation needed.

Save all four files somewhere you can drag-and-drop them in a browser.

### 1d. Deploy the XCHEESE token contract first
**[waxblock.io]** Go to `x.cheese` account page → **Contract** tab → **Deploy contract**. Drag in `eosio.token.wasm` and `eosio.token.abi`. Sign with Anchor.

Then push two actions to `x.cheese` (waxblock → Contract → Actions tab, or bloks.io → Contract):
1. **`create`**
   - issuer: `xcheeseliqst` ← critical — makes the liquid contract the issuer
   - maximum_supply: `21000000.0000 XCHEESE` (4 decimals, matches the CHEESE cap)
2. (No `issue` needed — `xcheeseliqst` will issue per-mint.)

Sign both with Anchor using the `x.cheese@active` key.

### 1e. Deploy the liquid wrapper contract
**[waxblock.io]** Go to `xcheeseliqst` account page → **Contract** tab → **Deploy contract**. Drag in `xcheeseliqst.wasm` and `xcheeseliqst.abi`. Sign with Anchor (uses `xcheeseliqst@active`).

### 1f. Grant the `eosio.code` permission
This is the second most common launch blocker. The contract sends inline actions (transfer CHEESE, swap on Alcor, delegate CPU, issue XCHEESE), and WAX requires the account's own `active` permission to authorize itself.

**[waxblock.io]** `xcheeseliqst` account page → **Permissions** tab → edit `active`:
- Add an authority: account `xcheeseliqst`, permission `eosio.code`, weight = current threshold (usually 1).
- Save / sign with Anchor (this requires the `owner` key).

After this, the page should show `active` with two authorities: your normal key **and** `xcheeseliqst@eosio.code`.

### 1g. Initialize the contract
**[waxblock.io]** `xcheeseliqst` → Contract → Actions → **`init`** (no parameters). Sign with Anchor.

This creates the config row with `cheese_backing = 0`, `xcheese_supply = 0`, `alcor_pool_id = 1252`.

### 1h. Verify / set the Alcor pool ID
**[waxblock.io]** Look up the current WAX↔CHEESE pool on https://wax.alcor.exchange. Confirm the pool ID is still `1252`. If different, push action **`setpoolid`** on `xcheeseliqst` with the correct number.

### 1i. Vote for block producers (required for vote rewards)
`claimrewards` calls `eosio::voterclaim`, which only pays out if the account is voting.

**[waxblock.io]** `xcheeseliqst` → **Voting** tab → vote for 1–30 producers (or pick a proxy like `eosphereiobp`). Sign with Anchor. You may also need a tiny `delegatebw` to itself first so it has staked WAX — do that via Actions tab → `eosio::delegatebw` with `from=xcheeseliqst`, `receiver=xcheeseliqst`, ~5 WAX each to CPU and NET.

### 1j. Mainnet smoke test (use tiny amounts)
All from **[Anchor]** as your normal user wallet:
1. Transfer **1.0000 CHEESE** from your wallet to `xcheeseliqst` with memo `mint`.
2. Open waxblock → `xcheeseliqst` → Tables → `config`. Confirm: `cheese_backing` grew by 0.9950, `xcheese_supply` increased. Check `eosio.null`'s CHEESE balance went up by 0.0050.
3. Check your own account on waxblock → Tokens — you should see XCHEESE.
4. Transfer that XCHEESE back to `xcheeseliqst` with memo `redeem`. Confirm CHEESE returns to your wallet and the config table updates symmetrically.
5. Wait a day for vote rewards, then push action `claimrewards` (anyone can call it). Watch the trace on waxblock to confirm WAX arrived and 20% was delegated to CPU. The other 80% stays as liquid WAX on `xcheeseliqst`.
6. Convert the liquid WAX with `swaprewards` (see 1l). Confirm CHEESE came back from `swap.alcor` and `cheese_backing` grew by that amount.

### 1k. Key custody now, lock later (publicly disclosed in Terms section 16 and About)
**Now:** keep the `xcheeseliqst@owner` key offline (cold storage / hardware wallet) and use it only for permission changes. Day-to-day actions use `active`. Note that the `active` key can also replace the contract code and move the vault's tokens, so it needs careful custody too.

**Later (target: roughly 60–90 days of stable operation after public launch; a target, not a promise):** make the contract immutable. Both permissions must change — locking `owner` alone is not enough, because the `active` key can still redeploy code and transfer backing.
1. First set up and test the `swapper` permission in 1l. `swaprewards` needs the contract's own authorization; without a working key for it, claimed WAX can never be converted to CHEESE.
2. Confirm the Alcor pool id is final — `setpoolid` can no longer be called afterwards.
3. **[waxblock.io]** `xcheeseliqst` → Permissions → edit `active`: remove the key, keep **only** `xcheeseliqst@eosio.code` (weight 1, threshold 1). Removing `eosio.code` would break Mint and Redeem.
4. Verify a Mint and a Redeem still work.
5. Last, edit `owner`: replace the key with the null key `EOS1111111111111111111111111111111114T1Anm`. This is irreversible.
6. Consider the same for `x.cheese` (its keys can replace the token contract code).
- After this nobody can fix bugs, upgrade, or recover tokens.
- When done, publish a new terms version and update the About roadmap card.

### 1l. Converting claimed WAX to CHEESE (`swaprewards`)
`swaprewards` is the only way the contract swaps WAX. It is not public, because the caller sets the price floor.

**How to run it [waxblock.io]:** `xcheeseliqst` → Contract → Actions → **`swaprewards`**
- `wax_to_swap`: e.g. `12.50000000 WAX` (8 decimals; must not exceed the liquid WAX balance)
- `min_cheese_out`: e.g. `340.0000 CHEESE` (4 decimals; must be above zero)

To pick `min_cheese_out`: enter the same WAX amount in the WAX→CHEESE swap on https://wax.alcor.exchange and use its "minimum received" figure at about 1% slippage. If the price has moved against you by the time the action runs, the whole transaction fails and nothing is lost — just get a fresh quote and retry.

**Dedicated low-risk key (recommended) [waxblock.io]:**
1. `xcheeseliqst` → Permissions → add a new permission `swapper`, parent `active`, with its own separate key.
2. Push `eosio::linkauth` with `account=xcheeseliqst`, `code=xcheeseliqst`, `type=swaprewards`, `requirement=swapper`.
3. Sign `swaprewards` with `xcheeseliqst@swapper` from then on. That key can do nothing except swap the contract's WAX into CHEESE that returns to the contract.

---

## 2. Frontend code prep [I do]

### 2a. Replace the Lovable default metadata in `index.html`
Current state is still the template placeholder, which blocks a clean publish. I'd set:
- `<title>` → e.g. `xCHEESE — Liquid wrapper for CHEESE on WAX`
- `<meta name="description">` → 1 sentence mentioning Mint, Redeem, WAX
- `<meta name="author">` → your project name
- `og:title`, `og:description`, `og:type="website"`, `og:url="/"`
- `twitter:card="summary_large_image"`, `twitter:title`, `twitter:description`
- Remove the `lovable.dev` placeholder `og:image` (a placeholder previews worse than nothing) — or replace with a real 1200×630 cover if you have one.
- `<link rel="canonical" href="/" />`

I'll ask you for the exact title/description copy before writing.

### 2b. Favicon
Replace `public/favicon.ico` with the cheese-gold mark. Upload an image and I'll wire it up.

### 2c. Sanity-check the config matches mainnet
Once contracts are deployed, I'll verify `XCHEESE_CONFIG` in `src/lib/xcheese.ts`:
- `contractAccount: 'xcheeseliqst'` ✓ already correct
- `tokenContract: 'x.cheese'` ✓ already correct
- `cheeseContract: 'cheeseburger'` ✓ already correct
- `alcorPoolId: 1252` — confirm against the actual on-chain pool

### 2d. Re-snapshot the contributor baseline
I'll re-run the snapshot script right before publish so the "Baseline as of …" date on the Protocol Contributions card is fresh, not 4 weeks old.

### 2e. Optional polish
- Add a route-level error boundary so RPC failures show a friendly message, not a white screen.
- Add a small footer line: "Contract: `xcheeseliqst`" linking to its waxblock.io page so anyone can verify on-chain.

---

## 3. Publishing the website (Lovable) [Mix]

- **[I do]** Run a security scan; address any criticals.
- **[You do]** Decide the Lovable slug (e.g. `xcheese` → `xcheese.lovable.app`).
- **[I do]** Publish.
- **[You do, optional]** Connect a custom domain in Project Settings → Domains (e.g. `xcheese.app`). Lovable can either sell you the domain directly or you connect one you own — both flows are in the same screen.
- **[You do]** After publish, paste the URL into the Twitter Card Validator and Facebook Sharing Debugger once each so social previews pick up the new OG tags.

---

## 4. Launch-day ops [You — off-platform]

- Announcement copy for X / Telegram / Discord. **Strictly use Mint / Redeem language** — never "stake", "yield", "APY", or "investment" (per your compliance rules).
- Pin a post listing: `xcheeseliqst` (wrapper), `x.cheese` (token), Alcor pool link, dapp URL, and a short "how it works" (1.5% mint fee → 1% backing, 0.5% nulled; instant redeem, no fee).
- Submit `xcheeseliqst` to any dapp directories you use (waxdao, bloks.io tags, alcor token list).
- Watch the first 24h: on waxblock, refresh the `config` table after each mint/redeem and confirm `cheese_backing / xcheese_supply` only ever moves in the expected direction.

---

## Suggested order

1. Section 2a + 2b (I update SEO + favicon — you provide copy + favicon image).
2. You go through section 1 with Anchor + waxblock and get to the smoke test in 1j passing.
3. I update 2c (verify config) + 2d (re-snapshot baseline).
4. I publish (section 3).
5. You do section 4.

## Out of scope

- Auditing the C++ contract (recommend a third-party review before mainnet if you have budget).
- Building the XCHEESE token contract — using the standard `eosio.token` is correct here.
- Marketing graphics / launch art.
