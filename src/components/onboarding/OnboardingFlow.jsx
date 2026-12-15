import React, { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import Logo from "@/components/brand/Logo";
import OnboardingIllustration from "./OnboardingIllustration";
import OnboardingDots from "./OnboardingDots";
import { SLIDES } from "./slides";

export default function OnboardingFlow({ onFinish }) {
  const [[index, dir], setState] = useState([0, 1]);
  const slide = SLIDES[index];
  const isLast = index === SLIDES.length - 1;

  const goTo = (i) => {
    if (i < 0 || i >= SLIDES.length) return;
    setState([i, i > index ? 1 : -1]);
  };

  const onDragEnd = (_, info) => {
    if (info.offset.x < -60) goTo(index + 1);
    else if (info.offset.x > 60) goTo(index - 1);
  };

  return (
    <div className="fixed inset-0 z-[100] flex flex-col bg-background safe-area-top safe-area-bottom">
      {/* Léger dézoom sur téléphone pour une vue d'ensemble confortable */}
      <div className="flex min-h-0 flex-1 origin-center scale-[0.92] flex-col sm:scale-100">
      <header className="flex items-center justify-between px-5 py-4 sm:px-8">
        <div className="dark:rounded-lg dark:bg-logo-surface dark:px-2 dark:py-1"><Logo variant="connect" size="sm" /></div>
        {!isLast && (
          <Button variant="ghost" size="sm" onClick={onFinish} className="text-muted-foreground">
            Passer
          </Button>
        )}
      </header>

      <main className="flex flex-1 items-center justify-center overflow-hidden px-6">
        <AnimatePresence mode="wait" custom={dir}>
          <motion.div
            key={index}
            custom={dir}
            initial={{ opacity: 0, x: dir * 48 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: dir * -48 }}
            transition={{ duration: 0.28, ease: "easeOut" }}
            drag="x"
            dragConstraints={{ left: 0, right: 0 }}
            dragElastic={0.2}
            onDragEnd={onDragEnd}
            className="grid w-full max-w-5xl items-center gap-8 lg:grid-cols-2 lg:gap-16"
          >
            <OnboardingIllustration slide={slide} />
            <div className="mx-auto max-w-md text-center lg:mx-0 lg:text-left">
              <p className="label-xs mb-3">{slide.eyebrow}</p>
              <h1 className="font-display text-2xl text-foreground sm:text-3xl lg:text-4xl">{slide.title}</h1>
              <p className="mt-4 text-muted-foreground sm:text-base">{slide.text}</p>
            </div>
          </motion.div>
        </AnimatePresence>
      </main>

      <footer className="mx-auto flex w-full max-w-5xl flex-col items-center gap-6 px-6 pb-8 pt-4 sm:flex-row sm:justify-between">
        <OnboardingDots count={SLIDES.length} index={index} onSelect={goTo} />
        <Button
          size="lg"
          variant={isLast ? "success" : "default"}
          onClick={() => (isLast ? onFinish() : goTo(index + 1))}
          className="w-full sm:w-auto sm:min-w-[180px]"
        >
          {isLast ? "Commencer" : "Suivant"}
          <ArrowRight aria-hidden="true" />
        </Button>
      </footer>
      </div>
    </div>
  );
}