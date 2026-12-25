
"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";

interface Answer {
  id: string;
  text: string;
  isCorrect: boolean;
}

interface Question {
  id: string;
  text: string;
  examId: string;
  immutable: boolean;
  createdAt: string;
  updatedAt: string;
  answers: Answer[];
  exam: {
    id: string;
    title: string;
  };
}

interface QuestionsResponse {
  message?: string;
  payload?: {
    questions?: Question[];
  };
}

export default function QuestionsPage() {
  const params = useParams();
  const examId = params.id as string;

  const [questions, setQuestions] = useState<Question[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const [search, setSearch] = useState("");
  const [immutable, setImmutable] = useState("");
  const [sortBy, setSortBy] = useState("createdAt");
  const [sortOrder, setSortOrder] = useState("desc");

  useEffect(() => {
    if (!examId) return;

    let cancelled = false;

    async function loadQuestions() {
      try {
        const query = new URLSearchParams();

        if (search.trim()) query.set("search", search.trim());
        if (immutable) query.set("immutable", immutable);

        query.set("sortBy", sortBy);
        query.set("sortOrder", sortOrder);

        const response = await fetch(
          `/api/questions/exam/${encodeURIComponent(examId)}?${query.toString()}`,
          { cache: "no-store" }
        );

        const data: QuestionsResponse = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Failed to load questions");
        }

        if (cancelled) return;

        setQuestions(data.payload?.questions || []);
        setError("");
      } catch (err) {
        if (cancelled) return;

        setError(
          err instanceof Error ? err.message : "Something went wrong"
        );
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    void loadQuestions();

    return () => {
      cancelled = true;
    };
  }, [examId, search, immutable, sortBy, sortOrder]);

  const handleDelete = async (questionId: string) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this question? This action cannot be undone."
    );

    if (!confirmed) return;

    try {
      setDeletingId(questionId);
      setError("");

      const response = await fetch(
        `/api/questions/${encodeURIComponent(questionId)}`,
        {
          method: "DELETE",
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to delete question.");
      }

      setQuestions((current) =>
        current.filter((question) => question.id !== questionId)
      );
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong."
      );
    } finally {
      setDeletingId(null);
    }
  };

  const handleToggleImmutable = async (question: Question) => {
    const newImmutable = !question.immutable;

    try {
      setUpdatingId(question.id);
      setError("");

      const response = await fetch(
        `/api/admin/questions/${encodeURIComponent(question.id)}/immutable`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            immutable: newImmutable,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Failed to update question status."
        );
      }

      setQuestions((current) =>
        current.map((item) =>
          item.id === question.id
            ? { ...item, immutable: newImmutable }
            : item
        )
      );
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong."
      );
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div className="min-h-screen bg-[#F7F8FC] p-6 md:p-8">
      <div className="mx-auto max-w-7xl">
        <div className="mb-6 flex flex-wrap items-center gap-2 text-sm text-gray-500">
          <Link href="/admin" className="hover:text-[#2049C7]">
            Admin
          </Link>
          <span>/</span>
          <Link href="/admin/exams" className="hover:text-[#2049C7]">
            Exams
          </Link>
          <span>/</span>
          <span className="font-medium text-[#172033]">Questions</span>
        </div>

        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-[#172033]">
              Manage Questions
            </h1>
            <p className="mt-1 text-sm text-gray-500">
              View and manage questions for this exam.
            </p>
          </div>

          <Link
            href={`/admin/exams/${examId}/questions/new`}
            className="rounded-lg bg-[#2049C7] px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-800"
          >
            + Add New Question
          </Link>
        </div>

        <div className="mb-6 rounded-xl border border-gray-200 bg-white p-5">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
            <div className="md:col-span-2">
              <label className="mb-2 block text-sm font-medium text-[#172033]">
                Search Questions
              </label>
              <input
                type="text"
                value={search}
                onChange={(e) => {
                  setLoading(true);
                  setSearch(e.target.value);
                }}
                placeholder="Search by question or answer..."
                className="w-full rounded-lg border border-gray-200 px-4 py-3 text-sm outline-none focus:border-[#2049C7]"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-[#172033]">
                Immutable
              </label>
              <select
                value={immutable}
                onChange={(e) => {
                  setLoading(true);
                  setImmutable(e.target.value);
                }}
                className="w-full rounded-lg border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-[#2049C7]"
              >
                <option value="">All Questions</option>
                <option value="true">Immutable</option>
                <option value="false">Not Immutable</option>
              </select>
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-[#172033]">
                Sort By
              </label>
              <select
                value={sortBy}
                onChange={(e) => {
                  setLoading(true);
                  setSortBy(e.target.value);
                }}
                className="w-full rounded-lg border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-[#2049C7]"
              >
                <option value="createdAt">Created Date</option>
                <option value="title">Question Title</option>
              </select>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-gray-500">
              {questions.length} question(s) found
            </p>

            <button
              type="button"
              onClick={() => {
                setLoading(true);
                setSortOrder((current) =>
                  current === "asc" ? "desc" : "asc"
                );
              }}
              className="rounded-lg border border-gray-200 px-4 py-2 text-sm font-medium text-[#172033] hover:bg-gray-50"
            >
              Sort: {sortOrder === "asc" ? "Ascending ↑" : "Descending ↓"}
            </button>
          </div>
        </div>

        {error && (
          <div className="mb-5 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-600">
            {error}
          </div>
        )}

        {loading ? (
          <div className="rounded-xl border border-gray-200 bg-white p-10 text-center text-gray-500">
            Loading questions...
          </div>
        ) : questions.length === 0 ? (
          <div className="rounded-xl border border-gray-200 bg-white p-12 text-center">
            <h2 className="text-lg font-semibold text-[#172033]">
              No Questions Found
            </h2>
            <p className="mt-2 text-sm text-gray-500">
              This exam does not have any questions yet.
            </p>
            <Link
              href={`/admin/exams/${examId}/questions/new`}
              className="mt-5 inline-block rounded-lg bg-[#2049C7] px-5 py-3 text-sm font-semibold text-white"
            >
              Add First Question
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {questions.map((question, index) => (
              <div
                key={question.id}
                className="rounded-xl border border-gray-200 bg-white p-5"
              >
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="min-w-0 flex-1">
                    <div className="mb-3 flex flex-wrap items-center gap-2">
                      <span className="text-xs font-semibold text-gray-400">
                        QUESTION {index + 1}
                      </span>

                      {question.immutable && (
                        <span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-medium text-amber-700">
                          Immutable
                        </span>
                      )}
                    </div>

                    <h2 className="font-semibold text-[#172033]">
                      {question.text}
                    </h2>

                    <div className="mt-4 grid gap-2 sm:grid-cols-2">
                      {question.answers.map((answer) => (
                        <div
                          key={answer.id}
                          className={`rounded-lg border p-3 text-sm ${
                            answer.isCorrect
                              ? "border-green-200 bg-green-50 text-green-800"
                              : "border-gray-100 bg-gray-50 text-gray-600"
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span>{answer.text}</span>
                            {answer.isCorrect && (
                              <span className="shrink-0 text-xs font-semibold">
                                Correct
                              </span>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="flex shrink-0 flex-wrap items-center gap-2">
                    <Link
                      href={`/admin/exams/${examId}/questions/${question.id}/edit`}
                      className="rounded-lg border border-gray-200 px-4 py-2 text-sm font-medium text-[#2049C7] hover:bg-blue-50"
                    >
                      Edit
                    </Link>

                    <button
                      type="button"
                      onClick={() => handleDelete(question.id)}
                      disabled={
                        deletingId === question.id || question.immutable
                      }
                      className="rounded-lg border border-red-200 px-4 py-2 text-sm font-medium text-red-600 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      {deletingId === question.id ? "Deleting..." : "Delete"}
                    </button>

                    <button
                      type="button"
                      onClick={() => handleToggleImmutable(question)}
                      disabled={updatingId === question.id}
                      className={`rounded-lg border px-4 py-2 text-sm font-medium disabled:cursor-not-allowed disabled:opacity-50 ${
                        question.immutable
                          ? "border-green-200 text-green-700 hover:bg-green-50"
                          : "border-amber-200 text-amber-700 hover:bg-amber-50"
                      }`}
                    >
                      {updatingId === question.id
                        ? "Updating..."
                        : question.immutable
                          ? "Unlock"
                          : "Lock"}
                    </button>

                    <span className="rounded-lg bg-gray-50 px-3 py-2 text-xs text-gray-500">
                      {question.immutable ? "Locked" : "Active"}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
