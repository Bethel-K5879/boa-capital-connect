import React, { useEffect, useState } from "react";
import { useTheme } from "next-themes";
import { Moon, Sun } from "lucide-react";
import { cn } from "@/lib/utils";

/** Bouton de bascule fond blanc ↔ fond bleu nuit. */
export default function ThemeToggle({ className }) {
  const { resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const isDark = mounted && resolvedTheme === "dark";
  return (
    <button
      type="button"
      onClick={() => setTheme(isDark ? "light" : "dark")}
      aria-label={isDark ? "Passer au fond blanc" : "Passer au fond bleu nuit"}
      title={isDark ? "Fond blanc" : "Fond bleu nuit"}
      className={cn(
        "flex h-9 w-9 items-center justify-center rounded-full text-foreground transition active:scale-95 hover:bg-muted",
        className
      )}
    >
      {isDark ? <Sun className="h-[18px] w-[18px]" /> : <Moon className="h-[18px] w-[18px]" />}
    </button>
  );
}
