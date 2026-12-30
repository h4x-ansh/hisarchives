import { getSupabaseAdminClient } from "@/lib/supabase/admin";

// Study days follow the owner's local calendar, not the server's (UTC on Vercel).
const TIME_ZONE = "Asia/Kolkata";
const DAY_MS = 24 * 60 * 60 * 1000;

/** 'YYYY-MM-DD' in the owner's time zone, n days before today. */
export function dayKey(daysAgo = 0, now = new Date()) {
  const today = new Intl.DateTimeFormat("en-CA", {
    timeZone: TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
  return new Date(Date.parse(`${today}T00:00:00Z`) - daysAgo * DAY_MS).toISOString().slice(0, 10);
}

/** Logged minutes keyed by day. Days with no study time are left out. */
export async function loadStudyMinutes() {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const db = getSupabaseAdminClient() as any;
  const { data, error } = await db
    .from("now_daily_minutes")
    .select("date, minutes")
    .gt("minutes", 0)
    .order("date", { ascending: false });

  if (error) throw new Error(`Failed to load study minutes: ${error.message}`);
  return new Map(((data ?? []) as { date: string; minutes: number }[]).map((row) => [row.date, row.minutes]));
}

export function computeStreak(minutesByDay: Map<string, number>, now = new Date()) {
  // If today has no entry yet, allow the streak to start from yesterday
  let day = minutesByDay.has(dayKey(0, now)) ? 0 : 1;
  let streak = 0;
  while (minutesByDay.has(dayKey(day, now))) {
    streak++;
    day++;
  }
  return streak;
}
