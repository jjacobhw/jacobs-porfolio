/** The measuring behind the window animations in app/window-motion.css. */

const ZOOM = "window-zoom";

function clamp(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), max);
}

function stopZoom(element: HTMLElement) {
  element.getAnimations().forEach((animation) => {
    if (animation.id === ZOOM) animation.cancel();
  });
  delete element.dataset.zooming;
}

/**
 * Points the minimize and restore keyframes at the window's dock icon, or at
 * the middle of the dock for a window without one.
 */
export function aimAtDock(element: HTMLElement, id: string) {
  const target = (
    document.querySelector(`[data-dock-id="${id}"]`) ??
    document.querySelector("[data-dock]")
  )?.getBoundingClientRect();
  if (!target) return;

  // A zoom still running would override the keyframes.
  stopZoom(element);

  // The layout box, which unlike getBoundingClientRect ignores transforms.
  const parent = element.offsetParent?.getBoundingClientRect();
  const { offsetWidth: width, offsetHeight: height } = element;
  const dx =
    target.left + target.width / 2 - (parent?.left ?? 0) - element.offsetLeft;
  const dy =
    target.top + target.height / 2 - (parent?.top ?? 0) - element.offsetTop;
  const dockX = clamp(dx, width * 0.1, width * 0.9);

  element.style.setProperty("--dock-x", `${dockX}px`);
  element.style.setProperty("--dock-y", `${height}px`);
  element.style.setProperty("--translate-x", `${dx - dockX}px`);
  element.style.setProperty("--translate-y", `${dy - height}px`);
  element.style.setProperty("--skew", `${clamp((dx - dockX) / 40, -8, 8)}deg`);
}

/**
 * The "invert" and "play" of FLIP: `first` is where the window was before it
 * changed size, and it travels from there to where it is now.
 */
export function playZoom(element: HTMLElement, first: DOMRect) {
  stopZoom(element);
  const last = element.getBoundingClientRect();
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const frames = reduced
    ? [{ opacity: 0 }, { opacity: 1 }]
    : [
        {
          transformOrigin: "0 0",
          transform: `translate(${first.left - last.left}px, ${first.top - last.top}px) scale(${first.width / last.width}, ${first.height / last.height})`,
        },
        { transformOrigin: "0 0", transform: "none" },
      ];

  element.dataset.zooming = "";
  const animation = element.animate(frames, {
    id: ZOOM,
    duration: reduced ? 200 : 300,
    easing: "cubic-bezier(0.32, 0.72, 0, 1)",
  });
  animation.onfinish = () => delete element.dataset.zooming;
}
