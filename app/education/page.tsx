import type { Metadata } from "next";
import { Timeline } from "../_components/timeline";
import { education } from "../_data/profile";

export const metadata: Metadata = { title: "Education" };

export default function Education() {
  return <Timeline heading="Education" entries={education} />;
}
