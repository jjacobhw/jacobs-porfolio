"use client";

import {
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { useWindowManager, type WindowId } from "./window-manager";
import { aimAtDock, playZoom } from "./window-motion";

type Rect = { x: number; y: number; width: number; height: number };

const MIN_WIDTH = 320;
const MIN_HEIGHT = 200;
const TITLE_BAR = 40;
// How much of a window must stay on screen so it can be dragged back.
const GRIP = 80;

/** The animation a window is in the middle of. */
type Motion = "opening" | "closing" | "minimizing" | "restoring";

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
  className,
  bodyClassName,
  dialog = false,
  minimized,
  children,
}: {
  id: WindowId;
  title: string;
  /** Where the window first appears, and how big. */
  className: string;
  bodyClassName: string;
  /** A popup: it takes the focus on opening, and Escape closes it. */
  dialog?: boolean;
  minimized: boolean;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  // null until first moved or resized: the page layout places the window.
  const [rect, setRect] = useState<Rect | null>(null);
  const [maximized, setMaximized] = useState(false);
  const { focused, open, close, minimize } = useWindowManager();
  const [motion, setMotion] = useState<Motion | null>(
    minimized ? null : "opening",
  );
  const [wasMinimized, setWasMinimized] = useState(minimized);
  // Where the window was before maximizing or restoring.
  const zoomFrom = useRef<DOMRect>(null);

  if (minimized !== wasMinimized) {
    setWasMinimized(minimized);
    setMotion(minimized ? "minimizing" : "restoring");
  }

  useLayoutEffect(() => {
    if (motion === "minimizing" || motion === "restoring") {
      aimAtDock(ref.current!, id);
    }
  }, [motion, id]);

  useLayoutEffect(() => {
    if (!zoomFrom.current) return;
    playZoom(ref.current!, zoomFrom.current);
    zoomFrom.current = null;
  }, [maximized]);

  useEffect(() => {
    if (dialog) ref.current!.focus({ preventScroll: true });
  }, [dialog]);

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
    zoomFrom.current = ref.current!.getBoundingClientRect();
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
    ? "is-maximized fixed inset-0 h-dvh w-screen"
    : `rounded-xl ${rect ? "absolute" : `relative mx-auto w-full ${className}`}`;

  return (
    <div
      ref={ref}
      role="dialog"
      aria-label={title}
      tabIndex={-1}
      onKeyDown={(event) => {
        if (dialog && event.key === "Escape") setMotion("closing");
      }}
      style={style}
      onPointerDownCapture={() => open(id)}
      onFocusCapture={() => {
        if (!minimized) open(id);
      }}
      onAnimationEnd={(event) => {
        if (event.target !== event.currentTarget) return;
        // The window stays until its closing animation is over.
        if (motion === "closing") close(id);
        else setMotion(null);
      }}
      className={`macos-window pointer-events-auto flex min-h-0 flex-col outline-none overflow-hidden border border-black/10 bg-background/95 shadow-2xl shadow-black/30 backdrop-blur-2xl dark:border-white/15 ${placement} ${
        motion ? `is-${motion}` : minimized ? "is-minimized" : ""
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
            onClick={() => setMotion("closing")}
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

      <div className={`min-h-0 flex-auto overflow-y-auto ${bodyClassName}`}>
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
