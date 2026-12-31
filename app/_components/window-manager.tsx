"use client";

import { usePathname } from "next/navigation";
import {
  createContext,
  type ReactNode,
  use,
  useCallback,
  useEffect,
  useState,
} from "react";
import { isTabId, type TabId, tabs } from "../_data/tabs";
import type { PopupName } from "./popups";

/** A tab's window, or a popup opened from the keyboard. */
export type WindowId = TabId | PopupName;

type OpenWindow = { id: WindowId; minimized: boolean };

type WindowActions = {
  /** Open windows, back to front. */
  windows: OpenWindow[];
  /** The frontmost window that isn't minimized. */
  focused: WindowId | undefined;
  /** Opens the window, or restores it and brings it to the front. */
  open: (id: WindowId) => void;
  close: (id: WindowId) => void;
  minimize: (id: WindowId) => void;
  minimizeAll: () => void;
};

const WindowContext = createContext<WindowActions | null>(null);

function bringToFront(windows: OpenWindow[], id: WindowId) {
  const front = windows.at(-1);
  if (front?.id === id && !front.minimized) return windows;

  return [
    ...windows.filter((window) => window.id !== id),
    { id, minimized: false },
  ];
}

export function WindowManager({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  // Every window starts minimized, whichever address was loaded.
  const [windows, setWindows] = useState<OpenWindow[]>(() =>
    tabs.map(({ id }) => ({ id, minimized: true })),
  );
  const [seenPathname, setSeenPathname] = useState(pathname);

  // Covers navigation that no click here caused, such as the back button.
  if (pathname !== seenPathname) {
    setSeenPathname(pathname);
    if (isTabId(pathname)) {
      setWindows((current) => bringToFront(current, pathname));
    }
  }

  const focused = windows.findLast((window) => !window.minimized)?.id;

  // The address follows the frontmost tab. Popups don't have one.
  const address = windows.findLast(
    (window) => !window.minimized && isTabId(window.id),
  )?.id;

  // Stable, so that the keyboard isn't rebuilt when a window changes.
  const open = useCallback(
    (id: WindowId) => setWindows((current) => bringToFront(current, id)),
    [],
  );

  useEffect(() => {
    // Deferred so that on the first load Next.js is already watching history.
    const timer = setTimeout(() => {
      const url = address ?? "/";
      if (window.location.pathname !== url) {
        window.history.replaceState(null, "", url);
      }
    });
    return () => clearTimeout(timer);
  }, [address]);

  const actions: WindowActions = {
    windows,
    focused,
    open,
    close: (id) =>
      setWindows((current) => current.filter((window) => window.id !== id)),
    minimizeAll: () =>
      setWindows((current) =>
        current.map((window) => ({ ...window, minimized: true })),
      ),
    minimize: (id) =>
      setWindows((current) =>
        current.map((window) =>
          window.id === id ? { ...window, minimized: true } : window,
        ),
      ),
  };

  return <WindowContext value={actions}>{children}</WindowContext>;
}

export function useWindowManager() {
  const actions = use(WindowContext);
  if (!actions) throw new Error("useWindowManager needs a WindowManager");
  return actions;
}
