"use client";

import { useEffect, useRef } from "react";
import { INTRO_DONE } from "./intro-done";
import { createKeyboard } from "./keyboard-figure";
import { useShell } from "./shell";

/**
 * The desktop behind the windows. It must sit among them rather than behind
 * the whole page, so that the keyboard still gets the pointer where no window
 * is.
 */
export function Wallpaper() {
  const svg = useRef<SVGSVGElement>(null);
  const { run } = useShell();

  useEffect(() => {
    const keyboard = createKeyboard(
      svg.current!,
      matchMedia("(prefers-reduced-motion: reduce)").matches,
      run,
    );
    // The caps stay off until the loading screen has gone.
    window.addEventListener(INTRO_DONE, keyboard.play, { once: true });
    return () => {
      window.removeEventListener(INTRO_DONE, keyboard.play);
      keyboard.destroy();
    };
  }, [run]);

  return (
    <div className="@container-size absolute inset-0 -z-10 flex items-center justify-center">
      {/* The drawing is 5:4, so this is the largest size that fits. */}
      <svg
        ref={svg}
        viewBox="0 0 400 320"
        role="group"
        tabIndex={0}
        aria-label="Keyboard. Its labelled keys are buttons. Drag or use the arrow keys to rotate it; double-click to reset."
        className="keyboard aspect-5/4 w-[min(100cqw,125cqh,56rem)] cursor-grab overflow-visible touch-none select-none active:cursor-grabbing"
      />
    </div>
  );
}
