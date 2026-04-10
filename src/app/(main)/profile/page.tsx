import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getLevel } from "@/lib/scoring";
import { redirect } from "next/navigation";
import LogoutButton from "@/components/auth/logout-button";

export default async function ProfilePage() {
  const session = await auth();
  if (!session) redirect("/login");

  const profile = await prisma.profile.findUnique({
    where: { id: session.user.id },
  });

  const quizzesPlayed = await prisma.quizSession.count({
    where: { userId: session.user.id, finishedAt: { not: null } },
  });

  const recentSessions = await prisma.quizSession.findMany({
    where: { userId: session.user.id, finishedAt: { not: null } },
    include: { category: { select: { name: true, icon: true } } },
    orderBy: { finishedAt: "desc" },
    take: 5,
  });

  const levelInfo = getLevel(profile?.totalPoints ?? 0);

  return (
    <div className="px-6 pt-8">
      {/* Profile Header */}
      <div className="mb-6 flex items-center gap-4">
        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-primary text-2xl font-bold text-white">
          {profile?.username?.[0]?.toUpperCase() ?? "?"}
        </div>
        <div>
          <h1 className="text-xl font-bold">
            {profile?.displayName ?? profile?.username}
          </h1>
          <p className="text-sm text-gray-500">@{profile?.username}</p>
        </div>
      </div>

      {/* Stats */}
      <div className="mb-6 grid grid-cols-3 gap-3">
        <div className="rounded-xl bg-white p-4 text-center shadow-sm border border-gray-100">
          <p className="text-xl font-bold text-primary">
            {profile?.totalPoints ?? 0}
          </p>
          <p className="text-xs text-gray-500">Points</p>
        </div>
        <div className="rounded-xl bg-white p-4 text-center shadow-sm border border-gray-100">
          <p className="text-xl font-bold text-primary">{quizzesPlayed}</p>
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
      {recentSessions.length > 0 ? (
        <div className="space-y-2 mb-8">
          {recentSessions.map((s) => (
            <div
              key={s.id}
              className="flex items-center justify-between rounded-xl bg-white p-3 shadow-sm border border-gray-100"
            >
              <div className="flex items-center gap-3">
                <span className="text-2xl">{s.category?.icon ?? "?"}</span>
                <div>
                  <p className="font-medium text-sm">
                    {s.category?.name ?? "Quiz"}
                  </p>
                  <p className="text-xs text-gray-500">
                    {s.correctAnswers}/{s.totalQuestions} correct
                  </p>
                </div>
              </div>
              <span
                className={`font-bold text-sm ${
                  s.pointsEarned >= 0 ? "text-green-600" : "text-red-500"
                }`}
              >
                {s.pointsEarned > 0 ? "+" : ""}
                {s.pointsEarned}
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
