"use client";

import {
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
  useRef,
  useState,
} from "react";
import type { TabId } from "../_data/tabs";
import { useWindowManager } from "./window-manager";

type Rect = { x: number; y: number; width: number; height: number };

const MIN_WIDTH = 320;
const MIN_HEIGHT = 200;
const TITLE_BAR = 40;
// How much of a window must stay on screen so it can be dragged back.
const GRIP = 80;

const HANDLES = {
  n: "inset-x-3 top-0 h-1.5 cursor-ns-resize",
  s: "inset-x-3 bottom-0 h-1.5 cursor-ns-resize",
  e: "inset-y-3 right-0 w-1.5 cursor-ew-resize",
  w: "inset-y-3 left-0 w-1.5 cursor-ew-resize",
  ne: "top-0 right-0 size-3 cursor-nesw-resize",
  nw: "top-0 left-0 size-3 cursor-nwse-resize",
  se: "right-0 bottom-0 size-3 cursor-nwse-resize",
  sw: "bottom-0 left-0 size-3 cursor-nesw-resize",
};

// Where each window first appears, so that they don't hide one another.
const CASCADE = [
  "h-[min(38rem,100%)]",
  "top-7 h-[min(38rem,calc(100%-1.75rem))] md:left-10",
  "top-14 h-[min(38rem,calc(100%-3.5rem))] md:left-20",
  "top-21 h-[min(38rem,calc(100%-5.25rem))] md:left-30",
];

function clamp(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), max);
}

function resize(
  start: Rect,
  edges: string,
  dx: number,
  dy: number,
  area: HTMLElement,
): Rect {
  let { x, y, width, height } = start;
  const minWidth = Math.min(MIN_WIDTH, start.width);
  const minHeight = Math.min(MIN_HEIGHT, start.height);

  if (edges.includes("e")) {
    const max = Math.max(area.clientWidth - x, start.width);
    width = clamp(start.width + dx, minWidth, max);
  }
  if (edges.includes("s")) {
    const max = Math.max(area.clientHeight - y, start.height);
    height = clamp(start.height + dy, minHeight, max);
  }
  if (edges.includes("w")) {
    const right = start.x + start.width;
    x = clamp(start.x + dx, Math.min(0, start.x), right - minWidth);
    width = right - x;
  }
  if (edges.includes("n")) {
    const bottom = start.y + start.height;
    y = clamp(start.y + dy, 0, bottom - minHeight);
    height = bottom - y;
  }

  return { x, y, width, height };
}

/** Calls `onMove` with the distance dragged until the pointer is released. */
function trackPointer(
  event: ReactPointerEvent<HTMLElement>,
  onMove: (dx: number, dy: number) => void,
) {
  const target: HTMLElement = event.currentTarget;
  const { clientX, clientY, pointerId } = event;
  const listeners = new AbortController();
  const { signal } = listeners;
  const stop = () => listeners.abort();

  target.setPointerCapture(pointerId);
  target.addEventListener(
    "pointermove",
    (move) => onMove(move.clientX - clientX, move.clientY - clientY),
    { signal },
  );
  target.addEventListener("pointerup", stop, { signal });
  target.addEventListener("pointercancel", stop, { signal });
  target.addEventListener("lostpointercapture", stop, { signal });
}

