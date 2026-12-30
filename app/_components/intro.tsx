"use client";

import { AppleHelloEnglishEffect } from "@/components/ui/apple-hello-effect";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useEffect, useState } from "react";
import { INTRO_DONE } from "./intro-done";

// Multiplies the drawing's durations, so smaller is faster. 1 takes 3.5s.
const SPEED = 0.8;
// How long the finished word stays up.
const HOLD = 500;
// The screen leaves by now even if the animation never reports finishing.
const LIMIT = 6000;

/**
 * The loading screen: covers the site while "hello" is written, then fades
 * out. A click or key press skips it. The layout stays mounted between pages,
 * so it only appears on a full page load.
 */
export function Intro() {
  const [visible, setVisible] = useState(true);
  const [drawn, setDrawn] = useState(false);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    if (!visible) return;

    const skip = () => setVisible(false);
    const timer = setTimeout(skip, drawn ? HOLD : LIMIT);
    window.addEventListener("keydown", skip);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("keydown", skip);
    };
  }, [visible, drawn]);

  return (
    <AnimatePresence
      onExitComplete={() => window.dispatchEvent(new Event(INTRO_DONE))}
    >
      {visible && (
        <motion.div
          className="intro fixed inset-0 z-50 flex items-center justify-center bg-background text-foreground"
          exit={{ opacity: 0 }}
          transition={{ duration: reducedMotion ? 0 : 0.6, ease: "easeInOut" }}
          onClick={() => setVisible(false)}
        >
          {/* Without JavaScript nothing would ever remove the screen. */}
          <noscript>
            <style>{`.intro { display: none }`}</style>
          </noscript>
          <AppleHelloEnglishEffect
            className="h-auto w-[min(20rem,70vw)]"
            speed={reducedMotion ? 0 : SPEED}
            onAnimationComplete={() => setDrawn(true)}
          />
        </motion.div>
      )}
    </AnimatePresence>
  );
}
