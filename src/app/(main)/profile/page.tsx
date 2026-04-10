import { createClient } from "@/lib/supabase/server";
import { getLevel } from "@/lib/scoring";
import { redirect } from "next/navigation";
import LogoutButton from "@/components/auth/logout-button";

export default async function ProfilePage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .single();

  const { count: quizzesPlayed } = await supabase
    .from("quiz_sessions")
    .select("*", { count: "exact", head: true })
    .eq("user_id", user.id)
    .not("finished_at", "is", null);

  const { data: recentSessions } = await supabase
    .from("quiz_sessions")
    .select("*, categories(name, icon)")
    .eq("user_id", user.id)
    .not("finished_at", "is", null)
    .order("finished_at", { ascending: false })
    .limit(5);

  const levelInfo = getLevel(profile?.total_points ?? 0);

  return (
    <div className="px-6 pt-8">
      {/* Profile Header */}
      <div className="mb-6 flex items-center gap-4">
        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-primary text-2xl font-bold text-white">
          {profile?.username?.[0]?.toUpperCase() ?? "?"}
        </div>
        <div>
          <h1 className="text-xl font-bold">
            {profile?.display_name ?? profile?.username}
          </h1>
          <p className="text-sm text-gray-500">@{profile?.username}</p>
        </div>
      </div>

      {/* Stats */}
      <div className="mb-6 grid grid-cols-3 gap-3">
        <div className="rounded-xl bg-white p-4 text-center shadow-sm border border-gray-100">
          <p className="text-xl font-bold text-primary">
            {profile?.total_points ?? 0}
          </p>
          <p className="text-xs text-gray-500">Points</p>
        </div>
        <div className="rounded-xl bg-white p-4 text-center shadow-sm border border-gray-100">
          <p className="text-xl font-bold text-primary">{quizzesPlayed ?? 0}</p>
          <p className="text-xs text-gray-500">Quizzes</p>
        </div>
        <div className="rounded-xl bg-white p-4 text-center shadow-sm border border-gray-100">
          <p className="text-xl font-bold text-primary">
            Lv.{levelInfo.level}
          </p>
          <p className="text-xs text-gray-500">{levelInfo.title}</p>
        </div>
      </div>

      {/* Recent Quizzes */}
      <h2 className="mb-3 text-lg font-semibold">Recent Quizzes</h2>
      {recentSessions && recentSessions.length > 0 ? (
        <div className="space-y-2 mb-8">
          {recentSessions.map((session) => (
            <div
              key={session.id}
              className="flex items-center justify-between rounded-xl bg-white p-3 shadow-sm border border-gray-100"
            >
              <div className="flex items-center gap-3">
                <span className="text-2xl">
                  {(session.categories as { icon: string } | null)?.icon ?? "?"}
                </span>
                <div>
                  <p className="font-medium text-sm">
                    {(session.categories as { name: string } | null)?.name ?? "Quiz"}
                  </p>
                  <p className="text-xs text-gray-500">
                    {session.correct_answers}/{session.total_questions} correct
                  </p>
                </div>
              </div>
              <span
                className={`font-bold text-sm ${
                  session.points_earned >= 0 ? "text-green-600" : "text-red-500"
                }`}
              >
                {session.points_earned > 0 ? "+" : ""}
                {session.points_earned}
              </span>
            </div>
          ))}
        </div>
      ) : (
        <p className="mb-8 text-center text-sm text-gray-500 py-6">
          No quizzes played yet
        </p>
      )}

      <LogoutButton />
    </div>
  );
}
