import type { Metadata } from "next";
import { Geist, Geist_Mono, Nunito } from "next/font/google";
import { Desktop } from "./_components/desktop";
import { Dock } from "./_components/dock";
import { Education } from "./_components/education";
import { Home } from "./_components/home";
import { Intro } from "./_components/intro";
import { MenuBar } from "./_components/menu-bar";
import { Music } from "./_components/music";
import { Reveal, Shell } from "./_components/shell";
import { Timeline } from "./_components/timeline";
import { Wallpaper } from "./_components/wallpaper";
import { WindowManager } from "./_components/window-manager";
import {
  certifications,
  education,
  experiences,
  profile,
} from "./_data/profile";
import { themeScript } from "./_data/theme";
import "./globals.css";
import "./window-motion.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

// The keyboard's labels, where Helvetica Rounded isn't installed.
const nunito = Nunito({
  variable: "--font-nunito",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: `${profile.name} | Portfolio`,
    template: `%s | ${profile.name}`,
  },
  description: profile.headline,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} ${nunito.variable} h-full antialiased`}
      // The theme script sets data-theme before React loads.
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="flex h-dvh flex-col overflow-hidden">
        <Intro />
        <WindowManager>
          <Shell>
            <Reveal part="menu">
              <MenuBar
                title={profile.name || profile.handle}
                resumeUrl={profile.resumeUrl}
                email={profile.email}
              />
            </Reveal>
            <main className="relative isolate min-h-0 flex-1">
              <Wallpaper />
              <Desktop
                contents={{
                  "/home": <Home />,
                  "/education": (
                    <Education
                      entries={education}
                      certifications={certifications}
                    />
                  ),
                  "/experiences": (
                    <Timeline heading="Experiences" entries={experiences} />
                  ),
                  "/music": <Music />,
                }}
              />
              {children}
            </main>
            {/* Fixed height so magnified icons don't shift the page. */}
            <Reveal part="dock">
              <div className="flex h-24 items-end px-2 pb-2">
                <Dock />
              </div>
            </Reveal>
          </Shell>
        </WindowManager>
      </body>
    </html>
  );
}
