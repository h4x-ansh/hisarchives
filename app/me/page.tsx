import type { Metadata } from "next";
import { StoryPage } from "@/components/story-page";
import { getCrew } from "@/lib/discord-people";

export const metadata: Metadata = {
  title: "Story",
  description: "I came. I saw. To be continued.",
};

export const revalidate = 3600;

export default async function MeRoute() {
  return <StoryPage {...await getCrew()} />;
}
