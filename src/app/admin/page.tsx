import { createAdminClient } from "@/lib/supabase/admin";

export default async function AdminDashboardPage() {
  const supabase = createAdminClient();

  const [
    { count: questionCount },
    { count: categoryCount },
    { count: userCount },
    { count: sessionCount },
  ] = await Promise.all([
    supabase.from("questions").select("*", { count: "exact", head: true }),
    supabase.from("categories").select("*", { count: "exact", head: true }),
    supabase.from("profiles").select("*", { count: "exact", head: true }),
    supabase.from("quiz_sessions").select("*", { count: "exact", head: true }),
  ]);

  const stats = [
    { label: "Questions", value: questionCount ?? 0 },
    { label: "Categories", value: categoryCount ?? 0 },
    { label: "Users", value: userCount ?? 0 },
    { label: "Quizzes Played", value: sessionCount ?? 0 },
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
