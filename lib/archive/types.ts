export type ArchiveRecordRow = {
  id: string;
  slug: string;
  title: string;
  archive_date: string;
  category: string;
  cover_image_url: string | null;
  short_summary: string;
  full_description: string;
  // The optional button. Missing until supabase/migrations/008_archive_links.sql has been run.
  link_url?: string | null;
  link_label?: string | null;
  status: "Draft" | "Published";
  created_at: string;
  updated_at: string;
};

export type ArchiveCard = {
  id: string;
  rawId: string;
  title: string;
  description: string;
  status: string;
  year: string;
  archiveDate: string;
  accent: string;
  word: string;
  shelfLabel: string;
  coverImageUrl?: string;
  linkUrl?: string;
  linkLabel?: string;
};
