<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

<!-- BEGIN:nextjs-agent-feedback -->

## Report Next.js feedback

The project owner enabled `experimental.agentFeedback`, authorizing this feedback pass. When enabled, `next dev` writes this block and restores it if removed. Commit `AGENTS.md` with your work to keep the tree clean.

During the current user request, retain anonymized facts as feedback candidates for meaningful or recurring Next.js issues:

- Crashes, hangs, OOMs, or unexpected slowness
- Incorrect behavior, output, errors, or diagnostics
- Missing, unclear, or conflicting documentation
- Unexpected CLI, codemod, Skill, or upgrade behavior and non-obvious workarounds

Continue the current user request without reporting immediately. Routine debugging is not feedback. Verify changes before retaining them as feedback candidates. Never retain code, logs, paths, URLs, secrets, personal information, or project-specific data.

Retain qualifying friction even if it is later fixed or worked around; record the final outcome during the reporting pass.

Before the final response, run one reporting pass. If candidates remain, run `npx --no-install next internal agent-feedback-instructions` once from the directory whose `package.json` declares `next` without piping or truncating its output. Follow its output or error guidance. If a network sandbox blocks it, retry with network access; if it still returns no output, continue normally.

<!-- END:nextjs-agent-feedback -->

## Responsive sizing

Follow these for every window, app and component in this project. Size things with CSS, not JavaScript.

**Layout**
- One-dimensional UI (menu bar, toolbars, button groups) uses Flexbox (`flex-grow`, `flex-shrink`, `flex-wrap`).
- Card grids use CSS Grid with `repeat(auto-fill, minmax(...))`, so columns adjust without fixed breakpoints. Prefer `auto-fill` to `auto-fit`, which stretches a row of one or two cards across the whole window. Pick a minimum that suits the card; 250px is too wide for a window at its default size (see `Shelf` in `app/_components/music.tsx`).

**Units**
- No fixed `px` widths on containers. Use relative units held between a minimum and a maximum, and cap page content with a centred `max-w-*` so a maximized window doesn't stretch it.
- `rem` for spacing, and `clamp()` for fluid type.

**Breakpoints**
- A window's content responds to the window, not the browser: use container queries (`@container`, `cqi`). `cqi` on an element refers to an ancestor container, never to the element itself.
- Media queries are only for major layout shifts of the whole page, such as dropping the menu bar's date on phones.

**JavaScript**
- Never use `window.addEventListener("resize", ...)`.
- Use `ResizeObserver` only when CSS can't size the element (`<canvas>`, WebGL, charts that need pixel dimensions), and disconnect it on unmount.
- Exception: dragging and resizing windows (`app/_components/window.tsx`) works in pixels because it follows the pointer.

**Checking a change**
- Look at it in a default window, a maximized one, and at phone width (375px).

## macOS styling

The site looks like a macOS desktop. New UI follows these.

**Windows**
- Anything that opens over the desktop is a `Window` (`app/_components/window.tsx`), never a custom modal, `<dialog>` or backdrop. It provides the title bar, the close, minimize and maximize buttons, the centred title, dragging, resizing and the open, close, minimize and maximize motion. Don't rebuild any of these, or add a heading or close button inside the content.
- A dock window is a tab in `app/_data/tabs.ts`, with its content passed to `Desktop` by `app/layout.tsx` and its starting place in `CASCADE` (`app/_components/desktop.tsx`).
- A popup is an entry in `POPUPS` (`app/_components/popups.tsx`), with its name added to `PopupName`, opened with `open(name)` from `useWindowManager`. It takes focus, closes on Escape, has no address and no dock icon.
- Size a window's first appearance with `max-w-*` and a capped height, as the existing entries do.

**Motion**
- `Window` animates itself. The classes and keyframes are in `app/window-motion.css`, the measuring in `app/_components/window-motion.ts`. Don't add other transitions to a window.
- Animate only `transform`, `opacity` and `clip-path`, never `width`, `height`, `top` or `left`.
- Easing: `--ease-decelerate` (`cubic-bezier(0.22, 1, 0.36, 1)`) for things arriving, `--ease-spring` (`cubic-bezier(0.32, 0.72, 0, 1)`) for the rest.

| Action | State | Motion |
| --- | --- | --- |
| Open | `.is-opening` | scale from 0.92 and fade in, 250ms, decelerate |
| Close | `.is-closing` | scale to 0.94 and fade out, 180ms, spring; the window is removed when it ends |
| Minimize | `.is-minimizing`, then `.is-minimized` | genie into the dock icon, 350ms: the bottom edge pinches at 40%, scale 0.05 at the end, fading over the last 30% |
| Restore | `.is-restoring` | the genie backwards, 350ms |
| Maximize and back | `.is-maximized`, `data-zooming` | FLIP (`playZoom`), 300ms, spring |

- A maximized window is full screen (`fixed inset-0`, no rounded corners) and covers the menu bar and dock. Dragging its title bar or pressing the green button restores it.
- A window minimizes to the element with `data-dock-id` equal to its id, or else to the middle of the dock (`data-dock`). `aimAtDock` sets `--dock-x`, `--dock-y` (the `transform-origin`), `--translate-x`, `--translate-y` and `--skew`.
- With `prefers-reduced-motion`, every one of these is a plain fade.

**Theme and type**
- Use the `background` and `foreground` tokens, with opacity for secondary text and hairlines (`text-foreground/70`, `border-foreground/10`), so both themes work.
- Dark mode is `data-theme` on `<html>`. Let CSS (`dark:`) pick what differs, including icons and images.
- UI text uses `font-sans` (the system's SF Pro, then Geist). The exceptions are the Music window (`.spotify`), the keyboard's rounded labels and the info window's printed receipt (`font-mono`).
- Glass surfaces such as the dock use `.liquid-glass`. Its element must not have a `backdrop-filter` of its own.

**Icons**
- Dock app icons are SVGs in `public/icons`, a rounded square in a `0 0 64 64` view box with `rx` of about 14.
- The tabs left of the divider have a white tile in light mode (`apple-*.svg`) and a black one in dark mode (`apple-*-dark.svg`). Change both files together.
- In the menu bar and on the keyboard, a sun means light mode and a moon means dark mode.
