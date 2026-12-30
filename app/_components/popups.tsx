"use client";

import { X } from "lucide-react";
import { type FormEvent, type ReactNode, useEffect, useRef } from "react";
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

const POPUPS: Record<
  PopupName,
  { title: string; size: string; Content: () => ReactNode }
> = {
  info: { title: "How to use this site", size: "max-w-lg", Content: Info },
  email: { title: "Inquiries", size: "max-w-lg", Content: Email },
  resume: { title: "Resume", size: "h-full max-w-4xl", Content: Resume },
};

export function Popup({
  name,
  onClose,
}: {
  name: PopupName;
  onClose: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const { title, size, Content } = POPUPS[name];

  // A modal dialog keeps focus inside and closes on Escape.
  useEffect(() => {
    const element = dialog.current!;
    element.showModal();
    return () => element.close();
  }, []);

  return (
    <dialog
      ref={dialog}
      aria-label={title}
      // Not onClose, which also fires when React's development remount closes
      // the dialog.
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      // Only the backdrop: everything inside is covered by the box below.
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
      className={`m-auto w-[calc(100%-1.5rem)] overflow-hidden rounded-xl border border-black/10 bg-background p-0 text-foreground shadow-2xl backdrop:bg-black/50 open:flex open:flex-col dark:border-white/15 ${size} ${name === "resume" ? "max-h-[calc(100dvh-2rem)]" : ""}`}
    >
      <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto p-[clamp(1rem,3vw,1.5rem)]">
        <div className="flex items-center justify-between gap-4">
          <h2 className="text-base font-semibold">{title}</h2>
          <button
            type="button"
            aria-label="Close"
            onClick={onClose}
            className="flex size-7 cursor-pointer items-center justify-center rounded-md hover:bg-foreground/10"
          >
            <X aria-hidden className="size-4" />
          </button>
        </div>
        <Content />
      </div>
    </dialog>
  );
}
