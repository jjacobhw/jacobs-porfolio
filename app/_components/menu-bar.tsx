"use client";

import { useSyncExternalStore } from "react";
import { ThemeToggle } from "./theme-toggle";
import { useWindowManager } from "./window-manager";

function subscribe(onChange: () => void) {
  const timer = setInterval(onChange, 1000);
  return () => clearInterval(timer);
}

// For example "Tue Dec 29 2026".
function getDate() {
  return new Date()
    .toLocaleDateString("en-US", {
      weekday: "short",
      month: "short",
      day: "numeric",
      year: "numeric",
    })
    .replaceAll(",", "");
}

// For example "9:05 AM".
function getTime() {
  return new Date().toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
  });
}

// The server can't know the visitor's time, so the clock starts empty.
function getServerSnapshot() {
  return "";
}

export function MenuBar({
  title,
  resumeUrl,
  email,
}: {
  title: string;
  resumeUrl: string;
  email: string;
}) {
  const { minimizeAll } = useWindowManager();
  const date = useSyncExternalStore(subscribe, getDate, getServerSnapshot);
  const time = useSyncExternalStore(subscribe, getTime, getServerSnapshot);

  return (
    <header className="flex min-h-7 shrink-0 items-center justify-between gap-2 bg-white/40 px-[clamp(0.5rem,2vw,1rem)] text-[0.8125rem] backdrop-blur-2xl dark:bg-black/35">
      <div className="flex min-w-0 items-center gap-[clamp(0.25rem,1.5vw,0.75rem)]">
        <button
          type="button"
          title="Minimize all windows"
          onClick={minimizeAll}
          className="min-w-0 cursor-pointer truncate rounded-md px-2 py-0.5 font-semibold hover:bg-foreground/10"
        >
          {title}
        </button>
        <a
          // Inert, like Resume, until email is filled in.
          href={email ? `mailto:${email}` : undefined}
          className="rounded-md px-2 py-0.5 font-medium hover:bg-foreground/10"
        >
          Email
        </a>
        <a
          // Without an href the link is inert until resumeUrl is filled in.
          href={resumeUrl || undefined}
          target="_blank"
          rel="noopener noreferrer"
          className="rounded-md px-2 py-0.5 font-medium hover:bg-foreground/10"
        >
          Resume
        </a>
        <ThemeToggle />
      </div>
      <div className="flex shrink-0 items-center">
        <time className="flex gap-4">
          {/* Phones only have room for the time. */}
          <span className="max-sm:hidden">{date}</span>
          <span>{time}</span>
        </time>
      </div>
    </header>
  );
}
