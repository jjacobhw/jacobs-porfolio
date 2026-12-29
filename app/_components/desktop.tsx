"use client";

import type { MouseEvent, ReactNode } from "react";
import { isTabId, type TabId, tabs } from "../_data/tabs";
import { Window } from "./window";
import { useWindowManager } from "./window-manager";

export function Desktop({
  contents,
}: {
  contents: Record<TabId, ReactNode>;
}) {
  const { windows, open } = useWindowManager();

  // A link inside a window to another tab must open it even when the URL is
  // already that tab's, in which case nothing navigates.
  function openLinkedWindow(event: MouseEvent) {
    if (event.metaKey || event.ctrlKey || event.shiftKey) return;

    const link = (event.target as Element).closest("a");
    const href = link?.getAttribute("href");
    if (href && isTabId(href)) open(href);
  }

  // Rendered in a fixed order, stacked with z-index: reordering the DOM would
  // interrupt a drag and reset scroll positions.
  return tabs.map((tab, index) => {
    const depth = windows.findIndex((window) => window.id === tab.id);
    if (depth === -1) return null;

    return (
      <div
        key={tab.id}
        onClick={openLinkedWindow}
        style={{ zIndex: depth + 1 }}
        className="pointer-events-none absolute inset-0 flex flex-col justify-center px-3 pt-4 md:px-8 md:pt-6"
      >
        <Window
          id={tab.id}
          title={tab.title}
          cascade={index}
          minimized={windows[depth].minimized}
        >
          {contents[tab.id]}
        </Window>
      </div>
    );
  });
}
