import type { Metadata } from "next";
import { StoryPage } from "@/components/story-page";

export const metadata: Metadata = {
  title: "Story",
  description: "I came. I saw. To be continued.",
};

export default function MeRoute() {
  return <StoryPage />;
}
