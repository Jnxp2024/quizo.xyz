import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { calculatePoints, type Difficulty } from "@/lib/scoring";

export async function POST(request: Request) {
  const session = await auth();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { sessionId, questionId, userAnswer, timeTakenMs } =
    await request.json();

  // Validate session belongs to user
  const quizSession = await prisma.quizSession.findUnique({
    where: { id: sessionId, userId: session.user.id },
  });

  if (!quizSession) {
    return NextResponse.json({ error: "Invalid session" }, { status: 400 });
  }

  // Check if question was already answered in this session
  const existingAnswer = await prisma.answer.findFirst({
    where: { sessionId, questionId },
  });

  if (existingAnswer) {
    return NextResponse.json(
      { error: "Question already answered" },
      { status: 400 }
    );
  }

  // Get the question with correct answer
  const question = await prisma.question.findUnique({
    where: { id: questionId },
  });

  if (!question) {
    return NextResponse.json({ error: "Question not found" }, { status: 404 });
  }

  const isTimeout = userAnswer === null;
  const isCorrect =
    !isTimeout &&
    userAnswer.trim().toLowerCase() ===
      question.correctAnswer.trim().toLowerCase();

  // Get current streak
  const recentAnswers = await prisma.answer.findMany({
    where: { sessionId },
    orderBy: { answeredAt: "desc" },
    select: { isCorrect: true },
  });

  let currentStreak = 0;
  for (const a of recentAnswers) {
    if (a.isCorrect) currentStreak++;
    else break;
  }
  if (isCorrect) currentStreak++;

  const pointsAwarded = calculatePoints({
    difficulty: question.difficulty as Difficulty,
    isCorrect,
    isTimeout,
    timeTakenMs: timeTakenMs ?? question.timeLimitSeconds * 1000,
    timeLimitMs: question.timeLimitSeconds * 1000,
    currentStreak,
  });

  // Save answer
  await prisma.answer.create({
    data: {
      sessionId,
      questionId,
      userId: session.user.id,
      userAnswer,
      isCorrect,
      timeTakenMs,
      pointsAwarded,
    },
  });

  // Update session aggregates
  await prisma.quizSession.update({
    where: { id: sessionId },
    data: {
      correctAnswers: { increment: isCorrect ? 1 : 0 },
      wrongAnswers: { increment: !isCorrect && !isTimeout ? 1 : 0 },
      timedOut: { increment: isTimeout ? 1 : 0 },
      pointsEarned: { increment: pointsAwarded },
    },
  });

  // Update user's total points (atomic increment)
  await prisma.profile.update({
    where: { id: session.user.id },
    data: {
      totalPoints: { increment: pointsAwarded },
    },
  });

  return NextResponse.json({
    isCorrect,
    correctAnswer: question.correctAnswer,
    pointsAwarded,
    explanation: question.explanation,
  });
}
