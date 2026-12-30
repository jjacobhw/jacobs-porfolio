"use client";

import {
  createContext,
  type ReactNode,
  use,
  useCallback,
  useState,
} from "react";
import { links } from "../_data/profile";
import type { KeyAction } from "./keyboard-figure";
import { type PopupName, Popup } from "./popups";
import { toggleTheme } from "./theme-toggle";

type Part = "menu" | "dock";

type ShellState = {
  shown: Record<Part, boolean>;
  /** Does what a labelled key of the keyboard says. */
  run: (action: KeyAction) => void;
};

const ShellContext = createContext<ShellState | null>(null);

function openInNewTab(label: string) {
  const href = links.find((link) => link.label === label)?.href;
  if (href) window.open(href, "_blank", "noopener,noreferrer");
}

/** What surrounds the desktop: the menu bar, the dock and the popups. */
export function Shell({ children }: { children: ReactNode }) {
  // Only the keyboard shows until its keys bring these out.
  const [shown, setShown] = useState({ menu: false, dock: false });
  const [popup, setPopup] = useState<PopupName | null>(null);

  // Stable, so that the keyboard isn't rebuilt when something here changes.
  const run = useCallback((action: KeyAction) => {
    switch (action) {
      case "theme":
        return toggleTheme();
      case "menu":
      case "dock":
        return setShown((current) => ({
          ...current,
          [action]: !current[action],
        }));
      case "info":
      case "email":
      case "resume":
        return setPopup(action);
      case "github":
        return openInNewTab("GitHub");
      case "linkedin":
        return openInNewTab("LinkedIn");
    }
  }, []);

  return (
    <ShellContext value={{ shown, run }}>
      {children}
      {popup && <Popup name={popup} onClose={() => setPopup(null)} />}
    </ShellContext>
  );
}

export function useShell() {
  const shell = use(ShellContext);
  if (!shell) throw new Error("useShell needs a Shell");
  return shell;
}

/**
 * Slides the menu bar or dock in and out. Its space is kept while hidden, so
 * the keyboard doesn't move.
 */
export function Reveal({
  part,
  children,
}: {
  part: Part;
  children: ReactNode;
}) {
  const visible = useShell().shown[part];
  const away = part === "menu" ? "-translate-y-full" : "translate-y-full";

  return (
    <div
      inert={!visible}
      className={`relative z-10 shrink-0 transition-[translate,opacity,visibility] duration-300 motion-reduce:transition-none ${
        visible ? "" : `invisible opacity-0 ${away}`
      }`}
    >
      {children}
    </div>
  );
}
