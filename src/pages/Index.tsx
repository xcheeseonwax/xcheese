import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Link } from "react-router-dom";
import { 
  ArrowRight, 
  Sparkles, 
  TrendingUp, 
  Shield, 
  Zap, 
  Clock,
  Coins,
  RefreshCw,
  ChevronRight,
  BarChart3,
  Lock,
  Users
} from "lucide-react";

const Index = () => {
  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      {/* Hero Section */}
      <section className="relative min-h-screen flex items-center justify-center overflow-hidden pt-16">
        {/* Background effects */}
        <div className="absolute inset-0 bg-gradient-hero" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-gradient-glow animate-pulse-glow" />
        
        {/* Floating orbs */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-1/4 left-[10%] w-64 h-64 bg-primary/10 rounded-full blur-3xl animate-float" />
          <div className="absolute bottom-1/4 right-[10%] w-48 h-48 bg-accent/10 rounded-full blur-3xl animate-float" style={{ animationDelay: "2s" }} />
          <div className="absolute top-1/3 right-[20%] w-32 h-32 bg-primary/5 rounded-full blur-2xl animate-float" style={{ animationDelay: "1s" }} />
        </div>
        
        {/* Grid pattern overlay */}
        <div 
          className="absolute inset-0 opacity-[0.02]"
          style={{
            backgroundImage: `linear-gradient(hsl(var(--primary)) 1px, transparent 1px), linear-gradient(90deg, hsl(var(--primary)) 1px, transparent 1px)`,
            backgroundSize: '50px 50px'
          }}
        />
        
        <div className="container mx-auto px-6 relative z-10">
          <div className="max-w-4xl mx-auto text-center">
            {/* Badge */}
            <div className="inline-flex items-center gap-2 bg-primary/10 border border-primary/20 px-4 py-2 rounded-full mb-8 animate-slide-up">
              <Sparkles className="w-4 h-4 text-primary" />
              <span className="text-sm font-medium text-primary">
                Liquid Staking on WAX
              </span>
            </div>
            
            {/* Main headline */}
            <h1 className="font-display text-5xl md:text-7xl lg:text-8xl font-bold mb-6 animate-slide-up leading-tight" style={{ animationDelay: "0.1s" }}>
              Stake Once,
              <br />
              <span className="text-gradient-cheese">Earn Forever</span>
            </h1>
            
            {/* Subtitle */}
            <p className="text-lg md:text-xl text-muted-foreground mb-10 max-w-2xl mx-auto animate-slide-up" style={{ animationDelay: "0.2s" }}>
              xCHEESE is a yield-bearing wrapper for CHEESE. Triple yield sources, 
              auto-compounding rewards, fully permissionless. Just stake and watch your cheese grow.
            </p>
            
            {/* CTA buttons */}
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 animate-slide-up" style={{ animationDelay: "0.3s" }}>
              <Link to="/xcheese">
                <Button variant="hero" size="xl" className="gap-2 group">
                  Start Staking
                  <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </Button>
              </Link>
              <a href="#how-it-works">
                <Button variant="outline" size="xl" className="gap-2">
                  Learn More
                  <ChevronRight className="w-5 h-5" />
                </Button>
              </a>
            </div>
            
            {/* Stats */}
            <div className="grid grid-cols-3 gap-4 md:gap-8 mt-20 max-w-2xl mx-auto animate-slide-up" style={{ animationDelay: "0.4s" }}>
              <div className="text-center p-4 rounded-2xl bg-card/50 border border-border/50">
                <div className="font-display text-3xl md:text-4xl font-bold text-gradient-cheese">~15%</div>
                <div className="text-sm text-muted-foreground mt-1">Est. APY</div>
              </div>
              <div className="text-center p-4 rounded-2xl bg-card/50 border border-border/50">
                <div className="font-display text-3xl md:text-4xl font-bold text-gradient-cheese">3x</div>
                <div className="text-sm text-muted-foreground mt-1">Yield Sources</div>
              </div>
              <div className="text-center p-4 rounded-2xl bg-card/50 border border-border/50">
                <div className="font-display text-3xl md:text-4xl font-bold text-gradient-cheese">24/7</div>
                <div className="text-sm text-muted-foreground mt-1">Auto-Compound</div>
              </div>
            </div>
          </div>
        </div>
        
        {/* Bottom gradient fade */}
        <div className="absolute bottom-0 left-0 right-0 h-48 bg-gradient-to-t from-background to-transparent" />
      </section>
      
      {/* Features Section */}
      <section id="how-it-works" className="py-24 relative">
        <div className="container mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="font-display text-3xl md:text-5xl font-bold mb-4">
              How <span className="text-gradient-cheese">xCHEESE</span> Works
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              A simple, powerful liquid staking mechanism that maximizes your CHEESE yield
            </p>
          </div>
          
          <div className="grid md:grid-cols-3 gap-6 max-w-5xl mx-auto">
            {/* Step 1 */}
            <Card className="bg-gradient-card border-border/50 hover:border-primary/30 transition-all group">
              <CardContent className="pt-8 pb-8">
                <div className="w-16 h-16 bg-primary/10 border border-primary/20 rounded-2xl flex items-center justify-center mb-6 group-hover:shadow-glow-sm transition-shadow">
                  <Coins className="w-8 h-8 text-primary" />
                </div>
                <div className="text-primary font-mono text-sm mb-2">Step 01</div>
                <h3 className="font-display text-xl font-semibold mb-3">Stake CHEESE</h3>
                <p className="text-muted-foreground text-sm leading-relaxed">
                  Deposit your CHEESE and receive xCHEESE tokens. 70% goes to faucet staking, 
                  30% stays liquid for instant unstakes.
                </p>
              </CardContent>
            </Card>
            
            {/* Step 2 */}
            <Card className="bg-gradient-card border-border/50 hover:border-primary/30 transition-all group">
              <CardContent className="pt-8 pb-8">
                <div className="w-16 h-16 bg-primary/10 border border-primary/20 rounded-2xl flex items-center justify-center mb-6 group-hover:shadow-glow-sm transition-shadow">
                  <Zap className="w-8 h-8 text-primary" />
                </div>
                <div className="text-primary font-mono text-sm mb-2">Step 02</div>
                <h3 className="font-display text-xl font-semibold mb-3">Triple Yield</h3>
                <p className="text-muted-foreground text-sm leading-relaxed">
                  Earn from three sources: faucet rewards, WAX vote rewards, and WAX→CHEESE swaps. 
                  All claimed publicly and auto-compounded.
                </p>
              </CardContent>
            </Card>
            
            {/* Step 3 */}
            <Card className="bg-gradient-card border-border/50 hover:border-primary/30 transition-all group">
              <CardContent className="pt-8 pb-8">
                <div className="w-16 h-16 bg-primary/10 border border-primary/20 rounded-2xl flex items-center justify-center mb-6 group-hover:shadow-glow-sm transition-shadow">
                  <TrendingUp className="w-8 h-8 text-primary" />
                </div>
                <div className="text-primary font-mono text-sm mb-2">Step 03</div>
                <h3 className="font-display text-xl font-semibold mb-3">Growing Value</h3>
                <p className="text-muted-foreground text-sm leading-relaxed">
                  Your xCHEESE balance stays constant, but represents more CHEESE over time 
                  as yield compounds into the backing.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>
      
      {/* Benefits Section */}
      <section className="py-24 relative bg-gradient-card border-y border-border/50">
        <div className="container mx-auto px-6">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <div>
              <h2 className="font-display text-3xl md:text-4xl font-bold mb-6">
                Built for <span className="text-gradient-cheese">DeFi Native</span> Users
              </h2>
              <p className="text-muted-foreground mb-8">
                xCHEESE combines the best of liquid staking with WAX's unique yield opportunities. 
                No lock-ups, no complexity—just pure yield optimization.
              </p>
              
              <div className="space-y-6">
                <div className="flex gap-4">
                  <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center shrink-0">
                    <Shield className="w-6 h-6 text-primary" />
                  </div>
                  <div>
                    <h4 className="font-semibold mb-1">Fully Permissionless</h4>
                    <p className="text-sm text-muted-foreground">
                      Anyone can call yield claims. No admin keys, no central points of failure.
                    </p>
                  </div>
                </div>
                
                <div className="flex gap-4">
                  <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center shrink-0">
                    <RefreshCw className="w-6 h-6 text-primary" />
                  </div>
                  <div>
                    <h4 className="font-semibold mb-1">Auto-Compounding</h4>
                    <p className="text-sm text-muted-foreground">
                      All rewards automatically compound into the backing. No manual claiming needed.
                    </p>
                  </div>
                </div>
                
                <div className="flex gap-4">
                  <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center shrink-0">
                    <Clock className="w-6 h-6 text-primary" />
                  </div>
                  <div>
                    <h4 className="font-semibold mb-1">72h Unstake Cooldown</h4>
                    <p className="text-sm text-muted-foreground">
                      Request unstake anytime. Your CHEESE is available after a 72-hour cooldown.
                    </p>
                  </div>
                </div>
              </div>
            </div>
            
            {/* Visual */}
            <div className="relative">
              <div className="aspect-square max-w-md mx-auto relative">
                {/* Central glow */}
                <div className="absolute inset-0 bg-gradient-glow" />
                
                {/* Center logo */}
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2">
                  <div className="w-32 h-32 bg-gradient-cheese rounded-3xl animate-melt shadow-neon flex items-center justify-center">
                    <span className="font-display text-4xl font-bold text-background">x</span>
                  </div>
                </div>
                
                {/* Orbiting elements */}
                <div className="absolute inset-8">
                  <div className="absolute top-0 left-1/2 -translate-x-1/2 animate-float">
                    <div className="p-3 bg-card border border-border rounded-xl">
                      <BarChart3 className="w-6 h-6 text-primary" />
                    </div>
                  </div>
                  <div className="absolute bottom-0 left-1/2 -translate-x-1/2 animate-float" style={{ animationDelay: "1s" }}>
                    <div className="p-3 bg-card border border-border rounded-xl">
                      <Lock className="w-6 h-6 text-primary" />
                    </div>
                  </div>
                  <div className="absolute left-0 top-1/2 -translate-y-1/2 animate-float" style={{ animationDelay: "0.5s" }}>
                    <div className="p-3 bg-card border border-border rounded-xl">
                      <Zap className="w-6 h-6 text-primary" />
                    </div>
                  </div>
                  <div className="absolute right-0 top-1/2 -translate-y-1/2 animate-float" style={{ animationDelay: "1.5s" }}>
                    <div className="p-3 bg-card border border-border rounded-xl">
                      <Users className="w-6 h-6 text-primary" />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
      
      {/* CTA Section */}
      <section className="py-24 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-glow opacity-50" />
        
        <div className="container mx-auto px-6 relative z-10">
          <div className="max-w-3xl mx-auto text-center">
            <h2 className="font-display text-3xl md:text-5xl font-bold mb-6">
              Ready to Grow Your <span className="text-gradient-cheese">CHEESE</span>?
            </h2>
            <p className="text-muted-foreground mb-10 text-lg">
              Join the xCHEESE protocol and start earning automated yield today. 
              No minimum, no lock-ups, just pure compounding power.
            </p>
            
            <Link to="/xcheese">
              <Button variant="hero" size="xl" className="gap-2 group">
                <Coins className="w-5 h-5" />
                Launch App
                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </Button>
            </Link>
          </div>
        </div>
      </section>
      
      <Footer />
    </div>
  );
};

export default Index;
