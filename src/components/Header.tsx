import { Link } from "react-router-dom";
import { WalletButton } from "./WalletButton";

export const Header = () => {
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
              Governance Token
            </span>
          </div>
        </Link>
        
        {/* Navigation */}
        <div className="flex items-center gap-4">
          <Link
            to="/about"
            className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors hidden sm:inline-block"
          >
            About
          </Link>
          <WalletButton />
        </div>
      </div>
    </header>
  );
};
