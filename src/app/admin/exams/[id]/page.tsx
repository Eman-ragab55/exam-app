
"use client";

import Image from "next/image";
import Link from "next/link";
import { Suspense, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";

interface Exam {
  id: string;
  title: string;
  description: string;
  image: string;
  duration: number;
  questionsCount: number;
  diplomaId: string;
  diploma?: {
    id: string;
    title: string;
  };
  immutable: boolean;
  createdAt: string;
  updatedAt: string;
}

interface Question {
  id: string;
  text: string;
  examId: string;
  immutable: boolean;
  createdAt: string;
  updatedAt: string;
}

interface ExamResponse {
  message?: string;
  exam?: Exam;
  payload?: {
    exam?: Exam;
    data?: Exam;
  };
}

interface QuestionsResponse {
  message?: string;
  payload?: {
    questions?: Question[];
  };
}

interface ApiMessageResponse {
  message?: string;
}

function getExamFromResponse(data: ExamResponse): Exam | null {
  const possibleExam =
    data?.exam ||
    data?.payload?.exam ||
    data?.payload?.data ||
    data?.payload;

  if (
    possibleExam &&
    typeof possibleExam === "object" &&
    "id" in possibleExam &&
    "title" in possibleExam
  ) {
    return possibleExam as Exam;
  }

  return null;
}

function ExamDetailsContent() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;

  const [exam, setExam] = useState<Exam | null>(null);
  const [questions, setQuestions] = useState<Question[]>([]);

  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingQuestions, setIsLoadingQuestions] = useState(true);
  const [isDeleting, setIsDeleting] = useState(false);

  const [error, setError] = useState("");
  const [questionsError, setQuestionsError] = useState("");

  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("asc");

  useEffect(() => {
    if (!id) return;

    let cancelled = false;

    async function loadExam() {
      try {
        setIsLoading(true);
        setError("");

        const response = await fetch(
          `/api/exams/${encodeURIComponent(id)}`,
          {
            method: "GET",
            cache: "no-store",
          }
        );

        const data: ExamResponse = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Failed to load exam.");
        }

        const examData = getExamFromResponse(data);

        if (!examData) {
          throw new Error("Invalid exam response.");
        }

        if (cancelled) return;

        setExam(examData);
      } catch (err) {
        if (cancelled) return;

        setError(
          err instanceof Error
            ? err.message
            : "Something went wrong."
        );
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    }

    async function loadQuestions() {
      try {
        setIsLoadingQuestions(true);
        setQuestionsError("");

        const query = new URLSearchParams({
          sortBy: "createdAt",
          sortOrder,
        });

        const response = await fetch(
          `/api/questions/exam/${encodeURIComponent(id)}?${query.toString()}`,
          {
            method: "GET",
            cache: "no-store",
          }
        );

        const data: QuestionsResponse = await response.json();

        if (!response.ok) {
          throw new Error(
            data.message || "Failed to load exam questions."
          );
        }

        if (cancelled) return;

        setQuestions(data.payload?.questions || []);
      } catch (err) {
        if (cancelled) return;

        setQuestionsError(
          err instanceof Error
            ? err.message
            : "Failed to load exam questions."
        );
      } finally {
        if (!cancelled) {
          setIsLoadingQuestions(false);
        }
      }
    }

    void loadExam();
    void loadQuestions();

    return () => {
      cancelled = true;
    };
  }, [id, sortOrder]);

  const handleDelete = async () => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${exam?.title}"?`
    );

    if (!confirmed) return;

    try {
      setIsDeleting(true);
      setError("");

      const response = await fetch(
        `/api/exams/${encodeURIComponent(id)}`,
        {
          method: "DELETE",
        }
      );

      const data: ApiMessageResponse | null = await response
        .json()
        .catch(() => null);

      if (!response.ok) {
        throw new Error(data?.message || "Failed to delete exam.");
      }

      router.push("/admin/exams");
      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong."
      );

      setIsDeleting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <p className="text-sm font-semibold text-[#2049C7]">
          Loading exam...
        </p>
      </div>
    );
  }

  if (error && !exam) {
    return (
      <div className="border border-red-200 bg-red-50 p-6 text-center">
        <p className="text-sm font-semibold text-[#C43D43]">
          {error}
        </p>

        <Link
          href="/admin/exams"
          className="mt-5 inline-flex h-10 items-center rounded-md bg-[#2049C7] px-5 text-sm font-semibold text-white transition hover:bg-[#173BAA]"
        >
          Back to Exams
        </Link>
      </div>
    );
  }

  if (!exam) return null;

  return (
    <div className="mx-auto w-full max-w-7xl text-[#172033]">
      {/* Breadcrumb */}
      <div className="mb-5 flex flex-wrap items-center gap-2 text-xs">
        <Link
          href="/admin/exams"
          className="text-gray-500 transition hover:text-[#2049C7]"
        >
          Exams
        </Link>

        <span className="text-gray-400">/</span>

        <span className="font-medium text-[#2049C7]">
          {exam.title}
        </span>
      </div>

      {/* Page Header */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div className="min-w-0">
          <h1 className="text-xl font-bold text-[#172033]">
            {exam.title}
          </h1>

          {exam.diploma?.title && (
            <p className="mt-1 text-xs text-gray-500">
              Diploma: {exam.diploma.title}
            </p>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span
            className={`inline-flex h-9 items-center gap-2 rounded-md px-3 text-xs font-semibold ${
              exam.immutable
                ? "bg-gray-100 text-gray-700"
                : "bg-green-50 text-green-700"
            }`}
          >
            <span
              className={`h-2 w-2 rounded-full ${
                exam.immutable ? "bg-gray-500" : "bg-green-600"
              }`}
            />

            {exam.immutable ? "Immutable" : "Not Immutable"}
          </span>

          {/* Edit Exam */}
          <Link
            href={`/admin/exams/${id}/edit`}
            className="inline-flex h-9 items-center gap-2 rounded-md bg-[#2049C7] px-4 text-xs font-semibold text-white transition hover:bg-[#173BAA]"
          >
            <svg
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M12 20h9" />
              <path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L8 18l-4 1 1-4Z" />
            </svg>
            Edit
          </Link>

          {/* Delete Exam */}
          <button
            type="button"
            onClick={handleDelete}
            disabled={isDeleting}
            className="inline-flex h-9 items-center gap-2 rounded-md bg-[#C43D43] px-4 text-xs font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isDeleting ? (
              "Deleting..."
            ) : (
              <>
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M3 6h18" />
                  <path d="M8 6V4h8v2" />
                  <path d="m19 6-1 14H6L5 6" />
                  <path d="M10 11v5M14 11v5" />
                </svg>
                Delete
              </>
            )}
          </button>
        </div>
      </div>

      {error && (
        <div className="mb-5 border border-red-200 bg-red-50 px-4 py-3 text-sm text-[#C43D43]">
          {error}
        </div>
      )}

      {/* Exam Information */}
      <section className="overflow-hidden border border-[#E5E7EB] bg-white shadow-sm">
        <div className="border-b border-[#E5E7EB] bg-[#F7F8FC] px-5 py-4">
          <h2 className="text-sm font-bold text-[#172033]">
            Exam Information
          </h2>
        </div>

        <div className="space-y-0 p-5">
          <div className="border-b border-[#E5E7EB] pb-5">
            <p className="mb-3 text-xs font-medium text-gray-500">
              Image
            </p>

            {exam.image ? (
              <Image
                src={exam.image}
                alt={exam.title}
                width={240}
                height={180}
                unoptimized
                className="h-44 w-60 rounded-md border border-[#E5E7EB] object-cover"
              />
            ) : (
              <div className="flex h-44 w-60 items-center justify-center rounded-md border border-dashed border-[#D1D5DB] bg-[#F7F8FC] text-sm text-gray-400">
                No image available
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 gap-2 border-b border-[#E5E7EB] py-4 sm:grid-cols-[180px_1fr]">
            <p className="text-xs font-medium text-gray-500">Title</p>
            <p className="text-sm font-semibold text-[#172033]">
              {exam.title}
            </p>
          </div>

          <div className="grid grid-cols-1 gap-2 border-b border-[#E5E7EB] py-4 sm:grid-cols-[180px_1fr]">
            <p className="text-xs font-medium text-gray-500">
              Description
            </p>
            <p className="whitespace-pre-wrap text-sm leading-6 text-[#172033]">
              {exam.description || "—"}
            </p>
          </div>

          <div className="grid grid-cols-1 gap-2 border-b border-[#E5E7EB] py-4 sm:grid-cols-[180px_1fr]">
            <p className="text-xs font-medium text-gray-500">Diploma</p>
            <p className="text-sm font-semibold text-[#172033]">
              {exam.diploma?.title || "Not available"}
            </p>
          </div>

          <div className="grid grid-cols-1 gap-2 border-b border-[#E5E7EB] py-4 sm:grid-cols-[180px_1fr]">
            <p className="text-xs font-medium text-gray-500">Duration</p>
            <p className="text-sm font-semibold text-[#172033]">
              {exam.duration} minutes
            </p>
          </div>

          <div className="grid grid-cols-1 gap-2 py-4 sm:grid-cols-[180px_1fr]">
            <p className="text-xs font-medium text-gray-500">
              No. of Questions
            </p>
            <p className="text-sm font-semibold text-[#172033]">
              {questions.length || exam.questionsCount || 0}
            </p>
          </div>
        </div>
      </section>

      {/* Exam Questions */}
      <section className="mt-6 border border-[#E5E7EB] bg-white shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E5E7EB] px-5 py-4">
          <h2 className="text-sm font-bold text-[#172033]">
            Exam Questions
          </h2>

          <Link
            href={`/admin/exams/${id}/questions/new`}
            className="inline-flex h-9 items-center justify-center rounded-md border-2 border-[#172033] bg-[#75D8AA] px-4 text-xs font-semibold text-[#172033] shadow-[2px_2px_0_#172033] transition hover:bg-[#62C995]"
          >
            Add Questions
          </Link>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E5E7EB] bg-[#F7F8FC] px-5 py-3">
          <p className="text-xs font-semibold text-gray-500">
            Title
          </p>

          <button
            type="button"
            onClick={() =>
              setSortOrder((current) =>
                current === "asc" ? "desc" : "asc"
              )
            }
            className="inline-flex items-center gap-2 text-xs font-semibold text-[#2049C7] transition hover:text-[#173BAA]"
          >
            Sort
            <span>{sortOrder === "asc" ? "↑" : "↓"}</span>
          </button>
        </div>

        {isLoadingQuestions ? (
          <div className="px-5 py-10 text-center text-sm text-gray-500">
            Loading questions...
          </div>
        ) : questionsError ? (
          <div className="px-5 py-6 text-center">
            <p className="text-sm text-[#C43D43]">
              {questionsError}
            </p>
          </div>
        ) : questions.length === 0 ? (
          <div className="px-5 py-10 text-center">
            <p className="text-sm font-semibold text-[#172033]">
              No questions added yet.
            </p>

            <p className="mt-1 text-xs text-gray-500">
              Add questions to this exam to get started.
            </p>
          </div>
        ) : (
          <div>
            {questions.map((question, index) => (
              <div
                key={question.id}
                className="flex flex-wrap items-center gap-4 border-b border-[#E5E7EB] px-5 py-4 last:border-b-0"
              >
                <span className="w-7 shrink-0 text-xs font-semibold text-gray-400">
                  {index + 1}.
                </span>

                <p className="min-w-0 flex-1 text-sm font-medium text-[#172033]">
                  {question.text}
                </p>

                {question.immutable && (
                  <span className="shrink-0 rounded-md bg-gray-100 px-2 py-1 text-[10px] font-semibold text-gray-600">
                    Immutable
                  </span>
                )}

                {/* Edit Question */}
                <Link
                  href={`/admin/exams/${id}/questions/${question.id}/edit`}
                  className="inline-flex h-8 shrink-0 items-center justify-center rounded-md border border-[#2049C7] px-3 text-xs font-semibold text-[#2049C7] transition hover:bg-[#DCE5FF]"
                >
                  Edit
                </Link>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

export default function AdminExamDetailsPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[400px] items-center justify-center">
          <p className="text-sm font-semibold text-[#2049C7]">
            Loading exam...
          </p>
        </div>
      }
    >
      <ExamDetailsContent />
    </Suspense>
  );
}
