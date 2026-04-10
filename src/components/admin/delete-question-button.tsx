"use client";

import { useRouter } from "next/navigation";

export default function DeleteQuestionButton({
  questionId,
}: {
  questionId: string;
}) {
  const router = useRouter();

  async function handleDelete() {
    if (!confirm("Delete this question?")) return;

    await fetch(`/api/admin/questions?id=${questionId}`, {
      method: "DELETE",
    });

    router.refresh();
  }

  return (
    <button
      onClick={handleDelete}
      className="rounded-lg bg-red-50 px-3 py-1.5 text-xs font-medium text-red-500"
    >
      Delete
    </button>
  );
}
