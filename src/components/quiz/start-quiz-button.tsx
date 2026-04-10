"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function StartQuizButton({
  categoryId,
  categorySlug,
}: {
  categoryId: string;
  categorySlug: string;
}) {
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  async function handleStart() {
    setLoading(true);
    try {
      const res = await fetch("/api/quiz/start", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ categoryId }),
      });

      if (!res.ok) {
        const data = await res.json();
        alert(data.error || "Failed to start quiz");
        setLoading(false);
        return;
      }

      const { sessionId } = await res.json();
      router.push(`/quiz/play?session=${sessionId}&category=${categorySlug}`);
    } catch {
      alert("Something went wrong");
      setLoading(false);
    }
  }

  return (
    <button
      onClick={handleStart}
      disabled={loading}
      className="w-full rounded-xl bg-primary py-4 text-lg font-bold text-white shadow-lg transition-transform active:scale-95 disabled:opacity-50"
    >
      {loading ? "Starting..." : "Start Quiz"}
    </button>
  );
}
