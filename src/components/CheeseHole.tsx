import { cn } from "@/lib/utils";

interface CheeseHoleProps {
  size?: "sm" | "md" | "lg" | "xl";
  className?: string;
  delay?: number;
}

const sizeClasses = {
  sm: "w-4 h-4",
  md: "w-8 h-8",
  lg: "w-16 h-16",
  xl: "w-24 h-24",
};

export const CheeseHole = ({ size = "md", className, delay = 0 }: CheeseHoleProps) => {
  return (
    <div
      className={cn(
        "rounded-full bg-background/60 backdrop-blur-sm animate-pulse-glow",
        sizeClasses[size],
        className
      )}
      style={{ animationDelay: `${delay}s` }}
    />
  );
};
