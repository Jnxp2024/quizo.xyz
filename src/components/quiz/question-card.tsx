"use client";

import { useState } from "react";

type QuestionType = "mcq" | "true_false" | "fill_blank";

interface QuestionCardProps {
  question: {
    id: string;
    type: QuestionType;
    question_text: string;
    options: string[] | null;
    difficulty: string;
    time_limit_seconds: number;
  };
  onAnswer: (answer: string) => void;
  disabled: boolean;
  selectedAnswer: string | null;
  correctAnswer: string | null;
  isCorrect: boolean | null;
}

export default function QuestionCard({
  question,
  onAnswer,
  disabled,
  selectedAnswer,
  correctAnswer,
  isCorrect,
}: QuestionCardProps) {
  const [fillInput, setFillInput] = useState("");

  function getOptionStyle(option: string) {
    if (!disabled || !correctAnswer) {
      if (selectedAnswer === option) {
        return "border-primary bg-primary/10 text-primary";
      }
      return "border-gray-200 bg-white";
    }

    // After answer revealed
    if (option === correctAnswer) {
      return "border-green-500 bg-green-50 text-green-700";
    }
    if (option === selectedAnswer && !isCorrect) {
      return "border-red-500 bg-red-50 text-red-700";
    }
    return "border-gray-200 bg-gray-50 text-gray-400";
  }

  if (question.type === "fill_blank") {
    return (
      <div>
        <p className="mb-6 text-lg font-medium text-center">{question.question_text}</p>
        <div className="space-y-3">
          <input
            type="text"
            value={disabled ? (selectedAnswer ?? "") : fillInput}
            onChange={(e) => setFillInput(e.target.value)}
            disabled={disabled}
            placeholder="Type your answer..."
            className={`w-full rounded-xl border-2 px-4 py-3 text-center text-lg focus:border-primary focus:outline-none ${
              disabled && correctAnswer
                ? isCorrect
                  ? "border-green-500 bg-green-50"
                  : "border-red-500 bg-red-50"
                : "border-gray-200"
            }`}
          />
          {disabled && correctAnswer && !isCorrect && (
            <p className="text-center text-sm text-green-600">
              Correct answer: {correctAnswer}
            </p>
          )}
          {!disabled && (
            <button
              onClick={() => {
                if (fillInput.trim()) onAnswer(fillInput.trim());
              }}
              disabled={!fillInput.trim()}
              className="w-full rounded-xl bg-primary py-3 text-white font-semibold disabled:opacity-50 transition-transform active:scale-95"
            >
              Submit
            </button>
          )}
        </div>
      </div>
    );
  }

  const options = question.options ?? (question.type === "true_false" ? ["True", "False"] : []);

  return (
    <div>
      <p className="mb-6 text-lg font-medium text-center">{question.question_text}</p>
      <div className={`grid gap-3 ${question.type === "true_false" ? "grid-cols-2" : "grid-cols-1"}`}>
        {options.map((option, i) => (
          <button
            key={i}
            onClick={() => !disabled && onAnswer(option)}
            disabled={disabled}
            className={`rounded-xl border-2 px-4 py-3.5 text-left font-medium transition-all active:scale-95 ${getOptionStyle(option)}`}
          >
            {question.type === "mcq" && (
              <span className="mr-2 text-gray-400">{String.fromCharCode(65 + i)}.</span>
            )}
            {option}
          </button>
        ))}
      </div>
    </div>
  );
}
