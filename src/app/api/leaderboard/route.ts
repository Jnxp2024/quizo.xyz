import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET() {
  const supabase = await createClient();

  const { data: leaderboard } = await supabase
    .from("profiles")
    .select("id, username, display_name, total_points")
    .order("total_points", { ascending: false })
    .limit(100);

  return NextResponse.json({ leaderboard });
}
