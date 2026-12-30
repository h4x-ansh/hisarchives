import { NextResponse } from "next/server";
import { computeStreak, loadStudyMinutes } from "@/lib/now/study";
import { hasSupabaseAdminEnv } from "@/lib/supabase/admin";

export const dynamic = "force-dynamic";

export async function GET() {
  if (!hasSupabaseAdminEnv()) return NextResponse.json({ streak: 0 });

  try {
    return NextResponse.json({ streak: computeStreak(await loadStudyMinutes()) });
  } catch (error) {
    console.error("[streak]", error);
    return NextResponse.json({ streak: 0 });
  }
}
