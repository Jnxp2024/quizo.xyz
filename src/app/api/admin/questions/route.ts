import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";

async function isAdmin() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return false;

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();

  return profile?.role === "admin";
}

export async function GET() {
  if (!(await isAdmin())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
  }

  const supabase = createAdminClient();
  const { data: questions } = await supabase
    .from("questions")
    .select("*, categories(name)")
    .order("created_at", { ascending: false });

  return NextResponse.json({ questions });
}

export async function POST(request: Request) {
  if (!(await isAdmin())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
  }

  const body = await request.json();
  const supabase = createAdminClient();

  const { data, error } = await supabase
    .from("questions")
    .insert({
      type: body.type,
      question_text: body.question_text,
      category_id: body.category_id,
      difficulty: body.difficulty,
      options: body.options,
      correct_answer: body.correct_answer,
      time_limit_seconds: body.time_limit_seconds,
      explanation: body.explanation,
    })
    .select()
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  return NextResponse.json({ question: data });
}

export async function DELETE(request: Request) {
  if (!(await isAdmin())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
  }

  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");

  if (!id) {
    return NextResponse.json({ error: "Missing question id" }, { status: 400 });
  }

  const supabase = createAdminClient();
  await supabase.from("questions").delete().eq("id", id);

  return NextResponse.json({ success: true });
}
