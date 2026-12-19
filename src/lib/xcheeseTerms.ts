export const XCHEESE_TERMS_VERSION = '1.2';
export const XCHEESE_TERMS_DATE = '19 December 2026';

export const XCHEESE_ACKNOWLEDGMENTS = [
  'I have read and agree to the xCHEESE Terms of Use and Risk Disclaimer.',
  'I understand the contracts are experimental and unaudited, and I could lose all tokens I use with xCHEESE.',
  'I understand compensation is not guaranteed, that any community or protocol funds are finite and entirely discretionary, and I accept the liability limitations subject to rights that cannot lawfully be excluded.',
] as const;

export const XCHEESE_TERMS_SECTIONS = [
  {
    title: '1. Scope and voluntary acceptance',
    paragraphs: [
      'These terms concern the xCHEESE interface and your interaction with the xCHEESE smart contracts on WAX. Read the entire document before accepting. If you do not understand or accept the risks, do not use the transaction functions. Public information remains available without acceptance.',
      'Acceptance is separate from wallet approval. It does not authorize a transfer, give anyone your private keys, or replace your responsibility to review each transaction in Anchor. These terms do not establish a partnership, agency relationship or fiduciary duty.',
    ],
  },
  {
    title: '2. Experimental, open-source and unaudited',
    paragraphs: [
      'xCHEESE is new, experimental, open-source software. The xCHEESE implementation has not undergone an independent third-party security audit. Internal checks, tests, prior use, standard token code and publicly available source are not substitutes for an independent audit and do not establish safety.',
      'Bugs, unexpected interactions, permission errors, economic attacks or exploits may exist even if the interface appears to work correctly. You may lose some or all of the tokens you transfer or hold. Do not use tokens you cannot afford to lose.',
    ],
  },
  {
    title: '3. Contracts and token identity',
    paragraphs: [
      'The intended WAX mainnet accounts are x.cheese for the XCHEESE token, xcheeseliqst for the Mint/Redeem wrapper, and cheeseburger for CHEESE. The interface displays XCHEESE as xCHEESE. Verify the network, token contract, recipient, quantity, permissions and memo in your wallet before approving.',
      'A matching name or symbol does not prove a token is genuine. Counterfeit sites, tokens and wallet prompts may imitate this interface. Never share a private key or recovery phrase. Token transfers are not protected simply because you accessed a familiar-looking site.',
    ],
  },
  {
    title: '4. How Mint and Redeem work',
    paragraphs: [
      'Mint transfers CHEESE to xcheeseliqst with the memo mint. The configured Mint fee is 1.5%: 1% goes to CHEESE backing and 0.5% is nulled through eosio.null. Redeem transfers XCHEESE from x.cheese to xcheeseliqst with the memo redeem. Redeem has no protocol fee and no null. The minimum is 1.0000 CHEESE for Mint and 1.0000 xCHEESE for Redeem.',
      'Conversion is determined by contract accounting of CHEESE backing and xCHEESE supply, including initial-supply rules and integer rounding. Estimates shown by the interface are not guaranteed execution amounts. Rates can change before execution, and four-decimal token precision can produce differences between displayed estimates and actual receipts.',
      'The current design has no contractual lockup or cooldown for Mint/Redeem. This is a design characteristic, not a promise of uninterrupted access, solvency, successful redemption or recovery during an exploit or outage. CHEESE transferred to the wrapper is controlled by contract logic and account permissions, not by your wallet key alone.',
    ],
  },
  {
    title: '5. No price, liquidity or value guarantee',
    paragraphs: [
      'The internal conversion rate is a quantity of CHEESE per xCHEESE, not a guaranteed market price or fiat value. CHEESE and xCHEESE can lose market value or become difficult to trade. External pools may have little liquidity, unfavorable prices or prices that differ from the contract conversion rate.',
      'Past protocol contributions, historic fees, token nulling, demonstrations and community statements do not guarantee future contributions, availability, scarcity effects or price appreciation. xCHEESE does not promise a fixed 1:1 conversion rate. Nulling CHEESE elsewhere does not itself add CHEESE to this wrapper’s backing.',
    ],
  },
  {
    title: '6. Specific technology and execution risks',
    paragraphs: [
      'You accept risks including contract vulnerabilities; rounding and accounting errors; compromised administrative keys; changed account permissions or contract code; malicious or incorrect transactions; wallet failures; network congestion; CPU, NET or RAM shortages; halted block production; reorganizations; RPC or indexer outages; inaccurate or delayed data; phishing; and compromised devices.',
      'Third-party services, block producers, wallets, explorers, hosting providers and exchanges may fail or change their policies. Automated conversion through external pools can face slippage, insufficient liquidity, unfavorable transaction ordering or manipulation. A minimum-output check reduces some execution risks but does not eliminate them.',
      'A pending or failed-looking wallet request is not proof that a transaction did not execute. Check the chain before retrying. Neither a successful test nor an interface success message guarantees that future interactions are safe.',
    ],
  },
  {
    title: '7. Protocol contributions and vote-reward conversion',
    paragraphs: [
      'Contributions are voluntary or dependent on external protocol activity; no contributor is obligated by these terms to continue. Historical contribution tiles are cumulative transfer records, not a statement of the CHEESE currently available as backing. Transfers out, Mint/Redeem activity and incomplete indexed history can make those figures differ.',
      'Claiming WAX vote rewards does not immediately buy CHEESE. The current process allocates part of claimed WAX to CPU resources and leaves the remainder liquid for a separate operator-authorized conversion through Alcor. The interface enables conversion only for the connected xcheeseliqst operator at 50 WAX or more; this is an interface threshold, not a guarantee that every direct contract call has the same restriction.',
      'Conversion timing, execution, external protocol payments and any historical-fee drip are not guaranteed. WAX awaiting conversion is not CHEESE backing until the relevant CHEESE is received and accounted for by the wrapper.',
    ],
  },
  {
    title: '8. Wallet responsibility and irreversible transactions',
    paragraphs: [
      'You are responsible for wallet access, key security, device security, network selection and every approval you provide. Do not assume that an incorrect recipient, amount or memo can be corrected later. A CHEESE transfer with a memo other than mint may be treated as a contribution to backing rather than a Mint and may not produce xCHEESE for you.',
      'Blockchain transactions generally cannot be cancelled or reversed after execution. Nulled CHEESE is not recoverable through this interface. No developer, DAO participant or support contact is promising the ability to reverse transfers or recover lost keys or tokens.',
    ],
  },
  {
    title: '9. Eligibility and lawful use',
    paragraphs: [
      'You must have legal capacity to agree to these terms and authority to use the wallet and tokens involved. If acting for another person or entity, you must be authorized to do so. You are responsible for checking whether your use is lawful where you live and where you access the interface.',
      'Do not use the interface for unlawful activity, sanctions evasion, fraud, theft, unauthorized access or deliberate disruption. Do not use it where applicable law prohibits your participation. These terms do not represent regulatory approval, licensing or a determination that any particular legal classification applies.',
    ],
  },
  {
    title: '10. No advice or personal suitability assessment',
    paragraphs: [
      'Documentation, statistics, interface estimates and community communications are general technical information, not financial, legal, tax or other professional advice. No suitability assessment is made for you. Seek independent advice where appropriate and make your own decision about whether to interact.',
      'Calling xCHEESE a utility wrapper does not determine its legal treatment or remove obligations under applicable law. No statement in these terms guarantees regulatory status or that use will be permitted in every jurisdiction.',
    ],
  },
  {
    title: '11. Taxes, fees and your costs',
    paragraphs: [
      'You are responsible for records, reporting and any taxes or other legal obligations arising from your activity. Network resources, wallet services and external trading venues may involve costs distinct from the protocol Mint fee. The absence of a Redeem protocol fee does not mean every related action is cost-free.',
    ],
  },
  {
    title: '12. Protocol funds and no guaranteed compensation',
    paragraphs: [
      'xCHEESE does not provide insurance, a bailout, or an entitlement to reimbursement. While separate protocol or community funds may exist from time to time, those funds are finite, may not cover losses, and are not dedicated insurance pools. In the event of an exploit, bug, software failure, or financial loss, any decision to use available funds for recovery, bounties, or voluntary relief is entirely discretionary and voluntary. Users have no legal claim, property right, or contractual entitlement to any protocol funds.',
      'Any voluntary assistance does not create a continuing compensation obligation. Nothing in this section removes a remedy, refund or other right that applicable law requires and does not permit excluding.',
    ],
  },
  {
    title: '13. Disclaimer of warranties',
    paragraphs: [
      'To the maximum extent permitted by applicable law, the interface, software and information are provided AS IS and AS AVAILABLE, without express or implied warranties, including merchantability, fitness for a particular purpose, accuracy, availability, security or non-infringement. No guarantee is made that the software will be error-free, uninterrupted or suitable for your circumstances.',
      'Nothing excludes a warranty, guarantee or obligation that cannot lawfully be excluded.',
    ],
  },
  {
    title: '14. Assumption of risk and limitation of liability',
    paragraphs: [
      'You knowingly accept the risks described here and take responsibility for your voluntary interactions. To the maximum extent permitted by applicable law, the CHEESE team, protocol developers, interface maintainers, contributors, DAO members and affiliated entities disclaim liability for losses arising from use or inability to use xCHEESE, including token loss, data loss, service interruption and indirect or consequential loss.',
      'This clause is not a blanket immunity for wrongdoing. It does not exclude liability for fraud, deliberate misconduct, negligence where exclusion is prohibited, or any other liability that applicable law does not permit excluding. Membership in a DAO or contribution to open-source code does not by itself settle anyone’s legal responsibility.',
      'You are not required to waive non-excludable legal rights, reporting to authorities or truthful criticism. An acknowledgment of risk is not a guarantee that these limitations will be enforceable in every jurisdiction.',
    ],
  },
  {
    title: '15. Mandatory rights take priority',
    paragraphs: [
      'Nothing in these terms limits consumer protections, statutory guarantees or other mandatory rights and remedies that cannot lawfully be waived. These rights take priority over inconsistent wording, including the compensation and protocol-funds statement and liability limitations. If a clause is unenforceable, it applies only to the extent lawfully permitted, and the remaining clauses continue where lawful.',
    ],
  },
  {
    title: '16. Administrative controls, key custody and immutability roadmap',
    paragraphs: [
      'The interface may be changed, interrupted or discontinued. Access to a hosted page is separate from availability of contracts on WAX.',
      'As at the publication date of this version, the xCHEESE contracts are not immutable. The owner and active permissions of xcheeseliqst are each controlled by a single key held by one operator; the active permission additionally carries the contract’s own eosio.code authority so that the contract can send its own transfers. A person holding either key can replace the contract code, change the account permissions and sign transfers of tokens held by the account, including the CHEESE backing. The published contract source has no action that withdraws backing other than Redeem, but that does not restrict what these keys can do directly. The x.cheese token account is likewise controlled by single owner and active keys, which can replace the token contract code.',
      'The operator’s stated practice is to keep the xcheeseliqst owner key offline in cold storage and to use it only for permission changes. This is a statement of intended practice. It cannot be verified on-chain and is not a warranty. Offline custody reduces exposure to online compromise; it does not remove the risk of loss, theft, coercion, hardware failure or human error. The active key is used for routine operations and is more exposed.',
      'The stated intention is to remove person-held keys from the owner and active permissions after an observation period, targeted at roughly 60 to 90 days of stable operation following public launch. The intended end state is an owner permission set to an unusable null key and an active permission limited to the contract’s own eosio.code authority, so that the contract code and permissions can no longer be changed by anyone. A narrowly scoped permission limited to the reward-conversion action may remain. This is a target, not a commitment or a deadline: it may be delayed, changed or abandoned, and no date is promised. Until the change is completed and visible on-chain, treat the contracts as administratively controlled.',
      'Removing the keys would be irreversible. Afterwards nobody would be able to fix a defect, respond to an exploit, upgrade the contract or recover tokens, and configuration such as the Alcor pool used for reward conversion may no longer be changeable. Immutability removes administrative-key risk; it does not make the software safe, audited or free of defects.',
      'Do not assume administrative keys have been removed, contracts are immutable, future changes are impossible, or a dedicated operator permission eliminates all administrative risks. Statements in this section describe the position at publication and can become outdated. Check current on-chain code and permissions if these matters affect your decision.',
      'Updated terms will be published with a new version. You must review the version presented for your next interaction. New wording does not retroactively remove mandatory rights or change an already executed blockchain transaction. Continued access to public information is not treated by this gate as acceptance.',
    ],
  },
  {
    title: '17. Public-chain data and third-party services',
    paragraphs: [
      'WAX account names, transfers and transaction details are publicly visible on the chain. Connecting a wallet and submitting transactions requires communication with wallet and network services. Do not put private or sensitive information into transaction memos. Consult each external service’s own privacy information before using it.',
      'This acknowledgment is kept only in this page’s memory for the connected account and terms version. It is cleared on reload, leaving this page or changing wallets. It is not a signed legal receipt, an on-chain acceptance or a durable server record. This disclosure is not a complete privacy policy for every third-party service.',
    ],
  },
  {
    title: '18. Source code and third-party rights',
    paragraphs: [
      'Open-source availability does not mean the software is audited or free of defects. Any rights to copy, modify or distribute code are governed by the applicable source-code license, not by this disclaimer. Third-party trademarks, software and services remain subject to their own rights and terms.',
    ],
  },
  {
    title: '19. Interface gate and limits of acceptance',
    paragraphs: [
      'The Mint and Redeem controls require explicit acknowledgment through this interface. Acceptance does not submit a blockchain transaction. After accepting, review your amount and click Mint or Redeem again; Anchor remains the final signing step. Cancelling the terms dialog does not submit a transaction.',
      'This gate cannot prevent interactions made directly through explorers, other interfaces or blockchain tools. It does not modify the contracts, guarantee enforcement against outside users or prove that a particular person accepted the terms.',
    ],
  },
  {
    title: '20. Legal finalization notice',
    paragraphs: [
      'This is a technical risk disclosure and proposed set of interface terms, not a legal opinion or assurance of enforceability. No legal operator or formal legal contact is identified in this document. This may limit the certainty or enforceability of a legal agreement. No governing law, exclusive court, compulsory arbitration or class-action waiver is selected here; applicable law and mandatory rights still apply.',
      'Qualified legal review is required before relying on these terms as a legal agreement. The CHEESE team, protocol and DAO are descriptive references, not a representation that they are a single incorporated entity or that every contributor operates this interface.',
    ],
  },
] as const;