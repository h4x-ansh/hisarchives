import type { Metadata } from "next";
import { JournalPage } from "@/components/journal-page";
import { listJournalEntries, listSeedJournalEntries, seedJournalEntriesIfEmpty } from "@/lib/journal/repository";
import { hasSupabaseAdminEnv } from "@/lib/supabase/admin";

export const metadata: Metadata = {
  title: "Journal",
  description: "My notebook.",
};

export const dynamic = "force-dynamic";

export default async function JournalRoute() {
  if (!hasSupabaseAdminEnv()) {
    return <JournalPage initialEntries={listSeedJournalEntries()} />;
  }

  await seedJournalEntriesIfEmpty();
  const entries = await listJournalEntries();

  return <JournalPage initialEntries={entries} />;
}
