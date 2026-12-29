// All portfolio text lives here. Replace the placeholders with your own details.

export type TimelineEntry = {
  title: string;
  organization: string;
  period: string;
  description: string;
};

export const profile = {
  name: "Jacob Hong-En Wei",
  handle: "@jacobhwei",
  handleUrl: "https://www.instagram.com/jacobhwei/",
  // A file in public/ is referenced without "public", e.g. "/jacob.jpg".
  photo:
    "/jacob.jpg",
  headline: "",
  introduction:
    "Introduce yourself in a few sentences: who you are, what you enjoy building, and what you are looking for next.",
};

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
  { label: "LinkedIn", iconSrc: "/icons/linkedin.svg" },
  {
    label: "Instagram",
    href: profile.handleUrl,
    iconSrc: "/icons/instagram.svg",
  },
  { label: "Spotify", iconSrc: "/icons/spotify.svg" },
  { label: "Mail", iconSrc: "/icons/apple-mail.svg" },
  { label: "Devotionals", iconSrc: "/icons/apple-pages.svg" },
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
