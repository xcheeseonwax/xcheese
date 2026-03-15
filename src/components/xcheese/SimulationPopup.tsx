import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { BarChart3, TrendingUp, Users, Flame, ArrowRight } from "lucide-react";

const actors = [
  { name: "A1", profile: "Whale, early depositor", deposit: "500,000", action: "Held entire position" },
  { name: "A2", profile: "Medium depositor", deposit: "300,000", action: "Redeemed 250k xCHEESE" },
  { name: "A3", profile: "Small depositor", deposit: "150,000", action: "Redeemed 80k xCHEESE" },
  { name: "A4", profile: "Late depositor", deposit: "200,000", action: "Deposited after A2 & A3 redeemed" },
  { name: "A5", profile: "Last depositor", deposit: "100,000", action: "Redeemed 30k xCHEESE" },
];

const timeline = [
  { day: "1", event: "A1 & A2 deposit (800k CHEESE total)", rate: "1.01396" },
  { day: "2", event: "A3 deposits 150k CHEESE", rate: "1.01558" },
  { day: "3", event: "Vote rewards claimed + A3 redeems 80k xCHEESE instantly", rate: "1.01971" },
  { day: "4", event: "A2 redeems 250k xCHEESE instantly", rate: "1.01987" },
  { day: "5", event: "A4 deposits 200k CHEESE", rate: "1.02241" },
  { day: "7", event: "Vote rewards claimed again", rate: "1.02265" },
  { day: "8", event: "A5 deposits 100k CHEESE", rate: "1.02388" },
  { day: "10", event: "A5 redeems 30k xCHEESE instantly", rate: "1.02552" },
];

export const SimulationPopup = () => {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="outline" size="lg" className="gap-2 border-primary/30 hover:border-primary/50">
          <BarChart3 className="w-5 h-5 text-primary" />
          View 10-Day Simulation
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-2xl max-h-[85vh] p-0">
        <DialogHeader className="px-6 pt-6 pb-0">
          <DialogTitle className="font-display text-2xl">
            10-Day Protocol <span className="text-gradient-cheese">Simulation</span>
          </DialogTitle>
          <p className="text-sm text-muted-foreground">
            5 actors, real fee math — showing how the exchange rate grows over time.
          </p>
        </DialogHeader>
        <ScrollArea className="h-[calc(85vh-100px)] px-6 pb-6">
          <div className="space-y-6 pt-4">

            {/* Key Result */}
            <div className="bg-primary/5 border border-primary/20 rounded-xl p-4 flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground uppercase tracking-wider mb-1">Exchange Rate</p>
                <div className="flex items-center gap-2">
                  <span className="font-mono text-lg text-muted-foreground">1.01015</span>
                  <ArrowRight className="w-4 h-4 text-primary" />
                  <span className="font-mono text-lg font-bold text-primary">1.02552</span>
                </div>
              </div>
              <div className="text-right">
                <p className="text-xs text-muted-foreground uppercase tracking-wider mb-1">10-Day Growth</p>
                <p className="font-mono text-2xl font-bold text-primary">+1.52%</p>
              </div>
            </div>

            {/* Actors */}
            <div>
              <h3 className="font-display font-semibold text-sm uppercase tracking-wider text-muted-foreground mb-3 flex items-center gap-2">
                <Users className="w-4 h-4" /> Actors
              </h3>
              <div className="space-y-2">
                {actors.map((a) => (
                  <div key={a.name} className="bg-muted/30 border border-border/50 rounded-lg p-3 flex items-start gap-3">
                    <span className="font-mono text-xs bg-primary/10 text-primary px-2 py-1 rounded font-bold shrink-0">{a.name}</span>
                    <div className="min-w-0">
                      <p className="text-sm font-medium">{a.profile} — <span className="text-primary">{a.deposit} CHEESE</span></p>
                      <p className="text-xs text-muted-foreground">{a.action}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Timeline */}
            <div>
              <h3 className="font-display font-semibold text-sm uppercase tracking-wider text-muted-foreground mb-3 flex items-center gap-2">
                <TrendingUp className="w-4 h-4" /> Timeline
              </h3>
              <div className="space-y-1">
                {timeline.map((t) => (
                  <div key={t.day} className="flex items-center gap-3 py-2 border-b border-border/30 last:border-0">
                    <span className="font-mono text-xs bg-muted px-2 py-1 rounded w-12 text-center shrink-0">Day {t.day}</span>
                    <p className="text-sm text-muted-foreground flex-1">{t.event}</p>
                    <span className="font-mono text-xs text-primary shrink-0">{t.rate}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Key Observations */}
            <div>
              <h3 className="font-display font-semibold text-sm uppercase tracking-wider text-muted-foreground mb-3 flex items-center gap-2">
                <Flame className="w-4 h-4" /> Key Takeaways
              </h3>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li className="flex gap-2"><span className="text-primary">•</span>Deposit fees (1% to backing, 0.5% burned) compound on <strong className="text-foreground">every new deposit</strong></li>
                <li className="flex gap-2"><span className="text-primary">•</span>Redemption burn fee (0.5%) reduces circulating supply permanently</li>
                <li className="flex gap-2"><span className="text-primary">•</span>WAX vote rewards add CHEESE backing without minting new xCHEESE</li>
                <li className="flex gap-2"><span className="text-primary">•</span>Instant redemption — no lockups, no cooldowns, funds accessible anytime</li>
                <li className="flex gap-2"><span className="text-primary">•</span>Exchange rate can only increase — fee-driven growth model</li>
              </ul>
            </div>

            {/* DEX Arbitrage */}
            <div className="bg-muted/30 border border-border/50 rounded-xl p-4">
              <h3 className="font-display font-semibold text-sm mb-2">DEX Arbitrage Band</h3>
              <div className="font-mono text-xs space-y-1 text-muted-foreground">
                <p>~1.040 ── Soft ceiling (deposit + sell arbitrage)</p>
                <p className="text-primary font-bold">1.025 ── Protocol rate (grows over time)</p>
                <p>~1.010 ── Hard floor (redeem arbitrage)</p>
              </div>
              <p className="text-xs text-muted-foreground mt-2">Every arbitrage interaction pays fees that increase the backing ratio.</p>
            </div>

          </div>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
};
