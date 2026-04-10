import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import Link from "next/link";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();

  if (profile?.role !== "admin") redirect("/dashboard");

  return (
    <div className="flex flex-1 flex-col">
      {/* Admin Header */}
      <header className="border-b border-gray-200 bg-white px-6 py-3">
        <div className="flex items-center justify-between">
          <h1 className="text-lg font-bold text-primary">Quizo Admin</h1>
          <Link
            href="/dashboard"
            className="text-sm text-gray-500 hover:text-gray-700"
          >
            Back to App
          </Link>
        </div>
        <nav className="mt-2 flex gap-4 text-sm">
          <Link
            href="/admin"
            className="font-medium text-gray-600 hover:text-primary"
          >
            Dashboard
          </Link>
          <Link
            href="/admin/questions"
            className="font-medium text-gray-600 hover:text-primary"
          >
            Questions
          </Link>
          <Link
            href="/admin/categories"
            className="font-medium text-gray-600 hover:text-primary"
          >
            Categories
          </Link>
        </nav>
      </header>
      <main className="flex-1">{children}</main>
    </div>
  );
}
