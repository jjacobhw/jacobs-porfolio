// Each tab is a route that opens a window of the same name.
export const tabs = [
  { id: "/home", title: "About" },
  { id: "/education", title: "Education" },
  { id: "/experiences", title: "Experiences" },
  { id: "/music", title: "Music" },
] as const;

export type TabId = (typeof tabs)[number]["id"];

export function isTabId(value: string): value is TabId {
  return tabs.some((tab) => tab.id === value);
}
