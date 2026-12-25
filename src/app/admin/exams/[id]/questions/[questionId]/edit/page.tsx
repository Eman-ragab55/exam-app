"use client";
console.log("EDIT QUESTION PAGE LOADED");
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";

interface Answer {
  id?: string;
  text: string;
  isCorrect: boolean;
}

interface Question {
  id: string;
  text: string;
  answers: Answer[];
}

interface QuestionResponse {
  message?: string;
  payload?: {
    questions?: Question[];
  };
}

export default function EditQuestionPage() {
  const params = useParams();
  const router = useRouter();

  const examId = params.id as string;
  const questionId = params.questionId as string;

  const [question, setQuestion] = useState("");
  const [answers, setAnswers] = useState<Answer[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    if (!examId || !questionId) return;

    let cancelled = false;

    async function loadQuestion() {
      try {
        const response = await fetch(
          `/api/questions/exam/${encodeURIComponent(examId)}`,
          { cache: "no-store" }
        );

        const data: QuestionResponse = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Failed to load questions.");
        }

        const questions = data.payload?.questions || [];
        const currentQuestion = questions.find(
          (item) => item.id === questionId
        );

        if (!currentQuestion) {
          throw new Error("Question not found.");
        }

        if (cancelled) return;

        setQuestion(currentQuestion.text);
        setAnswers(
          currentQuestion.answers.map((answer) => ({
            id: answer.id,
            text: answer.text,
            isCorrect: answer.isCorrect,
          }))
        );
        setError("");
      } catch (err) {
        if (cancelled) return;

        setError(
          err instanceof Error ? err.message : "Something went wrong."
        );
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    void loadQuestion();

    return () => {
      cancelled = true;
    };
  }, [examId, questionId, retryCount]);

  const handleAnswerChange = (index: number, value: string) => {
    setAnswers((current) =>
      current.map((answer, i) =>
        i === index ? { ...answer, text: value } : answer
      )
    );
  };

  const handleCorrectChange = (index: number) => {
    setAnswers((current) =>
      current.map((answer, i) => ({
        ...answer,
        isCorrect: i === index,
      }))
    );
  };

  const addAnswer = () => {
    setAnswers((current) => [
      ...current,
      { text: "", isCorrect: false },
    ]);
  };

  const removeAnswer = (index: number) => {
    if (answers.length <= 2) return;

    setAnswers((current) => {
      const updated = current.filter((_, i) => i !== index);

      if (!updated.some((answer) => answer.isCorrect)) {
        return updated.map((answer, i) => ({
          ...answer,
          isCorrect: i === 0,
        }));
      }

      return updated;
    });
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");

    if (!question.trim()) {
      setError("Please enter the question text.");
      return;
    }

    if (answers.length < 2 || answers.some((answer) => !answer.text.trim())) {
      setError("Please provide at least two complete answers.");
      return;
    }

    if (answers.filter((answer) => answer.isCorrect).length !== 1) {
      setError("Please select exactly one correct answer.");
      return;
    }

    try {
      setSaving(true);

      const response = await fetch(
        `/api/questions/${encodeURIComponent(questionId)}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            text: question.trim(),
            answers: answers.map((answer) => ({
              text: answer.text.trim(),
              isCorrect: answer.isCorrect,
            })),
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to update question.");
      }

      router.push(`/admin/exams/${examId}/questions`);
      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong."
      );
    } finally {
      setSaving(false);
    }
  };

  const inputClass =
    "w-full rounded-lg border border-[#E5E7EB] bg-white px-4 py-3 text-sm text-[#172033] outline-none transition placeholder:text-[#9CA3AF] focus:border-[#2049C7] focus:ring-2 focus:ring-[#2049C7]/10";

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F7F8FC] p-8">
        <div className="mx-auto max-w-4xl rounded-xl border border-[#E5E7EB] bg-white p-10 text-center">
          <p className="text-sm font-medium text-[#6B7280]">
            Loading question...
          </p>
        </div>
      </div>
    );
  }

  if (error && !answers.length) {
    return (
      <div className="min-h-screen bg-[#F7F8FC] p-6 md:p-8">
        <div className="mx-auto max-w-4xl rounded-xl border border-[#E5E7EB] bg-white p-8 text-center">
          <p className="text-sm text-[#C43D43]">{error}</p>

          <button
            type="button"
            onClick={() => {
              setLoading(true);
              setRetryCount((count) => count + 1);
            }}
            className="mt-5 rounded-lg bg-[#2049C7] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#173BAA]"
          >
            Try Again
          </button>

          <div className="mt-4">
            <Link
              href={`/admin/exams/${examId}/questions`}
              className="text-sm font-medium text-[#2049C7] hover:underline"
            >
              Back to Questions
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F7F8FC] p-6 md:p-8">
      <div className="mx-auto max-w-4xl">
        {/* Breadcrumb */}
        <div className="mb-6 flex flex-wrap items-center gap-2 text-sm text-[#6B7280]">
          <Link href="/admin" className="transition hover:text-[#2049C7]">
            Admin
          </Link>

          <span>/</span>

          <Link
            href="/admin/exams"
            className="transition hover:text-[#2049C7]"
          >
            Exams
          </Link>

          <span>/</span>

          <Link
            href={`/admin/exams/${examId}/questions`}
            className="transition hover:text-[#2049C7]"
          >
            Questions
          </Link>

          <span>/</span>

          <span className="font-semibold text-[#172033]">
            Edit Question
          </span>
        </div>

        {/* Page Header */}
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-[#172033]">
            Edit Question
          </h1>

          <p className="mt-1 text-sm text-[#6B7280]">
            Update the question and its answer choices.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="overflow-hidden rounded-xl border border-[#E5E7EB] bg-white"
        >
          {/* Section Header */}
          <div className="border-b border-[#E5E7EB] bg-[#F9FAFB] px-6 py-4">
            <h2 className="text-base font-semibold text-[#172033]">
              Question Information
            </h2>
          </div>

          <div className="space-y-7 p-6">
            {/* Question Text */}
            <div>
              <label className="mb-2 block text-sm font-semibold text-[#172033]">
                Question Text
              </label>

              <textarea
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                rows={4}
                placeholder="Enter your question..."
                className={`${inputClass} resize-y`}
              />
            </div>

            {/* Answer Choices */}
            <div>
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-base font-semibold text-[#172033]">
                    Answer Choices
                  </h2>

                  <p className="mt-1 text-xs text-[#6B7280]">
                    Select exactly one correct answer.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={addAnswer}
                  className="inline-flex h-10 items-center justify-center rounded-md border border-[#2049C7] px-4 text-sm font-semibold text-[#2049C7] transition hover:bg-[#DCE5FF]"
                >
                  + Add Answer
                </button>
              </div>

              <div className="space-y-3">
                {answers.map((answer, index) => (
                  <div
                    key={answer.id || index}
                    className={`flex flex-wrap items-center gap-3 rounded-lg border p-4 transition ${
                      answer.isCorrect
                        ? "border-[#75D8AA] bg-[#75D8AA]/5"
                        : "border-[#E5E7EB] bg-white"
                    }`}
                  >
                    <input
                      type="radio"
                      name="correctAnswer"
                      checked={answer.isCorrect}
                      onChange={() => handleCorrectChange(index)}
                      className="h-4 w-4 accent-[#2049C7]"
                      aria-label={`Mark answer ${index + 1} as correct`}
                    />

                    <div className="min-w-0 flex-1">
                      <div className="mb-2 flex flex-wrap items-center gap-2">
                        <label className="text-xs font-semibold text-[#6B7280]">
                          Answer {index + 1}
                        </label>

                        {answer.isCorrect && (
                          <span className="rounded-full bg-[#75D8AA]/20 px-2.5 py-1 text-[11px] font-semibold text-[#176B45]">
                            Correct Answer
                          </span>
                        )}
                      </div>

                      <input
                        type="text"
                        value={answer.text}
                        onChange={(e) =>
                          handleAnswerChange(index, e.target.value)
                        }
                        placeholder={`Enter answer ${index + 1}...`}
                        className={inputClass}
                      />
                    </div>

                    <button
                      type="button"
                      onClick={() => removeAnswer(index)}
                      disabled={answers.length <= 2}
                      className="rounded-md px-3 py-2 text-sm font-medium text-[#C43D43] transition hover:bg-[#C43D43]/10 disabled:cursor-not-allowed disabled:opacity-30"
                    >
                      Remove
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {error && (
              <div className="rounded-lg border border-[#C43D43]/20 bg-[#C43D43]/5 p-3 text-sm text-[#C43D43]">
                {error}
              </div>
            )}
          </div>

          {/* Form Actions */}
          <div className="flex flex-wrap justify-end gap-3 border-t border-[#E5E7EB] bg-[#F9FAFB] px-6 py-4">
            <Link
              href={`/admin/exams/${examId}/questions`}
              className="inline-flex h-11 items-center justify-center rounded-md border border-[#D1D5DB] bg-white px-5 text-sm font-semibold text-[#6B7280] transition hover:bg-gray-50"
            >
              Cancel
            </Link>

            <button
              type="submit"
              disabled={saving}
              className="inline-flex h-11 items-center justify-center rounded-md border-2 border-[#172033] bg-[#75D8AA] px-6 text-sm font-semibold text-[#172033] shadow-[2px_2px_0_#172033] transition hover:bg-[#62C995] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {saving ? "Saving..." : "Save Changes"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}