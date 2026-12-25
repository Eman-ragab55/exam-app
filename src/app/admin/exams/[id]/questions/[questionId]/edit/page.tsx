
"use client";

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
        updated[0].isCorrect = true;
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

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F7F8FC] p-8 text-center text-gray-500">
        Loading question...
      </div>
    );
  }

  if (error && !answers.length) {
    return (
      <div className="min-h-screen bg-[#F7F8FC] p-8">
        <div className="mx-auto max-w-3xl rounded-xl border border-red-200 bg-white p-6 text-center">
          <p className="text-red-600">{error}</p>
          <button
            onClick={() => {
              setLoading(true);
              setRetryCount((count) => count + 1);
            }}
            className="mt-4 rounded-lg bg-[#2049C7] px-4 py-2 text-sm font-medium text-white"
          >
            Try Again
          </button>
          <div className="mt-4">
            <Link
              href={`/admin/exams/${examId}/questions`}
              className="text-sm text-[#2049C7]"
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
      <div className="mx-auto max-w-3xl">
        <div className="mb-6 flex flex-wrap items-center gap-2 text-sm text-gray-500">
          <Link href="/admin" className="hover:text-[#2049C7]">
            Admin
          </Link>
          <span>/</span>
          <Link href="/admin/exams" className="hover:text-[#2049C7]">
            Exams
          </Link>
          <span>/</span>
          <Link
            href={`/admin/exams/${examId}/questions`}
            className="hover:text-[#2049C7]"
          >
            Questions
          </Link>
          <span>/</span>
          <span className="font-medium text-[#172033]">Edit</span>
        </div>

        <div className="mb-6">
          <h1 className="text-2xl font-bold text-[#172033]">
            Edit Question
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Update the question and its answer choices.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="space-y-6 rounded-xl border border-gray-200 bg-white p-6"
        >
          <div>
            <label className="mb-2 block text-sm font-semibold text-[#172033]">
              Question Text
            </label>
            <textarea
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              rows={4}
              placeholder="Enter your question..."
              className="w-full resize-y rounded-lg border border-gray-200 px-4 py-3 text-sm outline-none focus:border-[#2049C7]"
            />
          </div>

          <div>
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-semibold text-[#172033]">
                  Answer Choices
                </h2>
                <p className="mt-1 text-xs text-gray-500">
                  Select exactly one correct answer.
                </p>
              </div>

              <button
                type="button"
                onClick={addAnswer}
                className="rounded-lg border border-[#2049C7] px-4 py-2 text-sm font-medium text-[#2049C7] hover:bg-blue-50"
              >
                + Add Answer
              </button>
            </div>

            <div className="space-y-3">
              {answers.map((answer, index) => (
                <div
                  key={answer.id || index}
                  className="flex flex-wrap items-center gap-3 rounded-lg border border-gray-200 p-3"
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
                    <label className="mb-1 block text-xs font-medium text-gray-500">
                      Answer {index + 1}
                      {answer.isCorrect && (
                        <span className="ml-2 text-green-600">
                          Correct Answer
                        </span>
                      )}
                    </label>

                    <input
                      type="text"
                      value={answer.text}
                      onChange={(e) =>
                        handleAnswerChange(index, e.target.value)
                      }
                      placeholder={`Enter answer ${index + 1}...`}
                      className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm outline-none focus:border-[#2049C7]"
                    />
                  </div>

                  <button
                    type="button"
                    onClick={() => removeAnswer(index)}
                    disabled={answers.length <= 2}
                    className="rounded-lg px-3 py-2 text-sm text-red-500 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-30"
                  >
                    Remove
                  </button>
                </div>
              ))}
            </div>
          </div>

          {error && (
            <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-600">
              {error}
            </div>
          )}

          <div className="flex flex-wrap justify-end gap-3 border-t border-gray-100 pt-5">
            <Link
              href={`/admin/exams/${examId}/questions`}
              className="rounded-lg border border-gray-200 px-5 py-3 text-sm font-medium text-gray-600 hover:bg-gray-50"
            >
              Cancel
            </Link>

            <button
              type="submit"
              disabled={saving}
              className="rounded-lg bg-[#2049C7] px-6 py-3 text-sm font-semibold text-white transition hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {saving ? "Saving..." : "Save Changes"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
