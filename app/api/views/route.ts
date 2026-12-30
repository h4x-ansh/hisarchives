import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

export const dynamic = "force-dynamic";

const COUNTER = "live";

// Needs supabase/migrations/007_site_counters.sql. Until that has been run, views is null and the page hides the number.
function client() {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  return url && key ? createClient(url, key, { auth: { autoRefreshToken: false, persistSession: false } }) : null;
}

export async function GET() {
  const { data } = (await client()?.from("site_counters").select("total").eq("name", COUNTER).maybeSingle()) ?? {};
  return NextResponse.json({ views: data ? Number(data.total) : null });
}

export async function POST() {
  const { data } = (await client()?.rpc("bump_counter", { counter_name: COUNTER })) ?? {};
  return NextResponse.json({ views: typeof data === "number" ? data : null });
}
