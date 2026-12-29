import { ArrowRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

export type ProfileCardProps = {
  name: string;
  handle: string;
  handleUrl: string;
  headline: string;
  photo: string;
  href: string;
  actionLabel: string;
};

export function Component({
  name,
  handle,
  handleUrl,
  headline,
  photo,
  href,
  actionLabel,
}: ProfileCardProps) {
  return (
    <article className="w-full max-w-md rounded-2xl border border-black/8 bg-white p-2 shadow-xl shadow-black/5 transition-transform duration-700 ease-out hover:scale-[1.02] motion-reduce:transform-none motion-reduce:transition-none dark:border-white/10 dark:bg-zinc-950 dark:shadow-black/60">
      <div className="group relative aspect-square overflow-hidden rounded-xl">
        <Image
          src={photo}
          alt=""
          fill
          preload
          sizes="(min-width: 480px) 448px, 100vw"
          className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03] motion-reduce:transform-none"
        />
        <div className="pointer-events-none absolute inset-x-0 top-0 h-32 bg-linear-to-b from-black/50 to-transparent" />
        <h1 className="absolute top-5 left-5 text-2xl font-medium tracking-tight text-white drop-shadow-lg">
          {name}
        </h1>
      </div>

      <div className="flex items-center justify-between gap-3 px-2 pt-3 pb-1">
        <div className="min-w-0 transition-transform duration-500 ease-out hover:translate-x-1 motion-reduce:transform-none">
          <a
            href={handleUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="font-mono text-xs text-zinc-800 underline-offset-4 hover:underline dark:text-zinc-200"
          >
            {handle}
          </a>
          <p className="text-xs text-zinc-500">{headline}</p>
        </div>
        <Link
          href={href}
          className="group/action flex shrink-0 items-center gap-1.5 rounded-lg bg-zinc-900 px-3 py-2 text-sm font-medium text-white transition duration-300 ease-out hover:bg-zinc-700 active:scale-95 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-white"
        >
          {actionLabel}
          <ArrowRight
            aria-hidden
            className="size-4 transition-transform group-hover/action:translate-x-0.5"
          />
        </Link>
      </div>
    </article>
  );
}

export default Component;
