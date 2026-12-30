import { Component as ProfileCard } from "@/components/ui/profile-card";
import { profile } from "../_data/profile";

export function Home() {
  return (
    // The outer box is the container, so cqi below means the window's width.
    <div className="@container">
      <section className="mx-auto flex max-w-[clamp(20rem,55cqi,28rem)] flex-col items-center">
        <ProfileCard
          handle={profile.handle}
          handleUrl={profile.handleUrl}
          headline={profile.headline}
          photo={profile.photo}
          href="/experiences"
          actionLabel="View my work"
        />

        <p className="mt-8 text-center text-[clamp(0.875rem,0.75rem+0.4cqi,1rem)] leading-relaxed text-foreground/60">
          {profile.introduction}
        </p>
      </section>
    </div>
  );
}
