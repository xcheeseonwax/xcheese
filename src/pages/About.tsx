import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  Coins,
  TrendingUp,
  Shield,
  Zap,
  Clock,
  RefreshCw,
  Flame,
  ArrowDown,
  BarChart3,
} from "lucide-react";
import { SimulationPopup } from "@/components/xcheese/SimulationPopup";

const About = () => {
  return (
    <div className="min-h-screen bg-background">
      <Header />

      {/* Hero */}
      <section className="relative pt-32 pb-20 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-hero" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-gradient-glow animate-pulse-glow" />
        <div className="container mx-auto px-6 relative z-10">
          <div className="max-w-3xl mx-auto text-center">
            <h1 className="font-display text-4xl md:text-6xl font-bold mb-6">
              What is <span className="text-gradient-cheese">xCHEESE</span>?
            </h1>
            <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto">
              xCHEESE is a yield-bearing liquid staking token for CHEESE on the WAX blockchain.
              Think of it like LSWAX for WAX — you deposit CHEESE, receive xCHEESE, and your
              share grows in value over time as yield compounds into the backing.
            </p>
          </div>
        </div>
        <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-background to-transparent" />
      </section>

      {/* Key Principle */}
      <section className="py-16">
        <div className="container mx-auto px-6">
          <div className="max-w-3xl mx-auto">
            <Card className="bg-gradient-card border-primary/20 overflow-hidden relative">
              <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-cheese" />
              <CardContent className="p-8">
                <div className="flex items-start gap-4">
                  <div className="w-14 h-14 bg-primary/10 rounded-2xl flex items-center justify-center shrink-0">
                    <TrendingUp className="w-7 h-7 text-primary" />
                  </div>
                  <div>
                    <h2 className="font-display text-2xl font-bold mb-3">
                      1 xCHEESE &gt; 1 CHEESE — Always
                    </h2>
                    <p className="text-muted-foreground leading-relaxed mb-4">
                      Just like 1 LSWAX is always worth more than 1 WAX, <strong className="text-foreground">1 xCHEESE will always be worth more than 1 CHEESE</strong>.
                      This is by design. As yield compounds into the backing pool, each xCHEESE becomes redeemable
                      for increasingly more CHEESE. Fewer xCHEESE are minted per CHEESE deposited over time,
                      so the price of xCHEESE in CHEESE terms only goes up.
                    </p>
                    <div className="bg-muted/50 rounded-xl p-4 border border-border/50">
                      <p className="text-sm text-muted-foreground">
                        <strong className="text-foreground">Example:</strong> You deposit 100 CHEESE when the ratio is 1 xCHEESE = 1.5 CHEESE.
                        You receive ~65.68 xCHEESE (after the 1.5% deposit fee). Months later, if the ratio grows to
                        1 xCHEESE = 2.0 CHEESE, your 65.68 xCHEESE is now redeemable for ~131.36 CHEESE — a 31% gain
                        without doing anything.
                      </p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* How Staking Works */}
      <section className="py-16">
        <div className="container mx-auto px-6">
          <div className="max-w-3xl mx-auto">
            <h2 className="font-display text-3xl md:text-4xl font-bold mb-10 text-center">
              How <span className="text-gradient-cheese">Staking</span> Works
            </h2>

            {/* Deposit Flow */}
            <div className="space-y-6 mb-16">
              <h3 className="font-display text-xl font-semibold flex items-center gap-2">
                <Coins className="w-5 h-5 text-primary" />
                Depositing CHEESE → xCHEESE
              </h3>

              <div className="space-y-4">
                {[
                  {
                    step: "1",
                    text: "Connect your WAX wallet using the button in the top right corner",
                  },
                  {
                    step: "2",
                    text: "Enter the amount of CHEESE you want to stake on the Stake tab",
                  },
                  {
                    step: "3",
                    text: "A 1.5% deposit fee is applied — 1.0% goes to the backing pool (boosting the ratio for all existing holders) and 0.5% is permanently nulled",
                  },
                  {
                    step: "4",
                    text: "Approve the transaction in your wallet and you'll receive xCHEESE tokens based on the current exchange rate",
                  },
                ].map((item) => (
                  <div key={item.step} className="flex gap-4 items-start">
                    <div className="w-8 h-8 bg-primary/10 border border-primary/20 rounded-lg flex items-center justify-center shrink-0 font-mono text-sm text-primary font-bold">
                      {item.step}
                    </div>
                    <p className="text-muted-foreground pt-1">{item.text}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Unstake Options */}
            <div className="space-y-6">
              <h3 className="font-display text-xl font-semibold flex items-center gap-2">
                <ArrowDown className="w-5 h-5 text-primary" />
                Unstaking xCHEESE → CHEESE
              </h3>

              <div className="grid md:grid-cols-2 gap-4">
                {/* Standard */}
                <Card className="bg-gradient-card border-border/50">
                  <CardContent className="p-6">
                    <div className="flex items-center gap-2 mb-3">
                      <Clock className="w-5 h-5 text-primary" />
                      <h4 className="font-display font-semibold">Standard Unstake</h4>
                    </div>
                    <p className="text-sm text-muted-foreground mb-4">
                      Switch to the Unstake tab and select <strong className="text-foreground">Standard</strong>
                    </p>
                    <ul className="space-y-2 text-sm text-muted-foreground">
                      <li className="flex items-start gap-2">
                        <span className="text-primary mt-0.5">•</span>
                        72-hour cooldown period
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="text-primary mt-0.5">•</span>
                        0.5% null fee (sent to eosio.null)
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="text-primary mt-0.5">•</span>
                        Claim via claimunstake after cooldown
                      </li>
                    </ul>
                  </CardContent>
                </Card>

                {/* Instant */}
                <Card className="bg-gradient-card border-border/50">
                  <CardContent className="p-6">
                    <div className="flex items-center gap-2 mb-3">
                      <Zap className="w-5 h-5 text-primary" />
                      <h4 className="font-display font-semibold">Instant Unstake</h4>
                    </div>
                    <p className="text-sm text-muted-foreground mb-4">
                      Switch to the Unstake tab and select <strong className="text-foreground">Instant</strong>
                    </p>
                    <ul className="space-y-2 text-sm text-muted-foreground">
                      <li className="flex items-start gap-2">
                        <span className="text-primary mt-0.5">•</span>
                        Immediate CHEESE payout
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="text-primary mt-0.5">•</span>
                        5% penalty (4% → backing, 1% → nulled)
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="text-primary mt-0.5">•</span>
                        Requires sufficient liquid reserves
                      </li>
                    </ul>
                  </CardContent>
                </Card>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Triple Yield */}
      <section className="py-16 bg-gradient-card border-y border-border/50">
        <div className="container mx-auto px-6">
          <div className="max-w-3xl mx-auto">
            <h2 className="font-display text-3xl md:text-4xl font-bold mb-4 text-center">
              Yield <span className="text-gradient-cheese">Sources</span>
            </h2>
            <p className="text-muted-foreground text-center mb-10 max-w-2xl mx-auto">
              All yield auto-compounds into the CHEESE backing pool, increasing the exchange rate for every xCHEESE holder.
            </p>

            <div className="grid md:grid-cols-3 gap-4">
              {[
                {
                  icon: Flame,
                  title: "Protocol Fees",
                  desc: "Deposit fees (1% to backing), instant unstake penalties (4% to backing), and any external CHEESE donations all compound into the pool.",
                },
                {
                  icon: RefreshCw,
                  title: "Cheese Drip",
                  desc: "Funded by 5% of annual CHEESE token inflation, distributed via an escrow drip. This guarantees the xCHEESE backing constantly increases regardless of protocol or CheeseHub activity. A bot auto-compounds every 6 hours, but anyone can press the Claim Drip button on the dApp to compound manually at any time — fully permissionless.",
                },
                {
                  icon: BarChart3,
                  title: "CheeseHub Revenue",
                  desc: "Revenue from CheeseHub ecosystem contracts flows directly into the xCHEESE backing, further boosting the exchange rate:",
                  bullets: [
                    "cheesefeefee — 34% of revenue",
                    "cheeseads — 16% of revenue",
                    "cheeseburner — 10% of revenue",
                  ],
                },
              ].map((item) => (
                <Card key={item.title} className="bg-background border-border/50">
                  <CardContent className="p-6">
                    <div className="w-12 h-12 bg-primary/10 border border-primary/20 rounded-xl flex items-center justify-center mb-4">
                      <item.icon className="w-6 h-6 text-primary" />
                    </div>
                    <h3 className="font-display font-semibold mb-2">{item.title}</h3>
                    <p className="text-sm text-muted-foreground">{item.desc}</p>
                    {'bullets' in item && item.bullets && (
                      <ul className="mt-2 space-y-1 text-sm text-muted-foreground list-disc list-inside">
                        {(item as any).bullets.map((b: string) => (
                          <li key={b}>{b}</li>
                        ))}
                      </ul>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Liquidity Management */}
      <section className="py-16">
        <div className="container mx-auto px-6">
          <div className="max-w-3xl mx-auto">
            <h2 className="font-display text-3xl md:text-4xl font-bold mb-10 text-center">
              Liquidity <span className="text-gradient-cheese">Management</span>
            </h2>
            <p className="text-muted-foreground text-center mb-10 max-w-2xl mx-auto">
              The protocol maintains a <strong className="text-foreground">70/30 split</strong>: 70% of CHEESE backing is staked
              for yield, 30% is kept liquid for instant unstakes. Two automatic rebalancing mechanisms
              keep this ratio healthy.
            </p>

            <div className="grid md:grid-cols-2 gap-4">
              <Card className="bg-gradient-card border-border/50">
                <CardContent className="p-6">
                  <div className="flex items-center gap-2 mb-3">
                    <RefreshCw className="w-5 h-5 text-primary" />
                    <h3 className="font-display font-semibold">Rebalance Down</h3>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    If liquid reserves drop below <strong className="text-foreground">10%</strong> of backing, or if pending
                    unstake claims exceed available liquidity, the contract withdraws from cheesecheese to restore
                    the target ratio. After a 72-hour cooldown, anyone can call{" "}
                    <code className="bg-muted px-1.5 py-0.5 rounded text-xs">processrebal</code> to finalize.
                    During an active rebalance, <strong className="text-foreground">unstaking is paused</strong> to
                    keep liquidity stable while the cooldown completes. Deposits continue as normal but are kept
                    fully liquid. Once finalized, any surplus above the target is re-staked automatically.
                  </p>
                </CardContent>
              </Card>

              <Card className="bg-gradient-card border-border/50">
                <CardContent className="p-6">
                  <div className="flex items-center gap-2 mb-3">
                    <TrendingUp className="w-5 h-5 text-primary" />
                    <h3 className="font-display font-semibold">Rebalance Up</h3>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    If liquid reserves exceed <strong className="text-foreground">32%</strong> of backing (30% target + 2% buffer),
                    the surplus is automatically staked to cheesecheese. The buffer prevents frequent
                    small stake actions from minor fee accumulation.
                  </p>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </section>

      {/* Fee Table */}
      <section className="py-16 bg-gradient-card border-y border-border/50">
        <div className="container mx-auto px-6">
          <div className="max-w-3xl mx-auto">
            <h2 className="font-display text-3xl md:text-4xl font-bold mb-10 text-center">
              Fee <span className="text-gradient-cheese">Summary</span>
            </h2>

            <Card className="bg-background border-border/50 overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-border/50">
                      <th className="text-left p-4 font-display font-semibold text-foreground">Action</th>
                      <th className="text-left p-4 font-display font-semibold text-foreground">Fee</th>
                      <th className="text-left p-4 font-display font-semibold text-foreground">Destination</th>
                    </tr>
                  </thead>
                  <tbody className="text-muted-foreground">
                    <tr className="border-b border-border/30">
                      <td className="p-4 font-medium text-foreground">Deposit (stake)</td>
                      <td className="p-4">1.5% total</td>
                      <td className="p-4">1.0% → backing pool, 0.5% → nulled</td>
                    </tr>
                    <tr className="border-b border-border/30">
                      <td className="p-4 font-medium text-foreground">Standard Unstake</td>
                      <td className="p-4">0.5% null</td>
                      <td className="p-4">0.5% → nulled (eosio.null)</td>
                    </tr>
                    <tr>
                      <td className="p-4 font-medium text-foreground">Instant Unstake</td>
                      <td className="p-4">5% penalty</td>
                      <td className="p-4">4% → backing pool, 1% → nulled</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </Card>
          </div>
        </div>
      </section>

      {/* Security */}
      <section className="py-16">
        <div className="container mx-auto px-6">
          <div className="max-w-3xl mx-auto">
            <h2 className="font-display text-3xl md:text-4xl font-bold mb-10 text-center">
              <span className="text-gradient-cheese">Security</span> & Trust
            </h2>

            <div className="grid sm:grid-cols-2 gap-4">
              {[
                {
                  icon: Shield,
                  title: "No Admin Keys",
                  desc: "All yield claims are permissionless. Anyone can press the Claim Drip button or call processrebal. A bot auto-compounds every 6 hours, but manual claims are always available. No central points of failure.",
                },
                {
                  icon: Coins,
                  title: "Minimum Amounts",
                  desc: "1.0000 CHEESE minimum deposit, 1.0000 xCHEESE minimum unstake. Prevents dust attacks and rounding exploits.",
                },
                {
                  icon: Shield,
                  title: "Overflow Protection",
                  desc: "int128 arithmetic used for all ratio calculations. Memo length capped at 256 bytes to prevent RAM abuse.",
                },
                {
                  icon: Clock,
                  title: "Single Rebalance",
                  desc: "Only one rebalance withdrawal can be in-flight at a time, preventing state issues from overlapping cooldowns.",
                },
              ].map((item) => (
                <Card key={item.title} className="bg-gradient-card border-border/50">
                  <CardContent className="p-5">
                    <div className="flex items-center gap-3 mb-2">
                      <item.icon className="w-5 h-5 text-primary" />
                      <h3 className="font-display font-semibold">{item.title}</h3>
                    </div>
                    <p className="text-sm text-muted-foreground">{item.desc}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Simulation */}
      <section className="py-16">
        <div className="container mx-auto px-6">
          <div className="max-w-3xl mx-auto text-center">
            <h2 className="font-display text-3xl md:text-4xl font-bold mb-4">
              Protocol <span className="text-gradient-cheese">Simulation</span>
            </h2>
            <p className="text-muted-foreground mb-6 max-w-xl mx-auto">
              See a full 10-day, 5-actor simulation proving the exchange rate only goes up — with deposits, unstakes, rebalances, and drip.
            </p>
            <SimulationPopup />
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-glow opacity-50" />
        <div className="container mx-auto px-6 relative z-10 text-center">
          <h2 className="font-display text-3xl md:text-4xl font-bold mb-6">
            Ready to Grow Your <span className="text-gradient-cheese">CHEESE</span>?
          </h2>
          <Link to="/">
            <Button variant="hero" size="xl" className="gap-2 group">
              <Coins className="w-5 h-5" />
              Start Staking
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </Button>
          </Link>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default About;
