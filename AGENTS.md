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
