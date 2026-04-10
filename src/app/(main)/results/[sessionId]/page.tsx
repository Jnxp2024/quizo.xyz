import { createClient } from "@/lib/supabase/server";
import { notFound } from "next/navigation";
import Link from "next/link";

export default async function ResultsPage({
  params,
}: {
  params: Promise<{ sessionId: string }>;
}) {
  const { sessionId } = await params;
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: session } = await supabase
    .from("quiz_sessions")
    .select("*, categories(name, icon)")
    .eq("id", sessionId)
    .eq("user_id", user?.id)
    .single();

  if (!session) notFound();

  // Mark session as finished
  if (!session.finished_at) {
    await supabase
      .from("quiz_sessions")
      .update({ finished_at: new Date().toISOString() })
      .eq("id", sessionId);
  }

  const accuracy =
    session.total_questions > 0
      ? Math.round((session.correct_answers / session.total_questions) * 100)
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
          {(session.categories as { name: string; icon: string } | null)?.name ?? "Quiz"} Results
        </p>

        {/* Score Card */}
        <div className="mb-6 rounded-2xl bg-primary p-6 text-white">
          <p className="text-4xl font-bold">{session.points_earned}</p>
          <p className="text-sm text-white/70">Points Earned</p>
        </div>

        {/* Stats Grid */}
        <div className="mb-8 grid grid-cols-3 gap-3">
          <div className="rounded-xl bg-green-50 p-3">
            <p className="text-xl font-bold text-green-600">
              {session.correct_answers}
            </p>
            <p className="text-xs text-green-500">Correct</p>
          </div>
          <div className="rounded-xl bg-red-50 p-3">
            <p className="text-xl font-bold text-red-600">
              {session.wrong_answers}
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
