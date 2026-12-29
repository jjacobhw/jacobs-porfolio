"use client";

import { usePathname } from "next/navigation";
import { createContext, type ReactNode, use, useState } from "react";
import { isTabId, type TabId } from "../_data/tabs";

type OpenWindow = { id: TabId; minimized: boolean };

type WindowActions = {
  /** Open windows, back to front. */
  windows: OpenWindow[];
  /** The frontmost window that isn't minimized. */
  focused: TabId | undefined;
  /** Opens the window, or restores it and brings it to the front. */
  open: (id: TabId) => void;
  close: (id: TabId) => void;
  minimize: (id: TabId) => void;
};

const WindowContext = createContext<WindowActions | null>(null);

function bringToFront(windows: OpenWindow[], id: TabId) {
  const front = windows.at(-1);
  if (front?.id === id && !front.minimized) return windows;

  return [
    ...windows.filter((window) => window.id !== id),
    { id, minimized: false },
  ];
}

export function WindowManager({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const [windows, setWindows] = useState<OpenWindow[]>(() =>
    isTabId(pathname) ? [{ id: pathname, minimized: false }] : [],
  );
  const [seenPathname, setSeenPathname] = useState(pathname);

  // Covers navigation that no click here caused, such as the back button.
  if (pathname !== seenPathname) {
    setSeenPathname(pathname);
    if (isTabId(pathname)) {
      setWindows((current) => bringToFront(current, pathname));
    }
  }

  const actions: WindowActions = {
    windows,
    focused: windows.findLast((window) => !window.minimized)?.id,
    open: (id) => setWindows((current) => bringToFront(current, id)),
    close: (id) =>
      setWindows((current) => current.filter((window) => window.id !== id)),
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
