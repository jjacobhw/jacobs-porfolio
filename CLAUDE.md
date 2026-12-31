# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

@AGENTS.md

## Commands

- `npm run dev`: dev server on http://localhost:3000
- `npm run build` / `npm run start`: production build, then serve it
- `npm run lint`: ESLint (the script is plain `eslint`). Lint one file with `npx eslint app/page.tsx`.
- `npx next typegen && npx tsc --noEmit`: type check without a full build. `typegen` creates the global route types such as `LayoutProps<"/">` that `app/layout.tsx` uses.

No test runner is configured.

## Architecture

A portfolio site on Next.js 16 (App Router), React 19, TypeScript and Tailwind CSS 4. The UI mimics a macOS desktop: a menu bar, overlapping windows, and a dock. Each dock tab is its own route (`/home`, `/education`, `/experiences`, `/music`; `/` is the bare desktop) listed in `app/_data/tabs.ts`, but the pages render nothing: the layout passes every window's content to `Desktop`, and `WindowManager` tracks which are open, their stacking order and minimized state, so windows stay open across navigation. The menu bar and dock start hidden: the labelled keys of the desktop keyboard (`keyboard-figure.ts`) show them, open the popup windows and follow links, all handled in `app/_components/shell.tsx`. The portfolio text is in `app/_data/profile.ts`. `@/*` resolves to the repository root.

`next.config.ts` changes default behavior in ways that affect how pages must be written:

- `cacheComponents: true`: data fetching is dynamic by default, caching is opted into with the `use cache` directive, and the static shell is prerendered with dynamic content streamed in. The `runtime` route segment config is not supported. Client-side navigation keeps previous routes mounted but hidden (React `<Activity>`), so component state survives navigating away and back.
- `partialPrefetching: true`: links prefetch one reusable App Shell per route. Use `<Link prefetch={true}>` to also prefetch URL-specific content.

Tailwind runs through the `@tailwindcss/turbopack` loader declared in `turbopack.rules`, so there is no PostCSS config or `tailwind.config.*`. Theme tokens are defined with `@theme inline` in `app/globals.css`, and dark mode is the `data-theme` attribute on `<html>` (the `dark:` variant is redefined to match it). It is set before paint by the script in `app/_data/theme.ts`, follows the system until the menu bar toggle saves a choice to `localStorage`.

## Responsive sizing

Every window and component follows the "Responsive sizing" rules in `AGENTS.md`: CSS only (no resize listeners), container queries for window content, `clamp()` type, `auto-fill` grids and capped widths.

## macOS styling

Follow the "macOS styling" rules in `AGENTS.md`. In short: anything that opens over the desktop, including keyboard popups, is a `Window` (no custom modals), colors come from the `background` and `foreground` tokens so both themes work, and dock icons come in light and dark versions. Window open, close, minimize and maximize motion is in `app/window-motion.css` and `app/_components/window-motion.ts`: animate only `transform`, `opacity` and `clip-path`, maximized means full screen, and reduced motion means a plain fade. Timings and easing curves are under "Motion" in `AGENTS.md`.

## Project Overview


## Common Commands


## Architecture & Conventions


## Guardrails

