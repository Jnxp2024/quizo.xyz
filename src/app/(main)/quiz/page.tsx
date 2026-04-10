import { createClient } from "@/lib/supabase/server";
import Link from "next/link";

export default async function QuizCategoriesPage() {
  const supabase = await createClient();
  const { data: categories } = await supabase
    .from("categories")
    .select("*")
    .eq("is_active", true)
    .order("name");

  return (
    <div className="px-6 pt-8">
      <h1 className="mb-6 text-2xl font-bold">Choose a Category</h1>

      {!categories || categories.length === 0 ? (
        <p className="text-center text-gray-500 py-12">
          No categories available yet. Check back soon!
        </p>
      ) : (
        <div className="grid grid-cols-2 gap-3">
          {categories.map((category) => (
            <Link
              key={category.id}
              href={`/quiz/${category.slug}`}
              className="flex flex-col items-center gap-2 rounded-2xl bg-white p-5 shadow-sm border border-gray-100 transition-transform active:scale-95"
              style={{ borderLeftColor: category.color ?? "#7c3aed", borderLeftWidth: "4px" }}
            >
              <span className="text-3xl">{category.icon ?? "?"}</span>
              <span className="text-sm font-semibold text-gray-800 text-center">
                {category.name}
              </span>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
