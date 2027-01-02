import "server-only";

import { cacheLife } from "next/cache";
import { featured, music, type MusicItem } from "@/app/_data/profile";

// Needs SPOTIFY_CLIENT_ID, SPOTIFY_CLIENT_SECRET and SPOTIFY_REFRESH_TOKEN.
// Spotify expires the refresh token 180 days after you authorize.

type Image = { url: string; width: number | null };
type Linked = { name: string; external_urls: { spotify: string } };
type Artist = Linked & { images: Image[] };
type Album = Linked & {
  id: string;
  album_type: string;
  images: Image[];
  artists: { name: string }[];
};
type Track = { album: Album };
type Playlist = Linked & {
  public: boolean | null;
  images: Image[] | null;
  items?: { total: number };
  tracks?: { total: number };
};

const SHELF_SIZE = 4;

async function getAccessToken() {
  const {
    SPOTIFY_CLIENT_ID: id,
    SPOTIFY_CLIENT_SECRET: secret,
    SPOTIFY_REFRESH_TOKEN: refreshToken,
  } = process.env;
  if (!id || !secret || !refreshToken) {
    throw new Error("Spotify environment variables are not set");
  }

  const res = await fetch("https://accounts.spotify.com/api/token", {
    method: "POST",
    headers: {
      Authorization: `Basic ${Buffer.from(`${id}:${secret}`).toString("base64")}`,
    },
    body: new URLSearchParams({
      grant_type: "refresh_token",
      refresh_token: refreshToken,
    }),
  });
  if (!res.ok) throw new Error(`Spotify token request failed: ${res.status}`);

  return ((await res.json()) as { access_token: string }).access_token;
}

async function getOne<T>(path: string, token: string) {
  const res = await fetch(`https://api.spotify.com/v1/${path}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) throw new Error(`Spotify ${path} failed: ${res.status}`);

  return (await res.json()) as T;
}

async function getList<T>(path: string, token: string) {
  return (await getOne<{ items: T[] }>(path, token)).items;
}

// The smallest image that still looks sharp on a card.
function pickImage(images: Image[] | null) {
  const sharp = images?.filter((image) => (image.width ?? 0) >= 300);
  return (sharp?.at(-1) ?? images?.[0])?.url;
}

function artistItem(artist: Artist): MusicItem {
  return {
    title: artist.name,
    image: pickImage(artist.images),
    href: artist.external_urls.spotify,
  };
}

function albumItem(album: Album): MusicItem {
  return {
    title: album.name,
    detail: album.artists.map((artist) => artist.name).join(", "),
    image: pickImage(album.images),
    href: album.external_urls.spotify,
  };
}

function playlistItem(playlist: Playlist): MusicItem {
  const total = (playlist.items ?? playlist.tracks)?.total;
  return {
    title: playlist.name,
    detail: total === undefined ? undefined : `${total} songs`,
    image: pickImage(playlist.images),
    href: playlist.external_urls.spotify,
  };
}

// The public embed lookup: no login and not counted against the API quota, but
// it only knows the name and the cover.
async function getEmbed(link: string): Promise<MusicItem> {
  const res = await fetch(
    `https://open.spotify.com/oembed?url=${encodeURIComponent(link)}`,
  );
  if (!res.ok) throw new Error(`Spotify oEmbed ${link} failed: ${res.status}`);

  const { title, thumbnail_url } = (await res.json()) as {
    title: string;
    thumbnail_url?: string;
  };
  return { title, image: thumbnail_url, href: link };
}

// Loads the links from `featured`, through the public lookup when the API
// refuses or there is no token. One that fails both is logged and skipped.
async function getFeatured<T>(
  kind: "playlist" | "album" | "artist",
  links: string[],
  token: string | null,
  toItem: (value: T) => MusicItem,
) {
  const results = await Promise.allSettled(
    links.map(async (link) => {
      const id = link.match(new RegExp(`${kind}[/:]([A-Za-z0-9]{22})`))?.[1];
      if (!id) throw new Error(`Not a Spotify ${kind} link: ${link}`);
      const embed = () => getEmbed(`https://open.spotify.com/${kind}/${id}`);
      if (!token) return embed();

      try {
        return toItem(await getOne<T>(`${kind}s/${id}`, token));
      } catch (error) {
        console.error(error);
        return embed();
      }
    }),
  );

  const items: MusicItem[] = [];
  for (const result of results) {
    if (result.status === "fulfilled") items.push(result.value);
    else console.error(result.reason);
  }
  return { items, failed: items.length < links.length };
}

// Spotify has no "top albums", so rank albums by how many top tracks they hold.
function topAlbums(tracks: Track[]): MusicItem[] {
  const albums = new Map<string, { album: Album; count: number }>();
  for (const { album } of tracks) {
    if (album.album_type === "single") continue;
    const entry = albums.get(album.id) ?? { album, count: 0 };
    entry.count += 1;
    albums.set(album.id, entry);
  }

  // The sort is stable, so ties keep the order of the top tracks.
  return [...albums.values()]
    .sort((a, b) => b.count - a.count)
    .slice(0, SHELF_SIZE)
    .map(({ album }) => albumItem(album));
}

// What fills the rows that have no picks.
async function getListening(token: string) {
  const [me, artists, tracks, playlists] = await Promise.all([
    // Only supplies the button's link, so the page can do without it.
    getOne<Linked>("me", token).catch(() => null),
    getList<Artist>(`me/top/artists?limit=${SHELF_SIZE}`, token),
    getList<Track>("me/top/tracks?limit=50", token),
    getList<Playlist | null>("me/playlists?limit=50", token),
  ]);

  return {
    profileUrl: me?.external_urls.spotify,
    artists: artists.map(artistItem),
    albums: topAlbums(tracks),
    // Private playlists are left out: this page is public.
    playlists: playlists
      .filter((playlist) => playlist !== null)
      .filter((playlist) => playlist.public)
      .slice(0, SHELF_SIZE)
      .map(playlistItem),
  };
}

/**
 * The `featured` picks, with empty rows filled from your listening, or from the
 * list in profile.ts if Spotify can't be reached. The picks don't depend on
 * your account, so they show even then.
 */
export async function getMusic() {
  "use cache";

  const token = await getAccessToken().catch((error) => {
    console.error(error);
    return null;
  });
  const [listening, ...picked] = await Promise.all([
    token
      ? getListening(token).catch((error) => {
          console.error(error);
          return null;
        })
      : null,
    getFeatured("artist", featured.artists, token, artistItem),
    getFeatured("album", featured.albums, token, albumItem),
    getFeatured("playlist", featured.playlists, token, playlistItem),
  ]);
  const [artists, albums, playlists] = picked;

  // Try again soon if something didn't load, rather than keeping it for an hour.
  if (!listening || picked.some((row) => row.failed)) cacheLife("minutes");
  else cacheLife("hours");

  // A row with no picks that loaded is filled automatically.
  const row = (items: MusicItem[], automatic: MusicItem[]) =>
    items.length > 0 ? items : automatic;

  return {
    ...music,
    // A link set in profile.ts wins over the signed-in account's.
    profileUrl: music.profileUrl || (listening?.profileUrl ?? ""),
    artists: row(artists.items, listening?.artists ?? music.artists),
    albums: row(albums.items, listening?.albums ?? music.albums),
    playlists: row(playlists.items, listening?.playlists ?? music.playlists),
    genres: listening ? [] : music.genres,
  };
}
