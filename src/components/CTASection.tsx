import { Button } from "@/components/ui/button";
import { CheeseHole } from "./CheeseHole";
import { ArrowRight } from "lucide-react";

export const CTASection = () => {
  return (
    <section id="community" className="py-24 bg-background relative overflow-hidden">
      {/* Background decoration */}
      <div className="absolute inset-0 pointer-events-none">
        <CheeseHole size="xl" className="absolute top-10 left-[5%] animate-float opacity-50" delay={0} />
        <CheeseHole size="lg" className="absolute bottom-20 right-[10%] animate-float opacity-50" delay={1} />
      </div>
      
      <div className="container mx-auto px-6 relative z-10">
        <div className="max-w-4xl mx-auto text-center">
          <div className="bg-gradient-cheese rounded-3xl p-12 md:p-16 shadow-glow">
            <h2 className="font-display text-3xl md:text-5xl font-bold text-primary-foreground mb-6">
              Join the Cheese Revolution
            </h2>
            <p className="text-lg text-primary-foreground/80 mb-10 max-w-xl mx-auto">
              Be part of a community that celebrates the art and science of cheese making. 
              Exclusive access, early releases, and member-only events await.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Button variant="cream" size="xl">
                Join Now
                <ArrowRight className="w-5 h-5" />
              </Button>
              <Button variant="outline" size="xl" className="border-primary-foreground text-primary-foreground hover:bg-primary-foreground hover:text-primary">
                Learn More
              </Button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
