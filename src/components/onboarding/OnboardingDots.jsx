import React from "react";
import { cn } from "@/lib/utils";

export default function OnboardingDots({ count, index, onSelect }) {
  return (
    <div className="flex items-center gap-2" role="tablist" aria-label="Progression">
      {Array.from({ length: count }).map((_, i) => (
        <button
          key={i}
          type="button"
          role="tab"
          aria-selected={i === index}
          aria-label={`Écran ${i + 1} sur ${count}`}
          onClick={() => onSelect(i)}
          className={cn(
            "h-2 rounded-full transition-all duration-300",
            i === index ? "w-8 bg-primary" : "w-2 bg-border hover:bg-muted-foreground/40"
          )}
        />
      ))}
    </div>
  );
}