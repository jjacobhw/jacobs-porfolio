import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { Desktop } from "./_components/desktop";
import { Dock } from "./_components/dock";
import { Home } from "./_components/home";
import { Intro } from "./_components/intro";
import { MenuBar } from "./_components/menu-bar";
import { Music } from "./_components/music";
import { Timeline } from "./_components/timeline";
import { Wallpaper } from "./_components/wallpaper";
import { WindowManager } from "./_components/window-manager";
import { education, experiences, profile } from "./_data/profile";
import { themeScript } from "./_data/theme";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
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
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
      // The theme script sets data-theme before React loads.
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="flex h-dvh flex-col overflow-hidden">
        <Intro />
        <WindowManager>
          <MenuBar
            title={profile.name || profile.handle}
            resumeUrl={profile.resumeUrl}
            email={profile.email}
          />
          <main className="relative isolate min-h-0 flex-1">
            <Wallpaper />
            <Desktop
              contents={{
                "/home": <Home />,
                "/education": (
                  <Timeline heading="Education" entries={education} />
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
          <div className="relative z-10 flex h-24 shrink-0 items-end px-2 pb-2">
            <Dock />
          </div>
        </WindowManager>
      </body>
    </html>
  );
}
