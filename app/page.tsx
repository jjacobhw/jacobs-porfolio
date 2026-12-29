import { DockNav } from "@/components/ui/dock-nav";
import { Component as ProfileCard } from "@/components/ui/profile-card";
import Image from "next/image";
import { links, profile } from "./_data/profile";

const dockItems = links.map((link) => ({
  ...link,
  icon: (
    <span className="flex aspect-square w-full items-center justify-center">
      <Image
        src={link.iconSrc}
        alt=""
        width={64}
        height={64}
        className={`size-full object-contain ${link.iconSrcDark ? "dark:hidden" : ""}`}
      />
      {link.iconSrcDark && (
        <Image
          src={link.iconSrcDark}
          alt=""
          width={64}
          height={64}
          className="hidden size-full object-contain dark:block"
        />
      )}
    </span>
  ),
}));

export default function Greeting() {
  return (
    <section className="flex flex-1 flex-col items-center justify-center">
      <div className="pointer-events-none fixed inset-0 -z-10 bg-[radial-gradient(60%_50%_at_50%_0%,rgb(99_102_241/0.12),transparent)]" />

      <ProfileCard
        name={profile.name}
        handle={profile.handle}
        handleUrl={profile.handleUrl}
        headline={profile.headline}
        photo={profile.photo}
        href="/experiences"
        actionLabel="View my work"
      />

      {/* Fixed height so magnified icons don't shift the page. */}
      <div className="mt-2 flex h-28 w-full max-w-md items-end">
        <DockNav aria-label="Social links" items={dockItems} />
      </div>

      <p className="mt-8 max-w-md text-center text-sm leading-6 text-foreground/60">
        {profile.introduction}
      </p>
    </section>
  );
}
