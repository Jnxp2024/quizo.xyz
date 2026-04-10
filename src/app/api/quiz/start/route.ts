import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { QUIZ_CONFIG } from "@/lib/constants";

export async function POST(request: Request) {
  const session = await auth();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { categoryId } = await request.json();

  const questions = await prisma.question.findMany({
    where: { categoryId, isActive: true },
    select: {
      id: true,
      type: true,
      questionText: true,
      options: true,
      difficulty: true,
      timeLimitSeconds: true,
    },
    take: QUIZ_CONFIG.QUESTIONS_PER_QUIZ,
  });

  if (questions.length === 0) {
    return NextResponse.json(
      { error: "No questions available for this category" },
      { status: 400 }
    );
  }

  // Shuffle questions
  const shuffled = questions.sort(() => Math.random() - 0.5);

  // Map field names for client compatibility
  const clientQuestions = shuffled.map((q) => ({
    id: q.id,
    type: q.type,
    question_text: q.questionText,
    options: q.options,
    difficulty: q.difficulty,
    time_limit_seconds: q.timeLimitSeconds,
  }));

  const quizSession = await prisma.quizSession.create({
    data: {
      userId: session.user.id,
      categoryId,
      totalQuestions: shuffled.length,
    },
  });

  return NextResponse.json({
    sessionId: quizSession.id,
    questions: clientQuestions,
  });
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const sessionId = searchParams.get("session");

  if (!sessionId) {
    return NextResponse.json({ error: "Missing session" }, { status: 400 });
  }

  const session = await auth();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const quizSession = await prisma.quizSession.findUnique({
    where: { id: sessionId, userId: session.user.id },
  });

  if (!quizSession) {
    return NextResponse.json({ error: "Session not found" }, { status: 404 });
  }

  const questions = await prisma.question.findMany({
    where: { categoryId: quizSession.categoryId, isActive: true },
    select: {
      id: true,
      type: true,
      questionText: true,
      options: true,
      difficulty: true,
      timeLimitSeconds: true,
    },
    take: quizSession.totalQuestions,
  });

  const clientQuestions = questions.map((q) => ({
    id: q.id,
    type: q.type,
    question_text: q.questionText,
    options: q.options,
    difficulty: q.difficulty,
    time_limit_seconds: q.timeLimitSeconds,
  }));

  return NextResponse.json({ questions: clientQuestions, session: quizSession });
}
