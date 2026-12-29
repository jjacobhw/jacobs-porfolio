"use client";

import { useSyncExternalStore } from "react";
import { ThemeToggle } from "./theme-toggle";

function subscribe(onChange: () => void) {
  const timer = setInterval(onChange, 1000);
  return () => clearInterval(timer);
}

function getTime() {
  return new Date().toLocaleString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

// The server can't know the visitor's time, so the clock starts empty.
function getServerTime() {
  return "";
}

export function MenuBar({ title }: { title: string }) {
  const time = useSyncExternalStore(subscribe, getTime, getServerTime);

  return (
    <header className="flex h-7 shrink-0 items-center justify-between bg-white/40 px-4 text-[13px] backdrop-blur-2xl dark:bg-black/35">
      <span className="font-semibold">{title}</span>
      <div className="flex items-center gap-3">
        <ThemeToggle />
        <time>{time}</time>
      </div>
    </header>
  );
}
