import { FeatureCard } from "./FeatureCard";
import { Milk, Award, Users, Globe } from "lucide-react";

const features = [
  {
    icon: Milk,
    title: "Premium Selection",
    description: "Curated collection of the world's finest artisan cheeses, handpicked by master fromagers.",
  },
  {
    icon: Award,
    title: "Certified Quality",
    description: "Every cheese in our collection meets rigorous standards for taste, texture, and authenticity.",
  },
  {
    icon: Users,
    title: "Expert Community",
    description: "Join thousands of cheese enthusiasts sharing discoveries, pairings, and recipes.",
  },
  {
    icon: Globe,
    title: "Global Sourcing",
    description: "From French caves to Swiss alps, we bring the world's best directly to you.",
  },
];

export const FeaturesSection = () => {
  return (
    <section id="about" className="py-24 bg-background">
      <div className="container mx-auto px-6">
        <div className="text-center mb-16">
          <h2 className="font-display text-4xl md:text-5xl font-bold text-foreground mb-4">
            Why <span className="text-gradient-cheese">xCHEESE</span>?
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            We're revolutionizing how cheese lovers discover, collect, and enjoy their favorite fromage.
          </p>
        </div>
        
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map((feature, index) => (
            <FeatureCard
              key={feature.title}
              {...feature}
              className="animate-slide-up"
              style={{ animationDelay: `${index * 0.1}s` } as React.CSSProperties}
            />
          ))}
        </div>
      </div>
    </section>
  );
};