export function Window({
  id,
  title,
  cascade,
  minimized,
  children,
}: {
  id: TabId;
  title: string;
  cascade: number;
  minimized: boolean;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  // null until first moved or resized: the page layout places the window.
  const [rect, setRect] = useState<Rect | null>(null);
  const [maximized, setMaximized] = useState(false);
  const { focused, open, close, minimize } = useWindowManager();

  function measure(): Rect {
    const element = ref.current!;
    return {
      x: element.offsetLeft,
      y: element.offsetTop,
      width: element.offsetWidth,
      height: element.offsetHeight,
    };
  }

  function toggleMaximized() {
    if (!maximized && !rect) setRect(measure());
    setMaximized(!maximized);
  }

  function startMove(event: ReactPointerEvent<HTMLDivElement>) {
    if (event.button !== 0 || (event.target as Element).closest("button")) {
      return;
    }

    const area = ref.current!.parentElement!;
    const areaBox = area.getBoundingClientRect();
    const pointerX = event.clientX - areaBox.left;
    let start = measure();

    if (maximized && rect) {
      // Shrink back under the pointer, at the same spot along the title bar.
      const x = pointerX - (pointerX / start.width) * rect.width;
      start = { ...rect, x, y: 0 };
    }

    trackPointer(event, (dx, dy) => {
      // Ignore jitter so that clicks and double-clicks don't move the window.
      if (Math.hypot(dx, dy) < 4) return;

      setMaximized(false);
      setRect({
        ...start,
        x: clamp(
          start.x + dx,
          GRIP - start.width,
          area.clientWidth - GRIP,
        ),
        y: clamp(start.y + dy, 0, area.clientHeight - TITLE_BAR),
      });
    });
  }

  function startResize(event: ReactPointerEvent<HTMLDivElement>) {
    if (event.button !== 0) return;
    event.preventDefault();

    const edges = event.currentTarget.dataset.edges!;
    const area = ref.current!.parentElement!;
    const start = measure();
    trackPointer(event, (dx, dy) => {
      setRect(resize(start, edges, dx, dy, area));
    });
  }

  // The min() keeps a moved window reachable if the browser gets smaller.
  const style =
    rect && !maximized
      ? {
          left: `min(${rect.x}px, calc(100% - ${GRIP}px))`,
          top: `min(${rect.y}px, calc(100% - ${TITLE_BAR}px))`,
          width: rect.width,
          height: rect.height,
          maxWidth: "100%",
          maxHeight: "100%",
        }
      : undefined;

  const placement = maximized
    ? "absolute inset-0"
    : `rounded-xl ${rect ? "absolute" : `relative mx-auto w-full max-w-3xl ${CASCADE[cascade]}`}`;

  return (
    <div
      ref={ref}
      role="dialog"
      aria-label={title}
      style={style}
      onPointerDownCapture={() => open(id)}
      onFocusCapture={() => {
        if (!minimized) open(id);
      }}
      className={`pointer-events-auto flex min-h-0 origin-bottom flex-col overflow-hidden border border-black/10 bg-background/95 shadow-2xl shadow-black/30 backdrop-blur-2xl transition-[translate,scale,opacity,visibility] duration-300 motion-reduce:transition-none dark:border-white/15 ${placement} ${
        minimized ? "invisible translate-y-1/2 scale-25 opacity-0" : ""
      }`}
    >
      <div
        onPointerDown={startMove}
        onDoubleClick={(event) => {
          if (!(event.target as Element).closest("button")) toggleMaximized();
        }}
        className="relative flex h-10 shrink-0 touch-none items-center justify-center border-b border-foreground/10 px-4 select-none"
      >
        <div className="group absolute left-4 flex gap-2 text-[0.625rem] leading-none font-bold text-black/60">
          <button
            type="button"
            aria-label="Close window"
            onClick={() => close(id)}
            className="flex size-3 cursor-pointer items-center justify-center rounded-full bg-[#ff5f57]"
          >
            <span
              aria-hidden
              className="opacity-0 group-focus-within:opacity-100 group-hover:opacity-100"
            >
              ×
            </span>
          </button>
          <button
            type="button"
            aria-label="Minimize window"
            onClick={() => minimize(id)}
            className="flex size-3 cursor-pointer items-center justify-center rounded-full bg-[#febc2e]"
          >
            <span
              aria-hidden
              className="opacity-0 group-focus-within:opacity-100 group-hover:opacity-100"
            >
              −
            </span>
          </button>
          <button
            type="button"
            aria-label={maximized ? "Restore window" : "Maximize window"}
            onClick={toggleMaximized}
            className="flex size-3 cursor-pointer items-center justify-center rounded-full bg-[#28c840]"
          >
            <span
              aria-hidden
              className="opacity-0 group-focus-within:opacity-100 group-hover:opacity-100"
            >
              +
            </span>
          </button>
        </div>
        <span
          className={`text-sm font-semibold ${focused === id ? "text-foreground/80" : "text-foreground/40"}`}
        >
          {title}
        </span>
      </div>

      <div className="min-h-0 flex-auto overflow-y-auto px-6 py-8 md:px-12">
        {children}
      </div>

      {!maximized &&
        Object.entries(HANDLES).map(([edges, className]) => (
          <div
            key={edges}
            aria-hidden
            data-edges={edges}
            onPointerDown={startResize}
            className={`absolute touch-none ${className}`}
          />
        ))}
    </div>
  );
}
