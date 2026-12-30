"use client";

import { DockNav, type DockNavItem } from "@/components/ui/dock-nav";
import Image from "next/image";
import { links } from "../_data/profile";
import { isTabId, type TabId, tabs } from "../_data/tabs";
import { useWindowManager } from "./window-manager";

// Tabs without an entry here are opened by one of the links instead.
const tabIcons: Partial<Record<TabId, { light: string; dark: string }>> = {
  "/home": {
    light: "/icons/apple-contacts.svg",
    dark: "/icons/apple-contacts-dark.svg",
  },
  "/education": {
    light: "/icons/apple-books.svg",
    dark: "/icons/apple-books-dark.svg",
  },
  "/experiences": {
    light: "/icons/apple-files.svg",
    dark: "/icons/apple-files-dark.svg",
  },
};

// CSS picks the image, so the server doesn't need to know the theme.
function ThemedIcon({ src, srcDark }: { src: string; srcDark?: string }) {
  return (
    <span className="flex aspect-square w-full items-center justify-center">
      <Image
        src={src}
        alt=""
        width={64}
        height={64}
        className={`size-full object-contain ${srcDark ? "dark:hidden" : ""}`}
      />
      {srcDark && (
        <Image
          src={srcDark}
          alt=""
          width={64}
          height={64}
          className="hidden size-full object-contain dark:block"
        />
      )}
    </span>
  );
}

const socialItems: DockNavItem[] = links.map((link, index) => ({
  label: link.label,
  href: link.href,
  dividerBefore: index === 0,
  icon: <ThemedIcon src={link.iconSrc} srcDark={link.iconSrcDark} />,
}));

export function Dock() {
  const { windows, focused, open } = useWindowManager();

  function windowState(id: TabId) {
    return {
      active: focused === id,
      running: windows.some((window) => window.id === id),
      // Clicking the tab already in the URL doesn't navigate, so open it here.
      onSelect: () => open(id),
    };
  }

  const tabItems = tabs.flatMap(({ id, title }): DockNavItem[] => {
    const iconSrc = tabIcons[id];
    if (!iconSrc) return [];

    const item: DockNavItem = {
      label: title,
      href: id,
      ...windowState(id),
      icon: <ThemedIcon src={iconSrc.light} srcDark={iconSrc.dark} />,
    };
    return [item];
  });

  const linkItems = socialItems.map((item) =>
    item.href && isTabId(item.href)
      ? { ...item, ...windowState(item.href) }
      : item,
  );

  return <DockNav aria-label="Main" items={[...tabItems, ...linkItems]} />;
}
