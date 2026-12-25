
"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

interface Submission {
  id: string;
  examId: string;
  examTitle: string;
  exam: {
    id: string;
    title: string;
    duration: number;
  };
  score: number;
  totalQuestions: number;
  correctAnswers: number;
  wrongAnswers: number;
  startedAt: string;
  submittedAt: string;
  createdAt: string;
}

interface SubmissionsResponse {
  status: boolean;
  code: number;
  message?: string;
  payload: {
    data: Submission[];
    metadata: {
      page: number;
      limit: number;
      total: number;
      totalPages: number;
    };
  };
}

export default function MyResultsPage() {
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [searchInput, setSearchInput] = useState("");
  const [page, setPage] = useState(1);
  const [retryCount, setRetryCount] = useState(0);

  const [totalPages, setTotalPages] = useState(1);
  const [totalResults, setTotalResults] = useState(0);

  useEffect(() => {
    let cancelled = false;

    async function loadSubmissions() {
      try {
        const queryParams = new URLSearchParams({
          page: String(page),
          limit: "12",
        });

        if (search.trim()) {
          queryParams.set("search", search.trim());
        }

        const response = await fetch(
          `/api/submissions?${queryParams.toString()}`,
          {
            method: "GET",
            cache: "no-store",
          }
        );

        const data: SubmissionsResponse = await response.json();

        if (!response.ok) {
          throw new Error(
            data?.message || "Failed to load results"
          );
        }

        if (!Array.isArray(data?.payload?.data)) {
          throw new Error("Invalid results response");
        }

        if (cancelled) return;

        setSubmissions(data.payload.data);
        setTotalPages(data.payload.metadata.totalPages || 1);
        setTotalResults(data.payload.metadata.total || 0);
        setError("");
      } catch (err) {
        if (cancelled) return;

        setError(
          err instanceof Error
            ? err.message
            : "Something went wrong"
        );
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    }

    void loadSubmissions();

    return () => {
      cancelled = true;
    };
  }, [page, search, retryCount]);

  function handleSearch(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsLoading(true);
    setPage(1);
    setSearch(searchInput.trim());
  }

  function handleRetry() {
    setIsLoading(true);
    setError("");
    setRetryCount((current) => current + 1);
  }

  function formatDate(date: string) {
    if (!date) return "—";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return "—";
    }

    return parsedDate.toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  }

  return (
    <div className="min-h-screen">
      {/* Breadcrumb */}
      <p className="mb-5 font-mono text-xs text-[#172033]">
        Dashboard / My Results
      </p>

      {/* Header */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-1 items-center gap-3">
          <div className="flex h-11 w-12 items-center justify-center border-2 border-[#172033] bg-[#FFD84A] text-xl font-extrabold text-[#172033] shadow-[3px_3px_0_#172033]">
            ✓
          </div>

          <div className="flex min-h-11 flex-1 items-center border-2 border-[#172033] bg-[#2049C7] px-4 py-2 shadow-[4px_4px_0_#172033]">
            <h1 className="text-lg font-extrabold text-white sm:text-xl">
              My Results
            </h1>
          </div>
        </div>

        <span className="border-2 border-[#172033] bg-[#FFD84A] px-4 py-2 text-xs font-extrabold text-[#172033] shadow-[3px_3px_0_#172033]">
          {totalResults} Results
        </span>
      </div>

      {/* Search */}
      <form
        onSubmit={handleSearch}
        className="mb-6 flex flex-col gap-3 sm:flex-row"
      >
        <input
          type="text"
          value={searchInput}
          onChange={(event) => setSearchInput(event.target.value)}
          placeholder="Search by exam name..."
          className="min-w-0 flex-1 border-2 border-[#172033] bg-white px-4 py-3 text-sm text-[#172033] outline-none focus:border-[#2049C7]"
        />

        <button
          type="submit"
          className="border-2 border-[#172033] bg-[#2049C7] px-7 py-3 text-sm font-bold text-white shadow-[3px_3px_0_#172033] hover:bg-[#173BAA]"
        >
          Search
        </button>
      </form>

      {/* Loading */}
      {isLoading && (
        <div className="flex min-h-[250px] items-center justify-center">
          <p className="font-semibold text-[#2049C7]">
            Loading results...
          </p>
        </div>
      )}

      {/* Error */}
      {!isLoading && error && (
        <div className="border-2 border-red-500 bg-red-50 p-6 text-center">
          <p className="font-semibold text-red-600">{error}</p>

          <button
            onClick={handleRetry}
            className="mt-4 border-2 border-[#172033] bg-[#2049C7] px-5 py-2 text-sm font-bold text-white shadow-[3px_3px_0_#172033]"
          >
            Try Again
          </button>
        </div>
      )}

      {/* Results */}
      {!isLoading && !error && submissions.length > 0 && (
        <div className="flex flex-col gap-4">
          {submissions.map((submission) => (
            <div
              key={submission.id}
              className="border-2 border-[#172033] bg-white p-4 shadow-[4px_4px_0_#172033] transition-colors hover:bg-[#FFF9DF]"
            >
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                {/* Exam Icon */}
                <div className="flex h-14 w-14 shrink-0 items-center justify-center border-2 border-[#172033] bg-[#DCE5FF] text-xl font-extrabold text-[#2049C7] shadow-[2px_2px_0_#172033]">
                  EX
                </div>

                {/* Exam Information */}
                <div className="min-w-0 flex-1">
                  <h2 className="mb-2 break-words text-lg font-extrabold text-[#2049C7]">
                    {submission.examTitle ||
                      submission.exam?.title ||
                      "Exam"}
                  </h2>

                  <div className="flex flex-wrap gap-x-5 gap-y-2 text-xs font-semibold text-[#172033]">
                    <span>
                      Score: {submission.score}
                    </span>

                    <span>
                      Correct: {submission.correctAnswers}
                    </span>

                    <span>
                      Incorrect: {submission.wrongAnswers}
                    </span>

                    <span>
                      Questions: {submission.totalQuestions}
                    </span>
                  </div>

                  <p className="mt-3 font-mono text-[11px] text-gray-500">
                    Submitted: {formatDate(submission.submittedAt)}
                  </p>
                </div>

                {/* View Result */}
                <Link
                  href={`/results/${submission.id}`}
                  className="flex shrink-0 items-center justify-center gap-2 border-2 border-[#172033] bg-[#FFD84A] px-5 py-3 text-xs font-extrabold text-[#172033] shadow-[3px_3px_0_#172033] hover:bg-[#F5C928]"
                >
                  VIEW DETAILS <span>→</span>
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Empty State */}
      {!isLoading && !error && submissions.length === 0 && (
        <div className="border-2 border-dashed border-gray-400 bg-white p-10 text-center">
          <h2 className="text-lg font-extrabold text-[#172033]">
            No Results Found
          </h2>

          <p className="mt-2 text-sm text-gray-500">
            {search
              ? "Try searching with another exam name."
              : "You haven't submitted any exams yet."}
          </p>

          {search && (
            <button
              onClick={() => {
                setSearchInput("");
                setIsLoading(true);
                setSearch("");
                setPage(1);
              }}
              className="mt-4 font-bold text-[#2049C7] underline"
            >
              Clear Search
            </button>
          )}
        </div>
      )}

      {/* Pagination */}
      {!isLoading && !error && totalResults > 0 && (
        <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t-2 border-dashed border-gray-300 pt-5">
          <p className="text-xs font-semibold text-gray-500">
            Page {page} of {totalPages}
          </p>

          <div className="flex gap-3">
            <button
              onClick={() => {
                setIsLoading(true);
                setPage((current) => current - 1);
              }}
              disabled={page <= 1}
              className="border-2 border-[#172033] bg-white px-5 py-2 text-sm font-bold text-[#172033] shadow-[3px_3px_0_#172033] disabled:cursor-not-allowed disabled:opacity-40"
            >
              Previous
            </button>

            <button
              onClick={() => {
                setIsLoading(true);
                setPage((current) => current + 1);
              }}
              disabled={page >= totalPages}
              className="border-2 border-[#172033] bg-[#2049C7] px-5 py-2 text-sm font-bold text-white shadow-[3px_3px_0_#172033] disabled:cursor-not-allowed disabled:opacity-40"
            >
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
