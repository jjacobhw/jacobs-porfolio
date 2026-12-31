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
  // such as "/Jacobs_Resume.pdf".
  resumeUrl: "/Jacobs_Resume.pdf",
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
export const instructions: string[] = ["Click the keyboard buttons to open pop-up windows for more info or access additional services. The menu and dock can be activated and deactivated at any time by clicking their respective keys.",
                                       "Windows can be panned, resized, minimized/maximized and closed in the same way as a desktop application. Double click to the side of the desktop to reset the keyboard to its original position.",
                                       "Once the dock and menu are open, you can click the icons to navigate to different pages or external links.",
                                       "Enjoy :)",
];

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

export type Activity = {
  title: string;
  /** The dates, shown beside the title. */
  period?: string;
  /** Your position, shown under the title. */
  role?: string;
  /** Who gave it out, shown under the title. */
  issuer?: string;
  description?: string;
};

export type EducationEntry = {
  degree: string;
  school: string;
  period: string;
  // A list left empty is not shown.
  coursework: { level: string; courses: string[] }[];
  activities: Activity[];
  extracurriculars: Activity[];
};

export const education: EducationEntry[] = [
  {
    degree: "Bachelors of Science in Computer Science",
    school: "University of California, Santa Cruz",
    period: "2023 – 2027",
    coursework: [
      {
        level: "Graduate",
        courses: [
          "Artificial Intelligence",
          "Advanced Cloud Computing",
          "Stream Processing and Machine Learning Systems Design",
          "Foundations of AI Security",
        ],
      },
      {
        level: "Undergraduate",
        courses: [
          "Data Structures & Algorithms",
          "Probability & Statistics",
          "Computer Architecture",
          "Computer Systems Design",
          "Artificial Intelligence",
          "Machine Learning",
          "Natural Language Processing",
          "Software Engineering",
          "Programming Languages",
          "Analysis of Algorithms",
          "Ethics & Algorithms",
          "Applied Discrete Mathematics",
          "Linear Algebra",
          "Vector Calculus",
          "Computer Systems & Assembly Language",
          "Computer Systems & C Programming",
          "Data Analysis & Emperical Methods",
          "Programming Abstractions in Python",
        ],
      },
    ],
    // Replace the placeholders below with your own.
    activities: [
      {
        title: "Sustainable Computing Lab",
        role: "Undergraduate Researcher",
        period: "March 2026 – Present",
        description: "Sustainable Cloud Computing/Distributed Systems",
      },
      {
        title: "AI Explainable Accountability (AIEA) Lab",
        role: "Undergraduate Researcher",
        period: "January 2026 – Present",
        description: "Explainable AI and AI Trustworthiness",
      },
      {
        title: "Teaching Assistant",
        role: "Baskin Engineering at UCSC",
        period: "January 2026 – Present",
        description: "Tutor and grader for Computer Science & Engineering courses.",
      },
    ],
    extracurriculars: [
      {
        title: "Citylight Bible Church Member",
        role: "Campuslight AV Team",
        period: "January 2026 – Present",
        description: "Managed audio, slides and visual equipment for weekly Bible studies.",
      },
      {
        title: "Soon Movement Global",
        role: "Member",
        period: "March 2024 – Present",
        description: "Proclaiming the Gospel (Romans 10:1 NASB1995).",
      },
    ],
  },
];

// Shown under their own title in the Education window.
export const certifications: Activity[] = [
  {
    title: "AWS Certified Soulutions Architect – Associate",
    issuer: "Amazon",
    period: "In Progress",
  },
  {
    title: "AMD ROCm Certified Associate",
    issuer: "AMD",
    period: "July 2026",
  },
  {
    title: "Claude 101",
    issuer: "Anthropic",
    period: "July 2026",
  },
  {
    title: "AI Fluency Framework & Foundations",
    issuer: "Anthropic",
    period: "January 2026",
  },
  {
    title: "Computing in Python IV: Objects & Algorithms",
    issuer: "Georgia Institute of Technology",
    period: "August 2024",
  },
  {
    title: "Computing in Python III: Data Structures",
    issuer: "Georgia Institute of Technology",
    period: "December 2023",
  },
  {
    title: "Computing in Python II: Control Structures",
    issuer: "Georgia Institute of Technology",
    period: "November 2022",
  },

];

export const experiences: TimelineEntry[] = [
  {
    title: "Software Engineer/Undergraduate Researcher",
    organization: "Sustainable Computing Lab at UCSC",
    period: "March 2026 – Present",
    description: "Worked with Professor Abel Souza on Carbon-aware scheduling for cloud and distributed systems.",
  },
  {
    title: "Undergraduate Researcher",
    organization: "Artificial Intelligence Explainable Accountability (AIEA) Lab at UCSC",
    period: "January 2026 – Present",
    description: "Worked with Professor Leilani Gilpin on.",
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
