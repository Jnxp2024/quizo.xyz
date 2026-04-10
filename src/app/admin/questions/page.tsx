import { createAdminClient } from "@/lib/supabase/admin";
import Link from "next/link";
import DeleteQuestionButton from "@/components/admin/delete-question-button";

export default async function AdminQuestionsPage() {
  const supabase = createAdminClient();

  const { data: questions } = await supabase
    .from("questions")
    .select("*, categories(name)")
    .order("created_at", { ascending: false });

  return (
    <div className="px-6 pt-6">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-xl font-bold">Questions</h2>
        <Link
          href="/admin/questions/new"
          className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-white"
        >
          + Add Question
        </Link>
      </div>

      {questions && questions.length > 0 ? (
        <div className="space-y-2">
          {questions.map((q) => (
            <div
              key={q.id}
              className="rounded-xl bg-white p-4 shadow-sm border border-gray-100"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-sm truncate">
                    {q.question_text}
                  </p>
                  <div className="mt-1 flex gap-2">
                    <span className="rounded bg-gray-100 px-2 py-0.5 text-xs text-gray-600">
                      {q.type}
                    </span>
                    <span
                      className={`rounded px-2 py-0.5 text-xs ${
                        q.difficulty === "easy"
                          ? "bg-green-100 text-green-600"
                          : q.difficulty === "hard"
                          ? "bg-red-100 text-red-600"
                          : "bg-yellow-100 text-yellow-600"
                      }`}
                    >
                      {q.difficulty}
                    </span>
                    <span className="rounded bg-purple-100 px-2 py-0.5 text-xs text-purple-600">
                      {(q.categories as { name: string } | null)?.name ?? "—"}
                    </span>
                  </div>
                </div>
                <div className="flex gap-1">
                  <Link
                    href={`/admin/questions/${q.id}/edit`}
                    className="rounded-lg bg-gray-100 px-3 py-1.5 text-xs font-medium text-gray-600"
                  >
                    Edit
                  </Link>
                  <DeleteQuestionButton questionId={q.id} />
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <p className="py-12 text-center text-gray-500">
          No questions yet. Add your first question!
        </p>
      )}
    </div>
  );
}
