import { Button } from "@/components/ui/button";

export const Header = () => {
  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-md border-b border-border">
      <div className="container mx-auto px-6 h-16 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-gradient-cheese rounded-full animate-melt" />
          <span className="font-display text-xl font-bold text-foreground">
            x<span className="text-gradient-cheese">CHEESE</span>
          </span>
        </div>
        
        <nav className="hidden md:flex items-center gap-8">
          <a href="#about" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">
            About
          </a>
          <a href="#collection" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">
            Collection
          </a>
          <a href="/xcheese" className="text-sm font-medium text-primary hover:text-primary/80 transition-colors">
            xCHEESE
          </a>
          <a href="#community" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">
            Community
          </a>
        </nav>
        
        <Button variant="hero" size="sm">
          Get Started
        </Button>
      </div>
    </header>
  );
};
