"use client";

import type { FormEvent, ReactNode } from "react";
import { instructions, profile } from "../_data/profile";

export type PopupName = "info" | "email" | "resume";

const FIELD =
  "w-full rounded-lg border border-foreground/15 bg-transparent px-3 py-2 text-sm";
const BUTTON =
  "cursor-pointer rounded-lg bg-foreground px-4 py-2 text-sm font-semibold text-background";

function Info() {
  return (
    <div className="space-y-3 text-sm leading-relaxed text-foreground/70">
      {instructions.map((paragraph) => (
        <p key={paragraph}>{paragraph}</p>
      ))}
    </div>
  );
}

// There is no mail server: the visitor's own mail app sends the message.
function Email() {
  function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const subject = encodeURIComponent(String(data.get("subject")));
    const body = encodeURIComponent(String(data.get("message")));
    window.location.href = `mailto:${profile.email}?subject=${subject}&body=${body}`;
  }

  return (
    <form onSubmit={send} className="flex flex-col gap-3">
      <p className="text-sm text-foreground/70">
        Have a question or an opportunity? Please email me at{" "}
        <a href={`mailto:${profile.email}`} className="underline">
          {profile.email}
        </a> or contact me via cell: +1-714-227-1611.
      </p>
      <input
        name="subject"
        required
        placeholder="Subject"
        aria-label="Subject"
        className={FIELD}
      />
      <textarea
        name="message"
        required
        rows={6}
        placeholder="Message"
        aria-label="Message"
        className={`${FIELD} resize-none`}
      />
      <button type="submit" className={`${BUTTON} self-end`}>
        Open in mail app
      </button>
    </form>
  );
}

function Resume() {
  return (
    <div className="flex min-h-0 flex-1 flex-col gap-3">
      <iframe
        src={profile.resumeUrl}
        title="Resume"
        className="min-h-0 w-full flex-1 rounded-lg bg-white"
      />
      {/* Some phone browsers can't show a PDF inside a page. */}
      <a
        href={profile.resumeUrl}
        target="_blank"
        rel="noopener noreferrer"
        className={`${BUTTON} self-end`}
      >
        Open in new tab
      </a>
    </div>
  );
}

export const POPUPS: Record<
  PopupName,
  { title: string; size: string; Content: () => ReactNode }
> = {
  info: {
    title: "How to use this site",
    size: "max-h-full max-w-lg",
    Content: Info,
  },
  email: { title: "Inquiries", size: "max-h-full max-w-lg", Content: Email },
  resume: { title: "Resume", size: "h-full max-w-4xl", Content: Resume },
};
