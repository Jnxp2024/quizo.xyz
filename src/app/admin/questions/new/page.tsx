"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";

interface Category {
  id: string;
  name: string;
}

export default function NewQuestionPage() {
  const router = useRouter();
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(false);

  const [type, setType] = useState<"mcq" | "true_false" | "fill_blank">("mcq");
  const [questionText, setQuestionText] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [difficulty, setDifficulty] = useState("medium");
  const [timeLimitSeconds, setTimeLimitSeconds] = useState(15);
  const [explanation, setExplanation] = useState("");

  // MCQ options
  const [options, setOptions] = useState(["", "", "", ""]);
  const [correctIndex, setCorrectIndex] = useState(0);

  // True/False
  const [tfAnswer, setTfAnswer] = useState("True");

  // Fill-in-blank
  const [fillAnswer, setFillAnswer] = useState("");

  useEffect(() => {
    fetch("/api/admin/categories")
      .then((res) => res.json())
      .then((data) => setCategories(data.categories ?? []));
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);

    let correctAnswer: string;
    let questionOptions: string[] | null;

    if (type === "mcq") {
      correctAnswer = options[correctIndex];
      questionOptions = options;
    } else if (type === "true_false") {
      correctAnswer = tfAnswer;
      questionOptions = ["True", "False"];
    } else {
      correctAnswer = fillAnswer;
      questionOptions = null;
    }

    const res = await fetch("/api/admin/questions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        type,
        question_text: questionText,
        category_id: categoryId,
        difficulty,
        options: questionOptions,
        correct_answer: correctAnswer,
        time_limit_seconds: timeLimitSeconds,
        explanation: explanation || null,
      }),
    });

    if (res.ok) {
      router.push("/admin/questions");
    } else {
      const data = await res.json();
      alert(data.error || "Failed to create question");
    }
    setLoading(false);
  }

  return (
    <div className="px-6 pt-6 pb-12">
      <h2 className="mb-4 text-xl font-bold">New Question</h2>

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Type Selector */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Question Type
          </label>
          <div className="grid grid-cols-3 gap-2">
            {(["mcq", "true_false", "fill_blank"] as const).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setType(t)}
                className={`rounded-lg border-2 px-3 py-2 text-sm font-medium transition-colors ${
                  type === t
                    ? "border-primary bg-primary/10 text-primary"
                    : "border-gray-200 text-gray-600"
                }`}
              >
                {t === "mcq" ? "MCQ" : t === "true_false" ? "True/False" : "Fill Blank"}
              </button>
            ))}
          </div>
        </div>

        {/* Question Text */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Question
          </label>
          <textarea
            value={questionText}
            onChange={(e) => setQuestionText(e.target.value)}
            required
            rows={3}
            className="w-full rounded-xl border border-gray-300 px-4 py-3 text-base focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
            placeholder="Enter your question..."
          />
        </div>

        {/* Category & Difficulty */}
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Category
            </label>
            <select
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              required
              className="w-full rounded-xl border border-gray-300 px-4 py-3 text-base focus:border-primary focus:outline-none"
            >
              <option value="">Select...</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Difficulty
            </label>
            <select
              value={difficulty}
              onChange={(e) => setDifficulty(e.target.value)}
              className="w-full rounded-xl border border-gray-300 px-4 py-3 text-base focus:border-primary focus:outline-none"
            >
              <option value="easy">Easy</option>
              <option value="medium">Medium</option>
              <option value="hard">Hard</option>
            </select>
          </div>
        </div>

        {/* Time Limit */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Time Limit: {timeLimitSeconds}s
          </label>
          <input
            type="range"
            min={5}
            max={30}
            value={timeLimitSeconds}
            onChange={(e) => setTimeLimitSeconds(Number(e.target.value))}
            className="w-full"
          />
        </div>

        {/* Type-specific fields */}
        {type === "mcq" && (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Options (select correct answer)
            </label>
            <div className="space-y-2">
              {options.map((opt, i) => (
                <div key={i} className="flex items-center gap-2">
                  <input
                    type="radio"
                    name="correctOption"
                    checked={correctIndex === i}
                    onChange={() => setCorrectIndex(i)}
                    className="h-4 w-4 text-primary"
                  />
                  <input
                    type="text"
                    value={opt}
                    onChange={(e) => {
                      const newOptions = [...options];
                      newOptions[i] = e.target.value;
                      setOptions(newOptions);
                    }}
                    required
                    className="flex-1 rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-primary focus:outline-none"
                    placeholder={`Option ${String.fromCharCode(65 + i)}`}
                  />
                </div>
              ))}
            </div>
          </div>
        )}

        {type === "true_false" && (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Correct Answer
            </label>
            <div className="grid grid-cols-2 gap-2">
              {["True", "False"].map((v) => (
                <button
                  key={v}
                  type="button"
                  onClick={() => setTfAnswer(v)}
                  className={`rounded-lg border-2 px-4 py-3 font-medium ${
                    tfAnswer === v
                      ? "border-primary bg-primary/10 text-primary"
                      : "border-gray-200 text-gray-600"
                  }`}
                >
                  {v}
                </button>
              ))}
            </div>
          </div>
        )}

        {type === "fill_blank" && (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Correct Answer
            </label>
            <input
              type="text"
              value={fillAnswer}
              onChange={(e) => setFillAnswer(e.target.value)}
              required
              className="w-full rounded-xl border border-gray-300 px-4 py-3 text-base focus:border-primary focus:outline-none"
              placeholder="The expected answer..."
            />
            <p className="mt-1 text-xs text-gray-400">Case-insensitive matching</p>
          </div>
        )}

        {/* Explanation */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Explanation (optional)
          </label>
          <textarea
            value={explanation}
            onChange={(e) => setExplanation(e.target.value)}
            rows={2}
            className="w-full rounded-xl border border-gray-300 px-4 py-3 text-sm focus:border-primary focus:outline-none"
            placeholder="Why is this the correct answer?"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-xl bg-primary py-3.5 text-lg font-semibold text-white shadow-lg transition-transform active:scale-95 disabled:opacity-50"
        >
          {loading ? "Creating..." : "Create Question"}
        </button>
      </form>
    </div>
  );
}
