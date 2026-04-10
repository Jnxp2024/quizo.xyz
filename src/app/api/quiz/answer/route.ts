import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { calculatePoints, type Difficulty } from "@/lib/scoring";

export async function POST(request: Request) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { sessionId, questionId, userAnswer, timeTakenMs } =
    await request.json();

  // Validate session belongs to user
  const { data: session } = await supabase
    .from("quiz_sessions")
    .select("*")
    .eq("id", sessionId)
    .eq("user_id", user.id)
    .single();

  if (!session) {
    return NextResponse.json({ error: "Invalid session" }, { status: 400 });
  }

  // Check if question was already answered in this session
  const { data: existingAnswer } = await supabase
    .from("answers")
    .select("id")
    .eq("session_id", sessionId)
    .eq("question_id", questionId)
    .single();

  if (existingAnswer) {
    return NextResponse.json(
      { error: "Question already answered" },
      { status: 400 }
    );
  }

  // Get the question with correct answer (server-side only)
  const { data: question } = await supabase
    .from("questions")
    .select("*")
    .eq("id", questionId)
    .single();

  if (!question) {
    return NextResponse.json({ error: "Question not found" }, { status: 404 });
  }

  const isTimeout = userAnswer === null;
  const isCorrect =
    !isTimeout &&
    userAnswer.trim().toLowerCase() ===
      question.correct_answer.trim().toLowerCase();

  // Get current streak
  const { data: recentAnswers } = await supabase
    .from("answers")
    .select("is_correct")
    .eq("session_id", sessionId)
    .order("answered_at", { ascending: false });

  let currentStreak = 0;
  if (recentAnswers) {
    for (const a of recentAnswers) {
      if (a.is_correct) currentStreak++;
      else break;
    }
  }
  if (isCorrect) currentStreak++;

  const pointsAwarded = calculatePoints({
    difficulty: question.difficulty as Difficulty,
    isCorrect,
    isTimeout,
    timeTakenMs: timeTakenMs ?? question.time_limit_seconds * 1000,
    timeLimitMs: question.time_limit_seconds * 1000,
    currentStreak,
  });

  // Save answer
  await supabase.from("answers").insert({
    session_id: sessionId,
    question_id: questionId,
    user_id: user.id,
    user_answer: userAnswer,
    is_correct: isCorrect,
    time_taken_ms: timeTakenMs,
    points_awarded: pointsAwarded,
  });

  // Update session aggregates
  await supabase
    .from("quiz_sessions")
    .update({
      correct_answers: session.correct_answers + (isCorrect ? 1 : 0),
      wrong_answers:
        session.wrong_answers + (!isCorrect && !isTimeout ? 1 : 0),
      timed_out: session.timed_out + (isTimeout ? 1 : 0),
      points_earned: session.points_earned + pointsAwarded,
    })
    .eq("id", sessionId);

  // Update user's total points
  await supabase.rpc("increment_points", {
    user_id: user.id,
    points: pointsAwarded,
  });

  return NextResponse.json({
    isCorrect,
    correctAnswer: question.correct_answer,
    pointsAwarded,
    explanation: question.explanation,
  });
}
