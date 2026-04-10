import { prisma } from "@/lib/prisma";

export default async function AdminDashboardPage() {
  const [questionCount, categoryCount, userCount, sessionCount] =
    await Promise.all([
      prisma.question.count(),
      prisma.category.count(),
      prisma.profile.count(),
      prisma.quizSession.count(),
    ]);

  const stats = [
    { label: "Questions", value: questionCount },
    { label: "Categories", value: categoryCount },
    { label: "Users", value: userCount },
    { label: "Quizzes Played", value: sessionCount },
  ];

  return (
    <div className="px-6 pt-6">
      <h2 className="mb-4 text-xl font-bold">Dashboard</h2>
      <div className="grid grid-cols-2 gap-3">
        {stats.map((stat) => (
          <div
            key={stat.label}
            className="rounded-xl bg-white p-4 shadow-sm border border-gray-100"
          >
            <p className="text-2xl font-bold text-primary">{stat.value}</p>
            <p className="text-sm text-gray-500">{stat.label}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
