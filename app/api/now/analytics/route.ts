import { NextResponse } from "next/server";
import { computeStreak, dayKey, loadStudyMinutes } from "@/lib/now/study";
import { hasSupabaseAdminEnv } from "@/lib/supabase/admin";

export const dynamic = "force-dynamic";

const toHours = (minutes: number) => Math.round((minutes / 60) * 10) / 10;

export async function GET() {
  if (!hasSupabaseAdminEnv()) return new Response("No DB", { status: 503 });

  try {
    const minutesByDay = await loadStudyMinutes();
    const now = new Date();
    const lastSevenDays = [6, 5, 4, 3, 2, 1, 0].map((daysAgo) => {
      const key = dayKey(daysAgo, now);
      return {
        day: new Intl.DateTimeFormat("en-GB", { weekday: "short", timeZone: "UTC" }).format(new Date(`${key}T00:00:00Z`)),
        minutes: minutesByDay.get(key) ?? 0,
      };
    });

    return NextResponse.json({
      totalHours: toHours([...minutesByDay.values()].reduce((sum, m) => sum + m, 0)),
      streak: computeStreak(minutesByDay, now),
      todayHours: toHours(lastSevenDays[6].minutes),
      sevenDayAvg: toHours(lastSevenDays.reduce((sum, d) => sum + d.minutes, 0) / 7),
      weeklyData: lastSevenDays.map(({ day, minutes }) => ({ day, hours: toHours(minutes) })),
    });
  } catch (error) {
    console.error("[analytics]", error);
    return new Response("Internal Server Error", { status: 500 });
  }
}
