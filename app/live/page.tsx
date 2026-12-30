import type { Metadata } from "next";
import { LivePage } from "@/components/live-page";

export const metadata: Metadata = {
  title: "Live",
  description: "What I'm doing right now.",
};

export default function LiveRoute() {
  return <LivePage />;
}
