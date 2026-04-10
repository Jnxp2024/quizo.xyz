"use client";

import { useEffect, useState, useCallback } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { useTimer } from "@/hooks/use-timer";
import TimerBar from "@/components/quiz/timer-bar";
import QuestionCard from "@/components/quiz/question-card";

interface Question {
  id: string;
  type: "mcq" | "true_false" | "fill_blank";
  question_text: string;
  options: string[] | null;
  difficulty: string;
  time_limit_seconds: number;
}

interface AnswerResult {
  isCorrect: boolean;
  correctAnswer: string;
  pointsAwarded: number;
  explanation: string | null;
}

type QuizState = "loading" | "playing" | "answered" | "finished";

export default function QuizPlayClient() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const sessionId = searchParams.get("session");

  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [state, setState] = useState<QuizState>("loading");
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [answerResult, setAnswerResult] = useState<AnswerResult | null>(null);
  const [totalPoints, setTotalPoints] = useState(0);
  const [streak, setStreak] = useState(0);

  const currentQuestion = questions[currentIndex];
  const timeLimitMs = (currentQuestion?.time_limit_seconds ?? 15) * 1000;

  const handleTimeout = useCallback(() => {
    if (state !== "playing") return;
    submitAnswer(null);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state, currentIndex]);

  const timer = useTimer(timeLimitMs, handleTimeout);

  useEffect(() => {
    if (!sessionId) {
      router.push("/quiz");
      return;
    }

    fetch(`/api/quiz/start?session=${sessionId}`)
      .then((res) => res.json())
      .then((data) => {
        if (data.questions) {
          setQuestions(data.questions);
          setState("playing");
        } else {
          router.push("/quiz");
        }
      })
      .catch(() => router.push("/quiz"));
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sessionId]);

  useEffect(() => {
    if (state === "playing" && currentQuestion) {
      timer.start();
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state, currentIndex]);

  async function submitAnswer(answer: string | null) {
    if (state !== "playing") return;
    const elapsedMs = timer.stop();
    setSelectedAnswer(answer);
    setState("answered");

    try {
      const res = await fetch("/api/quiz/answer", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sessionId,
          questionId: currentQuestion.id,
          userAnswer: answer,
          timeTakenMs: elapsedMs,
        }),
      });

      const result: AnswerResult = await res.json();
      setAnswerResult(result);
      setTotalPoints((prev) => prev + result.pointsAwarded);

      if (result.isCorrect) {
        setStreak((prev) => prev + 1);
      } else {
        setStreak(0);
      }
    } catch {
      setAnswerResult({
        isCorrect: false,
        correctAnswer: "",
        pointsAwarded: 0,
        explanation: null,
      });
    }
  }

  function handleNext() {
    if (currentIndex + 1 >= questions.length) {
      setState("finished");
      router.push(`/results/${sessionId}`);
      return;
    }

    setCurrentIndex((prev) => prev + 1);
    setSelectedAnswer(null);
    setAnswerResult(null);
    setState("playing");
  }

  if (state === "loading" || !currentQuestion) {
    return (
      <div className="flex flex-1 items-center justify-center">
        <div className="text-center">
          <div className="mx-auto mb-4 h-10 w-10 animate-spin rounded-full border-4 border-primary border-t-transparent" />
          <p className="text-gray-500">Loading quiz...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-1 flex-col px-6 pt-6 no-overscroll">
      {/* Header */}
      <div className="mb-4 flex items-center justify-between">
        <span className="text-sm font-medium text-gray-500">
          {currentIndex + 1} / {questions.length}
        </span>
        <span className="rounded-full bg-primary/10 px-3 py-1 text-sm font-bold text-primary">
          {totalPoints} pts
        </span>
      </div>

      {/* Timer */}
      <div className="mb-6">
        <TimerBar
          progress={timer.progress}
          timeLeftSeconds={timer.timeLeftSeconds}
        />
      </div>

      {/* Streak indicator */}
      {streak >= 3 && (
        <div className="mb-4 text-center">
          <span className="rounded-full bg-yellow-100 px-3 py-1 text-sm font-bold text-yellow-700">
            {streak} streak! {streak >= 10 ? "2x" : streak >= 5 ? "1.5x" : "1.2x"} bonus
          </span>
        </div>
      )}

      {/* Difficulty badge */}
      <div className="mb-4 text-center">
        <span
          className={`rounded-full px-3 py-1 text-xs font-medium ${
            currentQuestion.difficulty === "easy"
              ? "bg-green-100 text-green-700"
              : currentQuestion.difficulty === "hard"
              ? "bg-red-100 text-red-700"
              : "bg-yellow-100 text-yellow-700"
          }`}
        >
          {currentQuestion.difficulty}
        </span>
      </div>

      {/* Question */}
      <div className="flex-1">
        <QuestionCard
          question={currentQuestion}
          onAnswer={(answer) => submitAnswer(answer)}
          disabled={state === "answered"}
          selectedAnswer={selectedAnswer}
          correctAnswer={answerResult?.correctAnswer ?? null}
          isCorrect={answerResult?.isCorrect ?? null}
        />
      </div>

      {/* Result & Next */}
      {state === "answered" && answerResult && (
        <div className="mt-6 mb-4">
          <div
            className={`mb-4 rounded-xl p-4 text-center ${
              answerResult.isCorrect
                ? "bg-green-50 text-green-700"
                : "bg-red-50 text-red-700"
            }`}
          >
            <p className="text-lg font-bold">
              {answerResult.isCorrect ? "Correct!" : selectedAnswer === null ? "Time's up!" : "Wrong!"}
            </p>
            <p className="text-sm font-medium">
              {answerResult.pointsAwarded > 0 ? "+" : ""}
              {answerResult.pointsAwarded} points
            </p>
            {answerResult.explanation && (
              <p className="mt-2 text-sm">{answerResult.explanation}</p>
            )}
          </div>

          <button
            onClick={handleNext}
            className="w-full rounded-xl bg-primary py-3.5 text-lg font-semibold text-white shadow-lg transition-transform active:scale-95"
          >
            {currentIndex + 1 >= questions.length ? "See Results" : "Next Question"}
          </button>
        </div>
      )}
    </div>
  );
}
