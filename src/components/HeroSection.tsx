import { Button } from "@/components/ui/button";
import { CheeseHole } from "./CheeseHole";
import { ArrowRight, Sparkles } from "lucide-react";

export const HeroSection = () => {
  return (
    <section className="relative min-h-screen bg-gradient-hero flex items-center justify-center overflow-hidden pt-16">
      {/* Decorative cheese holes */}
      <div className="absolute inset-0 pointer-events-none">
        <CheeseHole size="xl" className="absolute top-20 left-[10%] animate-float" delay={0} />
        <CheeseHole size="lg" className="absolute top-32 right-[15%] animate-float" delay={0.5} />
        <CheeseHole size="md" className="absolute bottom-40 left-[20%] animate-float" delay={1} />
        <CheeseHole size="sm" className="absolute top-1/2 right-[10%] animate-float" delay={1.5} />
        <CheeseHole size="lg" className="absolute bottom-32 right-[25%] animate-float" delay={2} />
        <CheeseHole size="md" className="absolute top-40 left-[40%] animate-float" delay={0.8} />
      </div>
      
      {/* Glowing orb behind title */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-primary/20 rounded-full blur-3xl animate-pulse-glow" />
      
      <div className="container mx-auto px-6 relative z-10">
        <div className="max-w-4xl mx-auto text-center">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 bg-secondary px-4 py-2 rounded-full mb-8 animate-slide-up">
            <Sparkles className="w-4 h-4 text-cheese-orange" />
            <span className="text-sm font-medium text-foreground">
              The Future of Cheese Culture
            </span>
          </div>
          
          {/* Main headline */}
          <h1 className="font-display text-6xl md:text-8xl font-bold mb-6 animate-slide-up" style={{ animationDelay: "0.1s" }}>
            Welcome to{" "}
            <span className="text-gradient-cheese">xCHEESE</span>
          </h1>
          
          {/* Subtitle */}
          <p className="text-xl md:text-2xl text-muted-foreground mb-10 max-w-2xl mx-auto animate-slide-up" style={{ animationDelay: "0.2s" }}>
            Where artisan craftsmanship meets digital innovation. 
            Discover, collect, and celebrate the world's finest fromage.
          </p>
          
          {/* CTA buttons */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 animate-slide-up" style={{ animationDelay: "0.3s" }}>
            <Button variant="hero" size="xl">
              Explore Collection
              <ArrowRight className="w-5 h-5" />
            </Button>
            <Button variant="cream" size="xl">
              Learn More
            </Button>
          </div>
          
          {/* Stats */}
          <div className="grid grid-cols-3 gap-8 mt-20 max-w-xl mx-auto animate-slide-up" style={{ animationDelay: "0.4s" }}>
            <div className="text-center">
              <div className="font-display text-4xl font-bold text-gradient-cheese">150+</div>
              <div className="text-sm text-muted-foreground mt-1">Varieties</div>
            </div>
            <div className="text-center">
              <div className="font-display text-4xl font-bold text-gradient-cheese">50K</div>
              <div className="text-sm text-muted-foreground mt-1">Community</div>
            </div>
            <div className="text-center">
              <div className="font-display text-4xl font-bold text-gradient-cheese">24</div>
              <div className="text-sm text-muted-foreground mt-1">Countries</div>
            </div>
          </div>
        </div>
      </div>
      
      {/* Bottom gradient fade */}
      <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-background to-transparent" />
    </section>
  );
};
