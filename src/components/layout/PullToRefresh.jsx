import React, { useEffect, useRef, useState } from 'react';
import { ArrowDown, Loader2 } from 'lucide-react';
import { runRefreshHandlers } from '@/lib/refreshRegistry';

const THRESHOLD = 72;
const MAX_PULL = 110;
const REST = 52;

/**
 * « Tirer pour actualiser » tactile, mobile uniquement (< md).
 * Écoute native sur la zone de contenu : les fenêtres (rendues hors de cette zone) ne le déclenchent pas.
 * L'indicateur part du haut de la zone de contenu, donc sous l'en-tête mobile collant.
 */
export default function PullToRefresh({ children }) {
  const ref = useRef(null);
  const state = useRef({ startY: null, pull: 0, busy: false });
  const [pull, setPull] = useState(0);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    const el = ref.current;
    const mobile = window.matchMedia('(max-width: 767px)');
    const s = state.current;
    const update = (v) => { s.pull = v; setPull(v); };

    const onStart = (e) => {
      if (!mobile.matches || s.busy || window.scrollY > 0 || e.touches.length !== 1) return;
      s.startY = e.touches[0].clientY;
    };
    const onMove = (e) => {
      if (s.startY == null) return;
      const dy = e.touches[0].clientY - s.startY;
      if (dy <= 0 || window.scrollY > 0) { update(0); return; }
      update(Math.min(MAX_PULL, dy * 0.5));
    };
    const onEnd = async () => {
      if (s.startY == null) return;
      s.startY = null;
      if (s.pull < THRESHOLD) { update(0); return; }
      s.busy = true;
      setRefreshing(true);
      await Promise.all([runRefreshHandlers(), new Promise((r) => setTimeout(r, 500))]);
      s.busy = false;
      setRefreshing(false);
      update(0);
    };

    el.addEventListener('touchstart', onStart, { passive: true });
    el.addEventListener('touchmove', onMove, { passive: true });
    el.addEventListener('touchend', onEnd);
    el.addEventListener('touchcancel', onEnd);
    return () => {
      el.removeEventListener('touchstart', onStart);
      el.removeEventListener('touchmove', onMove);
      el.removeEventListener('touchend', onEnd);
      el.removeEventListener('touchcancel', onEnd);
    };
  }, []);

  const offset = refreshing ? REST : pull;

  return (
    <div ref={ref} className="relative">
      {offset > 0 && (
        <div
          className="pointer-events-none absolute inset-x-0 top-0 z-20 flex justify-center md:hidden"
          style={{ transform: `translateY(${offset - 40}px)`, opacity: Math.min(1, offset / THRESHOLD) }}
          aria-live="polite"
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-full border border-border bg-card shadow-card">
            {refreshing ? (
              <Loader2 className="h-4 w-4 animate-spin text-brand-blue" aria-label="Actualisation" />
            ) : (
              <ArrowDown className={`h-4 w-4 text-brand-blue transition-transform ${pull >= THRESHOLD ? "rotate-180" : ""}`} />
            )}
          </div>
        </div>
      )}
      {children}
    </div>
  );
}