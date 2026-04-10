import { Suspense } from "react";
import QuizPlayClient from "@/components/quiz/quiz-play-client";

export default function QuizPlayPage() {
  return (
    <Suspense
      fallback={
        <div className="flex flex-1 items-center justify-center">
          <div className="text-center">
            <div className="mx-auto mb-4 h-10 w-10 animate-spin rounded-full border-4 border-primary border-t-transparent" />
            <p className="text-gray-500">Loading quiz...</p>
          </div>
        </div>
      }
    >
      <QuizPlayClient />
    </Suspense>
  );
}
