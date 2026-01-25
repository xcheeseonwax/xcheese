import { cn } from "@/lib/utils";
import { LucideIcon } from "lucide-react";
import React from "react";

interface FeatureCardProps {
  icon: LucideIcon;
  title: string;
  description: string;
  className?: string;
  style?: React.CSSProperties;
}

export const FeatureCard = ({ icon: Icon, title, description, className, style }: FeatureCardProps) => {
  return (
    <div 
      className={cn(
        "group p-8 rounded-2xl bg-card border border-border shadow-card hover:shadow-glow transition-all duration-500 hover:-translate-y-1",
        className
      )}
      style={style}
    >
      <div className="w-14 h-14 rounded-xl bg-gradient-cheese flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300">
        <Icon className="w-7 h-7 text-primary-foreground" />
      </div>
      <h3 className="font-display text-xl font-semibold text-foreground mb-3">
        {title}
      </h3>
      <p className="text-muted-foreground leading-relaxed">
        {description}
      </p>
    </div>
  );
};
