import { createClient } from "@/lib/supabase/server";
import { getLevel } from "@/lib/scoring";

export default async function LeaderboardPage() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  // All-time leaderboard
  const { data: topUsers } = await supabase
    .from("profiles")
    .select("id, username, display_name, total_points")
    .order("total_points", { ascending: false })
    .limit(50);

  const currentUserRank = topUsers?.findIndex((u) => u.id === user?.id);

  return (
    <div className="px-6 pt-8">
      <h1 className="mb-6 text-2xl font-bold">Leaderboard</h1>

      {/* Top 3 Podium */}
      {topUsers && topUsers.length >= 3 && (
        <div className="mb-6 flex items-end justify-center gap-3">
          {/* 2nd Place */}
          <div className="flex flex-col items-center">
            <div className="mb-1 flex h-12 w-12 items-center justify-center rounded-full bg-gray-200 text-lg font-bold text-gray-600">
              {topUsers[1].username?.[0]?.toUpperCase() ?? "?"}
            </div>
            <p className="text-xs font-medium truncate max-w-[70px]">
              {topUsers[1].display_name ?? topUsers[1].username}
            </p>
            <div className="mt-1 flex h-16 w-20 items-center justify-center rounded-t-xl bg-gray-200">
              <span className="text-lg font-bold text-gray-600">2</span>
            </div>
          </div>

          {/* 1st Place */}
          <div className="flex flex-col items-center">
            <div className="mb-1 flex h-14 w-14 items-center justify-center rounded-full bg-yellow-200 text-xl font-bold text-yellow-700">
              {topUsers[0].username?.[0]?.toUpperCase() ?? "?"}
            </div>
            <p className="text-xs font-semibold truncate max-w-[70px]">
              {topUsers[0].display_name ?? topUsers[0].username}
            </p>
            <div className="mt-1 flex h-24 w-20 items-center justify-center rounded-t-xl bg-yellow-200">
              <span className="text-xl font-bold text-yellow-700">1</span>
            </div>
          </div>

          {/* 3rd Place */}
          <div className="flex flex-col items-center">
            <div className="mb-1 flex h-12 w-12 items-center justify-center rounded-full bg-orange-100 text-lg font-bold text-orange-600">
              {topUsers[2].username?.[0]?.toUpperCase() ?? "?"}
            </div>
            <p className="text-xs font-medium truncate max-w-[70px]">
              {topUsers[2].display_name ?? topUsers[2].username}
            </p>
            <div className="mt-1 flex h-12 w-20 items-center justify-center rounded-t-xl bg-orange-100">
              <span className="text-lg font-bold text-orange-600">3</span>
            </div>
          </div>
        </div>
      )}

      {/* Full List */}
      <div className="space-y-2">
        {topUsers?.map((userItem, index) => {
          const level = getLevel(userItem.total_points);
          const isCurrentUser = userItem.id === user?.id;

          return (
            <div
              key={userItem.id}
              className={`flex items-center gap-3 rounded-xl p-3 ${
                isCurrentUser
                  ? "bg-primary/10 border border-primary/20"
                  : "bg-white border border-gray-100"
              }`}
            >
              <span className="w-8 text-center text-sm font-bold text-gray-400">
                {index + 1}
              </span>
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 text-sm font-bold text-primary">
                {userItem.username?.[0]?.toUpperCase() ?? "?"}
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-medium truncate">
                  {userItem.display_name ?? userItem.username}
                  {isCurrentUser && (
                    <span className="ml-1 text-xs text-primary">(you)</span>
                  )}
                </p>
                <p className="text-xs text-gray-500">{level.title}</p>
              </div>
              <span className="font-bold text-primary">
                {userItem.total_points}
              </span>
            </div>
          );
        })}
      </div>

      {(!topUsers || topUsers.length === 0) && (
        <p className="py-12 text-center text-gray-500">
          No players yet. Be the first!
        </p>
      )}

      {currentUserRank !== undefined && currentUserRank === -1 && (
        <div className="mt-4 rounded-xl bg-gray-50 p-4 text-center text-sm text-gray-500">
          Play quizzes to appear on the leaderboard!
        </div>
      )}
    </div>
  );
}
