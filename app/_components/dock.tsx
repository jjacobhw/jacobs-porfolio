"use client";

import { DockNav, type DockNavItem } from "@/components/ui/dock-nav";
import { Briefcase, GraduationCap, House, type LucideIcon } from "lucide-react";
import Image from "next/image";
import { links } from "../_data/profile";
import { type TabId, tabs } from "../_data/tabs";
import { useWindowManager } from "./window-manager";

const tabIcons: Record<TabId, { Icon: LucideIcon; color: string }> = {
  "/": { Icon: House, color: "from-sky-400 to-blue-600" },
  "/education": { Icon: GraduationCap, color: "from-violet-400 to-purple-600" },
  "/experiences": { Icon: Briefcase, color: "from-amber-400 to-orange-600" },
};

const socialItems: DockNavItem[] = links.map((link, index) => ({
  label: link.label,
  href: link.href,
  dividerBefore: index === 0,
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

export function Dock() {
  const { windows, focused, open } = useWindowManager();

  const tabItems: DockNavItem[] = tabs.map(({ id, title }) => {
    const { Icon, color } = tabIcons[id];

    return {
      label: title,
      href: id,
      active: focused === id,
      running: windows.some((window) => window.id === id),
      // Clicking the tab already in the URL doesn't navigate, so open it here.
      onSelect: () => open(id),
      icon: (
        <span
          className={`flex aspect-square w-full items-center justify-center rounded-[22%] bg-linear-to-b text-white shadow-sm ${color}`}
        >
          <Icon aria-hidden className="size-3/5" />
        </span>
      ),
    };
  });

  return <DockNav aria-label="Main" items={[...tabItems, ...socialItems]} />;
}
