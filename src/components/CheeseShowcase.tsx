import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";

const cheeses = [
  {
    name: "Aged Gruyère",
    origin: "Switzerland",
    flavor: "Nutty & Complex",
    color: "from-amber-300 to-amber-500",
  },
  {
    name: "Triple Cream Brie",
    origin: "France",
    flavor: "Buttery & Rich",
    color: "from-yellow-100 to-yellow-300",
  },
  {
    name: "Manchego",
    origin: "Spain",
    flavor: "Sharp & Tangy",
    color: "from-orange-300 to-orange-500",
  },
];

export const CheeseShowcase = () => {
  return (
    <section id="collection" className="py-24 bg-gradient-cream">
      <div className="container mx-auto px-6">
        <div className="flex flex-col lg:flex-row items-center gap-16">
          {/* Left content */}
          <div className="lg:w-1/2">
            <h2 className="font-display text-4xl md:text-5xl font-bold text-foreground mb-6">
              Discover Our{" "}
              <span className="text-gradient-cheese">Collection</span>
            </h2>
            <p className="text-lg text-muted-foreground mb-8 leading-relaxed">
              Each cheese in our collection tells a story of tradition, terroir, and passionate craftsmanship. 
              From aged wheels to creamy wedges, explore flavors that span centuries and continents.
            </p>
            <Button variant="hero" size="lg">
              View All Cheeses
              <ArrowRight className="w-5 h-5" />
            </Button>
          </div>
          
          {/* Right - Cheese cards */}
          <div className="lg:w-1/2 grid gap-4">
            {cheeses.map((cheese, index) => (
              <div
                key={cheese.name}
                className="group flex items-center gap-6 p-6 rounded-2xl bg-card border border-border shadow-card hover:shadow-glow transition-all duration-300 cursor-pointer animate-slide-up"
                style={{ animationDelay: `${index * 0.15}s` }}
              >
                {/* Cheese wheel visual */}
                <div className={`w-20 h-20 rounded-full bg-gradient-to-br ${cheese.color} shadow-soft group-hover:scale-110 transition-transform duration-300 flex items-center justify-center`}>
                  <div className="w-4 h-4 rounded-full bg-background/40" />
                </div>
                
                <div className="flex-1">
                  <h3 className="font-display text-xl font-semibold text-foreground group-hover:text-primary transition-colors">
                    {cheese.name}
                  </h3>
                  <div className="flex items-center gap-3 mt-1">
                    <span className="text-sm text-muted-foreground">{cheese.origin}</span>
                    <span className="w-1 h-1 rounded-full bg-muted-foreground" />
                    <span className="text-sm text-muted-foreground">{cheese.flavor}</span>
                  </div>
                </div>
                
                <ArrowRight className="w-5 h-5 text-muted-foreground group-hover:text-primary group-hover:translate-x-1 transition-all" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
