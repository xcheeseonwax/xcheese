import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  Coins,
  Shield,
  Zap,
  Clock,
  RefreshCw,
  Flame,
  ArrowDown,
  BarChart3,
  Users,
  KeyRound,
} from "lucide-react";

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
              xCHEESE is the governance token of CheeseDAO on the WAX blockchain.
              It is minted by depositing CHEESE into a backing pool and can be
              redeemed at any time.
            </p>
          </div>
        </div>
        <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-background to-transparent" />
      </section>

      {/* Governance */}
      <section className="py-16">
        <div className="container mx-auto px-6">
          <div className="max-w-3xl mx-auto">
            <Card className="bg-gradient-card border-primary/20 overflow-hidden relative">
              <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-cheese" />
              <CardContent className="p-8">
                <div className="flex items-start gap-4">
                  <div className="w-14 h-14 bg-primary/10 rounded-2xl flex items-center justify-center shrink-0">
                    <Users className="w-7 h-7 text-primary" />
                  </div>
                  <div>
                    <h2 className="font-display text-2xl font-bold mb-3">
                      CheeseDAO Governance
                    </h2>
                    <p className="text-muted-foreground leading-relaxed mb-4">
                      xCHEESE holders participate in CheeseDAO governance.
                      Holding xCHEESE represents a voice in the direction of the
                      CHEESE ecosystem — from protocol parameters to treasury
                      decisions.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Conversion Rate Mechanics */}
      <section className="py-16 bg-gradient-card border-y border-border/50">
        <div className="container mx-auto px-6">
          <div className="max-w-3xl mx-auto">
            <Card className="bg-background border-border/50 overflow-hidden relative">
              <CardContent className="p-8">
                <h2 className="font-display text-2xl font-bold mb-3">
                  Conversion Rate Mechanics
                </h2>
                <p className="text-muted-foreground leading-relaxed mb-4">
                  The conversion rate between xCHEESE and CHEESE is determined by
                  the ratio of CHEESE in the backing pool to total xCHEESE in
                  circulation. As protocol fees are processed, this ratio may
                  change.
                </p>
                <div className="bg-muted/50 rounded-xl p-4 border border-border/50">
                  <p className="text-sm text-muted-foreground">
                    <strong className="text-foreground">Example:</strong> You
                    deposit 100 CHEESE when the ratio is 1 xCHEESE = 1.5 CHEESE.
                    You receive ~65.6666 xCHEESE (after the 1.5% mint fee). If
                    the ratio later updates to 1 xCHEESE = 2.0 CHEESE, your
                    65.6666 xCHEESE would be redeemable for ~131.3332 CHEESE based on
                    the updated ratio.
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-16">
        <div className="container mx-auto px-6">
          <div className="max-w-3xl mx-auto">
            <h2 className="font-display text-3xl md:text-4xl font-bold mb-10 text-center">
              How <span className="text-gradient-cheese">It</span> Works
            </h2>

            {/* Mint Flow */}
            <div className="space-y-6 mb-16">
              <h3 className="font-display text-xl font-semibold flex items-center gap-2">
                <Coins className="w-5 h-5 text-primary" />
                Minting xCHEESE
              </h3>

              <div className="space-y-4">
                {[
                  {
                    step: "1",
                    text: "Connect your WAX wallet using the button in the top right corner",
                  },
                  {
                    step: "2",
                    text: "Enter the amount of CHEESE you want to deposit on the Mint tab",
                  },
                  {
                    step: "3",
                    text: "A 1.5% mint fee is applied — 1% goes to the backing pool and 0.5% is nulled by sending CHEESE to eosio.null",
                  },
                  {
                    step: "4",
                    text: "Approve the transaction in your wallet and you'll receive xCHEESE tokens based on the current conversion rate",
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

            {/* Redeem */}
            <div className="space-y-6">
              <h3 className="font-display text-xl font-semibold flex items-center gap-2">
                <ArrowDown className="w-5 h-5 text-primary" />
                Redeeming xCHEESE → CHEESE
              </h3>

              <Card className="bg-gradient-card border-border/50">
                <CardContent className="p-6">
                  <div className="flex items-center gap-2 mb-3">
                    <Zap className="w-5 h-5 text-primary" />
                    <h4 className="font-display font-semibold">Instant Redemption</h4>
                  </div>
                  <p className="text-sm text-muted-foreground mb-4">
                    Switch to the Redeem tab, enter the amount, and confirm
                  </p>
                  <ul className="space-y-2 text-sm text-muted-foreground">
                    <li className="flex items-start gap-2">
                      <span className="text-primary mt-0.5">•</span>
                      Immediate CHEESE payout — no lockups or cooldowns
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-primary mt-0.5">•</span>
                      No redeem fee and no CHEESE nulled on redemption
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-primary mt-0.5">•</span>
                      Full proportional CHEESE amount at the current conversion rate
                    </li>
                  </ul>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </section>

      {/* Protocol Mechanics */}
      <section className="py-16 bg-gradient-card border-y border-border/50">
        <div className="container mx-auto px-6">
          <div className="max-w-3xl mx-auto">
            <h2 className="font-display text-3xl md:text-4xl font-bold mb-4 text-center">
              Protocol <span className="text-gradient-cheese">Mechanics</span>
            </h2>
            <p className="text-muted-foreground text-center mb-10 max-w-2xl mx-auto">
              The backing pool receives CHEESE from several protocol operations.
            </p>

            <div className="grid md:grid-cols-3 gap-4">
              {[
                {
                  icon: Flame,
                  title: "Protocol Fees",
                  desc: "Minting has a 1.5% fee: 1% goes to backing and 0.5% is nulled. External CHEESE contributions also flow into the backing pool.",
                },
                {
                  icon: RefreshCw,
                  title: "Vote Rewards",
                  desc: "Anyone can trigger the claim of WAX vote rewards. The claimed WAX is then converted to CHEESE via Alcor with a minimum-output floor and added to the backing pool.",
                },
                {
                  icon: BarChart3,
                  title: "CheeseHub Revenue",
                  desc: "Revenue from CheeseHub ecosystem contracts flows into the xCHEESE backing pool:",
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

      {/* Fee Table */}
      <section className="py-16">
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
                      <td className="p-4 font-medium text-foreground">Deposit (mint)</td>
                      <td className="p-4">1.5% total</td>
                      <td className="p-4">1.0% → backing pool; 0.5% → nulled (eosio.null)</td>
                    </tr>
                    <tr>
                      <td className="p-4 font-medium text-foreground">Redeem</td>
                      <td className="p-4">0% — no fee or null</td>
                      <td className="p-4">Full proportional CHEESE amount → your wallet</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </Card>
          </div>
        </div>
      </section>

      {/* Security */}
      <section className="py-16 bg-gradient-card border-y border-border/50">
        <div className="container mx-auto px-6">
          <div className="max-w-3xl mx-auto">
            <h2 className="font-display text-3xl md:text-4xl font-bold mb-10 text-center">
              <span className="text-gradient-cheese">Security</span> & Trust
            </h2>

            <div className="grid sm:grid-cols-2 gap-4">
              {[
                {
                  icon: Shield,
                  title: "Open Reward Claims",
                  desc: "Anyone can call claimrewards. Converting claimed WAX to CHEESE is run by the contract operator with a price floor, and the CHEESE can only go to the backing pool.",
                },
                {
                  icon: Coins,
                  title: "Minimum Amounts",
                  desc: "1.0000 CHEESE minimum deposit, 1.0000 xCHEESE minimum redeem. Prevents dust attacks and rounding exploits.",
                },
                {
                  icon: Shield,
                  title: "Overflow Protection",
                  desc: "int128 arithmetic used for all ratio calculations. Memo length capped at 256 bytes to prevent RAM abuse.",
                },
                {
                  icon: Clock,
                  title: "100% Reserve",
                  desc: "All CHEESE backing is held liquid in the contract. Instant redemption at the current conversion rate.",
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

            <Card className="mt-6 bg-background border-primary/20">
              <CardContent className="p-6 space-y-4">
                <div className="flex items-center gap-3">
                  <KeyRound className="w-5 h-5 text-primary" />
                  <h3 className="font-display font-semibold">Key Custody &amp; Immutability Roadmap</h3>
                </div>
                <p className="text-sm text-muted-foreground">
                  xCHEESE is not immutable yet. The contract accounts still have administrative keys, and this section explains what they can do and what is planned for them.
                </p>
                <ul className="space-y-3 text-sm text-muted-foreground">
                  <li>
                    <strong className="text-foreground">Today — single-operator control.</strong>{" "}
                    The owner and active permissions of xcheeseliqst are each held by one key. Either key can replace the contract code, change permissions and move tokens held by the account, including the CHEESE backing. The contract code itself has no action that withdraws backing other than Redeem.
                  </li>
                  <li>
                    <strong className="text-foreground">Custody — owner key kept offline.</strong>{" "}
                    The operator&apos;s stated practice is to keep the owner key in cold storage and use it only for permission changes. This cannot be verified on-chain and reduces, but does not remove, key risk.
                  </li>
                  <li>
                    <strong className="text-foreground">Planned — remove the keys.</strong>{" "}
                    After an observation period targeted at roughly 60–90 days of stable operation following public launch, the intention is to set the owner permission to an unusable null key and limit the active permission to the contract&apos;s own code authority. A narrowly scoped permission for reward conversion may remain. This is a target, not a promise or a deadline.
                  </li>
                  <li>
                    <strong className="text-foreground">After that — no fixes either.</strong>{" "}
                    Once the keys are removed, nobody can change the code, repair a defect or recover tokens. Immutability removes key risk; it does not make the software audited or free of defects.
                  </li>
                </ul>
                <p className="text-sm text-muted-foreground">
                  Verify the current permissions yourself on{" "}
                  <a href="https://waxblock.io/account/xcheeseliqst#keys" target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">waxblock.io</a>
                  {" "}before relying on any of this, and read the{" "}
                  <Link to="/terms" className="text-primary hover:underline">Terms of Use &amp; Risk Disclaimer</Link>.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-glow opacity-50" />
        <div className="container mx-auto px-6 relative z-10 text-center">
          <h2 className="font-display text-3xl md:text-4xl font-bold mb-6">
            Get Started with <span className="text-gradient-cheese">xCHEESE</span>
          </h2>
          <Link to="/">
            <Button variant="hero" size="xl" className="gap-2 group">
              <Coins className="w-5 h-5" />
              Mint xCHEESE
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
