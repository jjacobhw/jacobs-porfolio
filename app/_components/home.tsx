import { Component as ProfileCard } from "@/components/ui/profile-card";
import { profile } from "../_data/profile";

export function Home() {
  return (
    <section className="mx-auto flex max-w-sm flex-col items-center">
      <ProfileCard
        name={profile.name}
        handle={profile.handle}
        handleUrl={profile.handleUrl}
        headline={profile.headline}
        photo={profile.photo}
        href="/experiences"
        actionLabel="View my work"
      />

      <p className="mt-8 text-center text-sm leading-6 text-foreground/60">
        {profile.introduction}
      </p>
    </section>
  );
}
