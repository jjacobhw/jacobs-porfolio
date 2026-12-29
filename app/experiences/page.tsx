import type { Metadata } from "next";
import { Timeline } from "../_components/timeline";
import { experiences } from "../_data/profile";

export const metadata: Metadata = { title: "Experiences" };

export default function Experiences() {
  return <Timeline heading="Experiences" entries={experiences} />;
}
