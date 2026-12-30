// All portfolio text lives here. Replace the placeholders with your own details.

export type TimelineEntry = {
  title: string;
  organization: string;
  period: string;
  description: string;
};

export const profile = {
  name: "Jacob H. Wei",
  handle: "@jacobhwei",
  handleUrl: "https://www.instagram.com/jacobhwei/",
  // Opened by the menu bar's Resume button: a full URL, or a file in public/
  // such as "/resume.pdf".
  resumeUrl: "/resume.pdf",
  // Used by the Email key and the menu bar's Email button.
  email: "jhwei@ucsc.edu",
  // A file in public/ is referenced without "public", e.g. "/jacob.jpg".
  photo:
    "/jacob.jpg",
  headline: "",
  introduction:
    "Hello, I'm Jacob! I have a passion for software development, where my specialization lies within cloud computing, AI infrastructure and explainable AI. In my free time, I like to read the Bible, listen to music, cook, golf, building computers, spending time outdoors with friends and going to the beach. Feel free to learn more about me in the dock and thanks for checking out my portfolio!",
};

// Shown by the keyboard's info key, one paragraph per entry.
export const instructions: string[] = ["Instructions coming soon."];

// Shown in the dock, after the page tabs. An entry without `href` goes nowhere.
// `iconSrcDark` replaces `iconSrc` in dark mode.
export const links: {
  label: string;
  href?: string;
  iconSrc: string;
  iconSrcDark?: string;
}[] = [
  {
    label: "GitHub",
    href: "https://github.com/jjacobhw",
    iconSrc: "/icons/github.svg",
    iconSrcDark: "/icons/github-dark.svg",
  },
  {
    label: "LinkedIn",
    href: "https://www.linkedin.com/in/jacob-wei",
    iconSrc: "/icons/linkedin.svg",
  },
  {
    label: "Instagram",
    href: profile.handleUrl,
    iconSrc: "/icons/instagram.svg",
  },
  { label: "Spotify", href: "/music", iconSrc: "/icons/spotify.svg" },
  { label: "Mail", iconSrc: "/icons/apple-mail.svg" },
];

export const education: TimelineEntry[] = [
  {
    title: "Computer Science B.S.",
    organization: "University of California, Santa Cruz",
    period: "2023 – 2027",
    description: "Relevant coursework, honors, or activities.",
  },
];

export const experiences: TimelineEntry[] = [
  {
    title: "Job title",
    organization: "Company name",
    period: "Start date – End date",
    description: "What you worked on and the impact it had.",
  },
  {
    title: "Job title",
    organization: "Company name",
    period: "Start date – End date",
    description: "What you worked on and the impact it had.",
  },
  {
    title: "Job title",
    organization: "Company name",
    period: "Start date – End date",
    description: "What you worked on and the impact it had.",
  },
];

// `image` is a file in public/, such as "/music/cover.jpg". Without one a
// colored placeholder is drawn. `href` is the item's Spotify link.
export type MusicItem = {
  title: string;
  detail?: string;
  image?: string;
  href?: string;
};

// Hand-picked cards for the Music window, in the order listed. In Spotify,
// choose Share, then Copy link, and paste it here. A row left empty is filled
// automatically from your listening. Anything listed here is shown publicly.
export const featured: {
  playlists: string[];
  albums: string[];
  artists: string[];
} = {
  playlists: ["https://open.spotify.com/playlist/60jTYRFHjXB2C9itKCLaaD?si=31184cf000f94578",
              "https://open.spotify.com/playlist/4ID529qsLjREfKrdcE44LB?si=7be844ca5d3e4bc7",
              "https://open.spotify.com/playlist/6M1LWrEhrdaByxMtFElsqX?si=aff67d1d5c6d43af",
              "https://open.spotify.com/playlist/06FVm9JEKkqasZjGaCeNkX?si=e55cf787f399431d",
  ],
  albums: ["https://open.spotify.com/album/3mH6qwIy9crq0I9YQbOuDf?si=f1XXjk2aSiKE2HeACitAfQ",
           "https://open.spotify.com/album/7D2NdGvBHIavgLhmcwhluK?si=W7h63-VPQlakK0ldXH2qRA",
           "https://open.spotify.com/album/0TMmGHybMKtsjBBEmwXHkF?si=LAM4kfnlT8eEk1ADeV6CBQ",
           "https://open.spotify.com/album/5DfKDonIvNlxlzA4ORIOFm?si=HLhFbDPXTbeoxKIB8O3TWQ",
           "https://open.spotify.com/album/0fEO7g2c5onkaXsybEtuD2?si=awUiJcGPRvewEWsJeKASIQ",

    
  ],
  artists: ["https://open.spotify.com/artist/3dz0NnIZhtKKeXZxLOxCam?si=EgDgwkVgT2OZ3B53jHkkAA",
            "https://open.spotify.com/artist/20wkVLutqVOYrc0kxFs7rA?si=ocgMPTMlSXOIY1a37KhUiA",
            "https://open.spotify.com/artist/6HvZYsbFfjnjFrWF950C9d?si=MhiSN_aDSAyRZNd4LRpmiQ",
            "https://open.spotify.com/artist/2I8H267eH5va9da4vGt38O?si=R-GYoukzQ5OY1QyNI_Ml0w",
            "https://open.spotify.com/artist/35l9BRT7MXmM8bv2WDQiyB?si=v_CMrcXPRPCaffviUkKr8g",
  ],
};

// Shown in the window that the dock's Spotify button opens. The lists are only
// used when Spotify can't be reached.
export const music: {
  profileUrl: string;
  playlists: MusicItem[];
  albums: MusicItem[];
  artists: MusicItem[];
  /** `share` is a percentage of your listening. */
  genres: { name: string; share: number }[];
} = {
  // Your Spotify profile. The button is hidden while this is empty.
  profileUrl: "",
  playlists: [
    { title: "Gengar", detail: "What it's for" },
    { title: "Playlist two", detail: "What it's for" },
    { title: "Playlist three", detail: "What it's for" },
    { title: "Playlist four", detail: "What it's for" },
  ],
  albums: [
    { title: "Album one", detail: "Artist name" },
    { title: "Album two", detail: "Artist name" },
    { title: "Album three", detail: "Artist name" },
    { title: "Album four", detail: "Artist name" },
  ],
  artists: [
    { title: "Artist one" },
    { title: "Artist two" },
    { title: "Artist three" },
    { title: "Artist four" },
  ],
  genres: [
    { name: "Genre one", share: 40 },
    { name: "Genre two", share: 30 },
    { name: "Genre three", share: 20 },
    { name: "Genre four", share: 10 },
  ],
};
