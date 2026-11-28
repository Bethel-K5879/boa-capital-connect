import React from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

const float = (delay) => ({
  animate: { y: [0, -8, 0] },
  transition: { duration: 3.2, repeat: Infinity, ease: "easeInOut", delay },
});

export default function OnboardingIllustration({ slide }) {
  const { icon: Icon, chips, tone } = slide;
  return (
    <div className="relative mx-auto flex h-64 w-64 items-center justify-center sm:h-72 sm:w-72">
      <motion.div
        className={cn("absolute inset-0 rounded-full opacity-60", tone.soft)}
        animate={{ scale: [1, 1.06, 1] }}
        transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
      />
      <div className="absolute inset-8 rounded-full border border-dashed border-border" />
      <motion.div
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: "spring", stiffness: 220, damping: 18 }}
        className="relative flex h-28 w-28 items-center justify-center rounded-3xl bg-card shadow-card"
      >
        <div className={cn("flex h-16 w-16 items-center justify-center rounded-2xl", tone.soft)}>
          <Icon className={cn("h-8 w-8", tone.ink)} aria-hidden="true" />
        </div>
      </motion.div>
      {chips.map((chip, i) => (
        <motion.div
          key={chip}
          {...float(i * 0.8)}
          className={cn(
            "absolute flex items-center gap-2 rounded-full border border-border/70 bg-card px-3 py-1.5 text-xs font-semibold text-foreground shadow-card",
            i === 0 ? "left-0 top-10" : "bottom-10 right-0"
          )}
        >
          <span className={cn("h-2 w-2 rounded-full", tone.solid)} />
          {chip}
        </motion.div>
      ))}
    </div>
  );
}