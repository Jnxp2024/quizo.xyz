import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { QUIZ_CONFIG } from "@/lib/constants";

export async function POST(request: Request) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { categoryId } = await request.json();

  // Get random questions for this category
  const { data: questions, error: questionsError } = await supabase
    .from("questions")
    .select("id, type, question_text, options, difficulty, time_limit_seconds")
    .eq("category_id", categoryId)
    .eq("is_active", true)
    .limit(QUIZ_CONFIG.QUESTIONS_PER_QUIZ);

  if (questionsError || !questions || questions.length === 0) {
    return NextResponse.json(
      { error: "No questions available for this category" },
      { status: 400 }
    );
  }

  // Shuffle questions
  const shuffled = questions.sort(() => Math.random() - 0.5);

  // Create quiz session
  const { data: session, error: sessionError } = await supabase
    .from("quiz_sessions")
    .insert({
      user_id: user.id,
      category_id: categoryId,
      total_questions: shuffled.length,
    })
    .select("id")
    .single();

  if (sessionError || !session) {
    return NextResponse.json(
      { error: "Failed to create quiz session" },
      { status: 500 }
    );
  }

  return NextResponse.json({
    sessionId: session.id,
    questions: shuffled,
  });
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const sessionId = searchParams.get("session");

  if (!sessionId) {
    return NextResponse.json({ error: "Missing session" }, { status: 400 });
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  // Get session with its answers to know which questions were already answered
  const { data: session } = await supabase
    .from("quiz_sessions")
    .select("*")
    .eq("id", sessionId)
    .eq("user_id", user.id)
    .single();

  if (!session) {
    return NextResponse.json({ error: "Session not found" }, { status: 404 });
  }

  // Get questions for this session's category
  const { data: questions } = await supabase
    .from("questions")
    .select("id, type, question_text, options, difficulty, time_limit_seconds")
    .eq("category_id", session.category_id)
    .eq("is_active", true)
    .limit(session.total_questions);

  return NextResponse.json({ questions, session });
}
