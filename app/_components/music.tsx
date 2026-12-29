import { Inter, Plus_Jakarta_Sans } from "next/font/google";
import Image from "next/image";
import { Suspense } from "react";
import { getMusic } from "@/lib/spotify";
import type { MusicItem } from "../_data/profile";

const inter = Inter({ variable: "--font-inter", subsets: ["latin"] });

const jakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
});

// Stand-ins for covers that have no image yet.
const PLACEHOLDERS = [
  "from-[#1db954] to-[#0b4f24]",
  "from-[#8d67ab] to-[#2d1b4e]",
  "from-[#e8115b] to-[#5a0724]",
  "from-[#1e90c8] to-[#0b2f4a]",
];

function Cover({
  item,
  index,
  round,
}: {
  item: MusicItem;
  index: number;
  round?: boolean;
}) {
  return (
    <div
      className={`relative aspect-square overflow-hidden bg-linear-to-br shadow-lg shadow-black/40 ${round ? "rounded-full" : "rounded-md"} ${PLACEHOLDERS[index % PLACEHOLDERS.length]}`}
    >
      {item.image && (
        <Image
          src={item.image}
          alt=""
          fill
          sizes="12rem"
          // Spotify's images are loaded straight from Spotify, not re-hosted.
          unoptimized={item.image.startsWith("https://")}
          className="object-cover"
        />
      )}
    </div>
  );
}

// Five cards to a line, or three in a narrow window.
function Shelf({
  heading,
  items,
  round,
}: {
  heading: string;
  items: MusicItem[];
  round?: boolean;
}) {
  return (
    <section className="mt-8">
      <h2 className="title-section">{heading}</h2>
      <ul className="mt-3 grid grid-cols-5 gap-3 @max-[30rem]:grid-cols-3">
          {items.map((item, index) => {
            const card = (
              <>
                <Cover item={item} index={index} round={round} />
                <p className="text-body mt-3 truncate font-semibold!">{item.title}</p>
                {item.detail && (
                  <p className="text-meta truncate">{item.detail}</p>
                )}
              </>
            );
            const style = `block rounded-lg bg-[#181818] p-3 ${round ? "text-center" : ""}`;

            return (
              <li key={`${item.title}-${item.detail}`} className="min-w-0">
                {item.href ? (
                  <a
                    href={item.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`${style} transition-colors hover:bg-[#282828]`}
                  >
                    {card}
                  </a>
                ) : (
                  <div className={style}>{card}</div>
                )}
              </li>
            );
          })}
      </ul>
    </section>
  );
}

async function MusicContent() {
  const music = await getMusic();

  return (
    <>
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-meta flex items-center gap-1.5">
          </p>
          <h1 className="title-hero mt-1">Music I Like</h1>
        </div>
        {music.profileUrl && (
          <a
            href={music.profileUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-body rounded-full bg-[#1db954] px-5 py-2 font-bold! text-black hover:bg-[#1ed760]"
          >
            Open in Spotify
          </a>
        )}
      </header>

      <Shelf heading="Featured Playlists" items={music.playlists} />
      <Shelf heading="Favorite albums" items={music.albums} />
      <Shelf heading="Favorite artists" items={music.artists} round />

      {music.genres.length > 0 && (
        <section className="mt-8">
          <h2 className="title-section">Top genres</h2>
          <ul className="mt-3 space-y-3 rounded-lg bg-[#181818] p-4">
            {music.genres.map(({ name, share }) => (
              <li key={name}>
                <div className="flex justify-between gap-4">
                  <span className="text-body">{name}</span>
                  <span className="text-meta tabular-metric">{share}%</span>
                </div>
                <div
                  aria-hidden
                  className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-[#282828]"
                >
                  <div
                    className="h-full rounded-full bg-[#1db954]"
                    style={{ width: `${share}%` }}
                  />
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}

export function Music() {
  return (
    // The negative margins cancel the window's padding, so the color fills it.
    <div
      className={`${inter.variable} ${jakarta.variable} spotify @container -mx-6 -my-8 min-h-[calc(100%+4rem)] px-5 py-8 md:-mx-12 md:px-8`}
    >
      {/* Everything in here grows and shrinks with the window's width. */}
      <div className="spotify-scale">
        <Suspense fallback={<p className="text-meta">Loading music…</p>}>
          <MusicContent />
        </Suspense>
      </div>
    </div>
  );
}
