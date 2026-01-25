import { Button } from "@/components/ui/button";
import { Link, useLocation } from "react-router-dom";
import { Coins, Menu, X } from "lucide-react";
import { useState } from "react";

export const Header = () => {
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  
  const isActive = (path: string) => location.pathname === path;

  const navLinks = [
    { href: "/", label: "Home" },
    { href: "/xcheese", label: "Stake" },
  ];

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-xl border-b border-border/50">
      <div className="container mx-auto px-6 h-16 flex items-center justify-between">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-3 group">
          <div className="relative">
            <div className="w-10 h-10 bg-gradient-cheese rounded-xl animate-melt shadow-glow-sm" />
            <div className="absolute inset-0 bg-gradient-cheese rounded-xl blur-lg opacity-50 group-hover:opacity-80 transition-opacity" />
          </div>
          <div className="flex flex-col">
            <span className="font-display text-xl font-bold leading-tight">
              x<span className="text-gradient-cheese">CHEESE</span>
            </span>
            <span className="text-[10px] uppercase tracking-widest text-muted-foreground font-medium">
              Liquid Staking
            </span>
          </div>
        </Link>
        
        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-1">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              to={link.href}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                isActive(link.href)
                  ? "bg-primary/10 text-primary"
                  : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
              }`}
            >
              {link.label}
            </Link>
          ))}
        </nav>
        
        {/* CTA */}
        <div className="flex items-center gap-3">
          <Link to="/xcheese" className="hidden md:block">
            <Button variant="hero" size="sm" className="gap-2">
              <Coins className="w-4 h-4" />
              Start Earning
            </Button>
          </Link>
          
          {/* Mobile menu button */}
          <button
            className="md:hidden p-2 hover:bg-muted rounded-lg transition-colors"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>
      
      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden absolute top-16 left-0 right-0 bg-background/95 backdrop-blur-xl border-b border-border p-4 animate-slide-up">
          <nav className="flex flex-col gap-2">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                to={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className={`px-4 py-3 rounded-lg text-sm font-medium transition-all ${
                  isActive(link.href)
                    ? "bg-primary/10 text-primary"
                    : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
                }`}
              >
                {link.label}
              </Link>
            ))}
            <Link to="/xcheese" onClick={() => setMobileMenuOpen(false)}>
              <Button variant="hero" className="w-full mt-2 gap-2">
                <Coins className="w-4 h-4" />
                Start Earning
              </Button>
            </Link>
          </nav>
        </div>
      )}
    </header>
  );
};
