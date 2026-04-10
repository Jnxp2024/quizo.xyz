import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import Link from "next/link";

export default async function ResultsPage({
  params,
}: {
  params: Promise<{ sessionId: string }>;
}) {
  const { sessionId } = await params;
  const session = await auth();
  if (!session) return null;

  const quizSession = await prisma.quizSession.findUnique({
    where: { id: sessionId, userId: session.user.id },
    include: { category: { select: { name: true, icon: true } } },
  });

  if (!quizSession) notFound();

  // Mark session as finished
  if (!quizSession.finishedAt) {
    await prisma.quizSession.update({
      where: { id: sessionId },
      data: { finishedAt: new Date() },
    });
  }

  const accuracy =
    quizSession.totalQuestions > 0
      ? Math.round((quizSession.correctAnswers / quizSession.totalQuestions) * 100)
      : 0;

  return (
    <div className="flex flex-1 flex-col items-center justify-center px-6">
      <div className="w-full max-w-sm text-center">
        <div className="mb-6">
          <span className="text-6xl">
            {accuracy >= 80 ? "🏆" : accuracy >= 50 ? "👍" : "💪"}
          </span>
        </div>

        <h1 className="mb-2 text-2xl font-bold">Quiz Complete!</h1>
        <p className="mb-8 text-gray-500">
          {quizSession.category?.name ?? "Quiz"} Results
        </p>

        {/* Score Card */}
        <div className="mb-6 rounded-2xl bg-primary p-6 text-white">
          <p className="text-4xl font-bold">{quizSession.pointsEarned}</p>
          <p className="text-sm text-white/70">Points Earned</p>
        </div>

        {/* Stats Grid */}
        <div className="mb-8 grid grid-cols-3 gap-3">
          <div className="rounded-xl bg-green-50 p-3">
            <p className="text-xl font-bold text-green-600">
              {quizSession.correctAnswers}
            </p>
            <p className="text-xs text-green-500">Correct</p>
          </div>
          <div className="rounded-xl bg-red-50 p-3">
            <p className="text-xl font-bold text-red-600">
              {quizSession.wrongAnswers}
            </p>
            <p className="text-xs text-red-500">Wrong</p>
          </div>
          <div className="rounded-xl bg-yellow-50 p-3">
            <p className="text-xl font-bold text-yellow-600">
              {accuracy}%
            </p>
            <p className="text-xs text-yellow-500">Accuracy</p>
          </div>
        </div>

        <div className="space-y-3">
          <Link
            href="/quiz"
            className="block w-full rounded-xl bg-primary py-3.5 text-lg font-semibold text-white shadow-lg transition-transform active:scale-95"
          >
            Play Again
          </Link>
          <Link
            href="/leaderboard"
            className="block w-full rounded-xl border-2 border-gray-200 py-3.5 text-lg font-semibold text-gray-700 transition-transform active:scale-95"
          >
            View Leaderboard
          </Link>
        </div>
      </div>
    </div>
  );
}
