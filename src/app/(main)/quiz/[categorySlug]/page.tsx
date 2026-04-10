import { createClient } from "@/lib/supabase/server";
import { notFound } from "next/navigation";
import StartQuizButton from "@/components/quiz/start-quiz-button";

export default async function CategoryPage({
  params,
}: {
  params: Promise<{ categorySlug: string }>;
}) {
  const { categorySlug } = await params;
  const supabase = await createClient();

  const { data: category } = await supabase
    .from("categories")
    .select("*")
    .eq("slug", categorySlug)
    .eq("is_active", true)
    .single();

  if (!category) notFound();

  const { count } = await supabase
    .from("questions")
    .select("*", { count: "exact", head: true })
    .eq("category_id", category.id)
    .eq("is_active", true);

  return (
    <div className="flex flex-1 flex-col items-center justify-center px-6">
      <div className="w-full max-w-sm text-center">
        <span className="text-6xl mb-4 block">{category.icon ?? "?"}</span>
        <h1 className="text-2xl font-bold mb-2">{category.name}</h1>
        <p className="text-gray-500 mb-8">
          {count ?? 0} questions available
        </p>

        <div className="mb-8 grid grid-cols-3 gap-4 text-sm">
          <div className="rounded-xl bg-green-50 p-3">
            <p className="font-bold text-green-600">Easy</p>
            <p className="text-green-500">+5 pts</p>
          </div>
          <div className="rounded-xl bg-yellow-50 p-3">
            <p className="font-bold text-yellow-600">Medium</p>
            <p className="text-yellow-500">+10 pts</p>
          </div>
          <div className="rounded-xl bg-red-50 p-3">
            <p className="font-bold text-red-600">Hard</p>
            <p className="text-red-500">+20 pts</p>
          </div>
        </div>

        <StartQuizButton categoryId={category.id} categorySlug={categorySlug} />
      </div>
    </div>
  );
}
