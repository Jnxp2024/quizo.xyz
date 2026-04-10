import { createClient } from "@/lib/supabase/server";
import { getLevel } from "@/lib/scoring";
import Link from "next/link";

export default async function DashboardPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user?.id)
    .single();

  const levelInfo = getLevel(profile?.total_points ?? 0);

  return (
    <div className="px-6 pt-8">
      <div className="mb-8">
        <p className="text-gray-500">Welcome back,</p>
        <h1 className="text-2xl font-bold">
          {profile?.display_name ?? profile?.username ?? "Player"}
        </h1>
      </div>

      {/* Stats Card */}
      <div className="mb-6 rounded-2xl bg-primary p-5 text-white shadow-lg">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-white/70">Total Points</p>
            <p className="text-3xl font-bold">{profile?.total_points ?? 0}</p>
          </div>
          <div className="text-right">
            <p className="text-sm text-white/70">Level {levelInfo.level}</p>
            <p className="text-lg font-semibold">{levelInfo.title}</p>
          </div>
        </div>
        {levelInfo.nextLevelAt && (
          <div className="mt-4">
            <div className="flex justify-between text-xs text-white/70 mb-1">
              <span>Progress</span>
              <span>{profile?.total_points ?? 0} / {levelInfo.nextLevelAt}</span>
            </div>
            <div className="h-2 rounded-full bg-white/20">
              <div
                className="h-2 rounded-full bg-white transition-all"
                style={{
                  width: `${Math.min(100, ((profile?.total_points ?? 0) / levelInfo.nextLevelAt) * 100)}%`,
                }}
              />
            </div>
          </div>
        )}
      </div>

      {/* Quick Actions */}
      <Link
        href="/quiz"
        className="mb-4 flex items-center justify-center gap-2 rounded-2xl bg-white p-4 shadow-sm border border-gray-100 transition-transform active:scale-95"
      >
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-8 h-8 text-primary">
          <path fillRule="evenodd" d="M4.5 5.653c0-1.426 1.529-2.33 2.779-1.643l11.54 6.348c1.295.712 1.295 2.573 0 3.285L7.28 19.991c-1.25.687-2.779-.217-2.779-1.643V5.653z" clipRule="evenodd" />
        </svg>
        <span className="text-lg font-semibold text-gray-900">Play Now</span>
      </Link>

      <div className="grid grid-cols-2 gap-3">
        <Link
          href="/leaderboard"
          className="rounded-2xl bg-white p-4 shadow-sm border border-gray-100 text-center transition-transform active:scale-95"
        >
          <p className="text-2xl font-bold text-primary">--</p>
          <p className="text-sm text-gray-500">Your Rank</p>
        </Link>
        <Link
          href="/profile"
          className="rounded-2xl bg-white p-4 shadow-sm border border-gray-100 text-center transition-transform active:scale-95"
        >
          <p className="text-2xl font-bold text-primary">0</p>
          <p className="text-sm text-gray-500">Quizzes Played</p>
        </Link>
      </div>
    </div>
  );
}
