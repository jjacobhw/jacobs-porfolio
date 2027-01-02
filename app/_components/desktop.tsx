"use client";

import type { MouseEvent, ReactNode } from "react";
import { isTabId, type TabId, tabs } from "../_data/tabs";
import { type PopupName, POPUPS } from "./popups";
import { Window } from "./window";
import { useWindowManager } from "./window-manager";

// Where each tab's window first appears, so that they don't hide one another.
const CASCADE = [
  "h-[min(38rem,100%)]",
  "top-7 h-[min(38rem,calc(100%-1.75rem))] md:left-10",
  "top-14 h-[min(38rem,calc(100%-3.5rem))] md:left-20",
  "top-21 h-[min(38rem,calc(100%-5.25rem))] md:left-30",
];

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

  const all = [
    ...tabs.map((tab, index) => ({
      id: tab.id,
      title: tab.title,
      className: `max-w-3xl ${CASCADE[index]}`,
      bodyClassName: "px-6 py-8 md:px-12",
      dialog: false,
      content: contents[tab.id],
    })),
    ...(Object.keys(POPUPS) as PopupName[]).map((id) => {
      const {
        title,
        size,
        bodyClassName = "flex flex-col p-[clamp(1rem,3vw,1.5rem)]",
        Content,
      } = POPUPS[id];
      return {
        id,
        title,
        className: size,
        bodyClassName,
        dialog: true,
        content: <Content />,
      };
    }),
  ];

  // Rendered in a fixed order, stacked with z-index: reordering the DOM would
  // interrupt a drag and reset scroll positions.
  return all.map(({ content, ...props }) => {
    const depth = windows.findIndex((window) => window.id === props.id);
    if (depth === -1) return null;

    return (
      <div
        key={props.id}
        onClick={openLinkedWindow}
        style={{ zIndex: depth + 1 }}
        className="pointer-events-none absolute inset-0 flex flex-col justify-center px-3 pt-4 md:px-8 md:pt-6"
      >
        <Window {...props} minimized={windows[depth].minimized}>
          {content}
        </Window>
      </div>
    );
  });
}
