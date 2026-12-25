"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";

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

interface Diploma {
  id: string;
  title: string;
}

interface ExamsResponse {
  message?: string;
  payload?: {
    data?: Exam[];
    metadata?: {
      total?: number;
      totalPages?: number;
    };
  };
}

interface DiplomasResponse {
  message?: string;
  payload?: {
    data?: Diploma[];
  };
}

interface ApiMessageResponse {
  message?: string;
}

const LIMIT = 20;

const inputClass =
  "h-11 w-full rounded-md border border-[#D1D5DB] bg-white px-3 text-sm text-[#172033] outline-none transition focus:border-[#2049C7] focus:ring-2 focus:ring-[#2049C7]/10";

export default function AdminExamsPage() {
  const [exams, setExams] = useState<Exam[]>([]);
  const [diplomas, setDiplomas] = useState<Diploma[]>([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);

  const [showFilters, setShowFilters] = useState(false);
  const [activeMenuId, setActiveMenuId] = useState<string | null>(null);
  const [deletingExamId, setDeletingExamId] = useState<string | null>(null);

  // Filter inputs
  const [searchInput, setSearchInput] = useState("");
  const [immutableInput, setImmutableInput] = useState("");
  const [diplomaInput, setDiplomaInput] = useState("");
  const [sortByInput, setSortByInput] = useState("createdAt");
  const [sortOrderInput, setSortOrderInput] = useState("desc");

  // Applied filters
  const [search, setSearch] = useState("");
  const [immutable, setImmutable] = useState("");
  const [diplomaId, setDiplomaId] = useState("");
  const [sortBy, setSortBy] = useState("createdAt");
  const [sortOrder, setSortOrder] = useState("desc");

  const [refreshKey, setRefreshKey] = useState(0);

  // Fetch diplomas for the filter
  useEffect(() => {
    let cancelled = false;

    async function loadDiplomas() {
      try {
        const response = await fetch("/api/diplomas?page=1&limit=100", {
          cache: "no-store",
        });

        const data: DiplomasResponse = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Failed to load diplomas.");
        }

        if (!cancelled) {
          setDiplomas(data.payload?.data || []);
        }
      } catch (err) {
        if (!cancelled) {
          console.error("Fetch diplomas error:", err);
        }
      }
    }

    void loadDiplomas();

    return () => {
      cancelled = true;
    };
  }, []);

  // Fetch exams
  useEffect(() => {
    let cancelled = false;

    async function loadExams() {
      try {
        setLoading(true);
        setError("");

        const params = new URLSearchParams({
          page: String(page),
          limit: String(LIMIT),
          sortBy,
          sortOrder,
        });

        if (search.trim()) {
          params.set("search", search.trim());
        }

        if (immutable !== "") {
          params.set("immutable", immutable);
        }

        if (diplomaId) {
          params.set("diplomaId", diplomaId);
        }

        const response = await fetch(`/api/exams?${params.toString()}`, {
          cache: "no-store",
        });

        const data: ExamsResponse = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Failed to fetch exams.");
        }

        if (cancelled) return;

        setExams(data.payload?.data || []);
        setTotal(data.payload?.metadata?.total || 0);
        setTotalPages(data.payload?.metadata?.totalPages || 1);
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

    void loadExams();

    return () => {
      cancelled = true;
    };
  }, [
    page,
    search,
    immutable,
    diplomaId,
    sortBy,
    sortOrder,
    refreshKey,
  ]);

  const handleApplyFilters = () => {
    setLoading(true);

    setSearch(searchInput);
    setImmutable(immutableInput);
    setDiplomaId(diplomaInput);
    setSortBy(sortByInput);
    setSortOrder(sortOrderInput);

    setPage(1);
    setActiveMenuId(null);
  };

  const handleResetFilters = () => {
    setLoading(true);

    setSearchInput("");
    setImmutableInput("");
    setDiplomaInput("");
    setSortByInput("createdAt");
    setSortOrderInput("desc");

    setSearch("");
    setImmutable("");
    setDiplomaId("");
    setSortBy("createdAt");
    setSortOrder("desc");

    setPage(1);
    setActiveMenuId(null);
  };

  const handleDeleteExam = async (exam: Exam) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${exam.title}"?`
    );

    if (!confirmed) return;

    try {
      setDeletingExamId(exam.id);
      setActiveMenuId(null);
      setError("");

      const response = await fetch(
        `/api/exams/${encodeURIComponent(exam.id)}`,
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

      if (exams.length === 1 && page > 1) {
        setPage((current) => current - 1);
      } else {
        setRefreshKey((current) => current + 1);
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to delete exam."
      );
    } finally {
      setDeletingExamId(null);
    }
  };

  const firstItem = total === 0 ? 0 : (page - 1) * LIMIT + 1;
  const lastItem = Math.min(page * LIMIT, total);

  return (
    <div className="mx-auto w-full max-w-7xl">
      {/* Breadcrumb */}
      <div className="mb-6 flex items-center gap-2 text-sm">
        <span className="text-gray-500">Admin</span>
        <span className="text-gray-400">/</span>
        <span className="font-medium text-[#172033]">Exams</span>
      </div>

      {/* Header */}
      <div className="mb-7 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#172033]">Exams</h1>
          <p className="mt-1 text-sm text-gray-500">
            Manage all exams in the system.
          </p>
        </div>

        <Link
          href="/admin/exams/new"
          className="inline-flex h-11 items-center justify-center rounded-md bg-[#2049C7] px-5 text-sm font-semibold text-white transition hover:bg-[#173BAA]"
        >
          + Create New Exam
        </Link>
      </div>

      {/* Search and Filters */}
      <section className="mb-6 border border-[#E5E7EB] bg-white p-5 shadow-sm">
        <div className="flex flex-wrap items-center gap-3">
          <div className="min-w-[220px] flex-1">
            <input
              type="text"
              value={searchInput}
              onChange={(event) => setSearchInput(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter") handleApplyFilters();
              }}
              placeholder="Search by exam title..."
              className={inputClass}
            />
          </div>

          <button
            type="button"
            onClick={handleApplyFilters}
            className="h-11 rounded-md bg-[#2049C7] px-6 text-sm font-semibold text-white transition hover:bg-[#173BAA]"
          >
            Search
          </button>

          <button
            type="button"
            onClick={() => setShowFilters((current) => !current)}
            className="inline-flex h-11 items-center gap-2 rounded-md border border-[#D1D5DB] px-5 text-sm font-semibold text-[#172033] transition hover:bg-gray-50"
          >
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M4 7h16M7 12h10m-7 5h4" />
            </svg>
            {showFilters ? "Hide Filters" : "Show Filters"}
          </button>
        </div>

        {showFilters && (
          <div className="mt-5 border-t border-[#E5E7EB] pt-5">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {/* Diploma */}
              <div>
                <label className="mb-2 block text-sm font-semibold text-[#172033]">
                  Diploma
                </label>

                <select
                  value={diplomaInput}
                  onChange={(event) => setDiplomaInput(event.target.value)}
                  className={inputClass}
                >
                  <option value="">All Diplomas</option>

                  {diplomas.map((diploma) => (
                    <option key={diploma.id} value={diploma.id}>
                      {diploma.title}
                    </option>
                  ))}
                </select>
              </div>

              {/* Immutable */}
              <div>
                <label className="mb-2 block text-sm font-semibold text-[#172033]">
                  Immutability
                </label>

                <select
                  value={immutableInput}
                  onChange={(event) => setImmutableInput(event.target.value)}
                  className={inputClass}
                >
                  <option value="">All</option>
                  <option value="true">Immutable</option>
                  <option value="false">Not Immutable</option>
                </select>
              </div>

              {/* Sort By */}
              <div>
                <label className="mb-2 block text-sm font-semibold text-[#172033]">
                  Sort By
                </label>

                <select
                  value={sortByInput}
                  onChange={(event) => setSortByInput(event.target.value)}
                  className={inputClass}
                >
                  <option value="createdAt">Created Date</option>
                  <option value="title">Title</option>
                  <option value="questions">Questions Count</option>
                </select>
              </div>

              {/* Sort Order */}
              <div>
                <label className="mb-2 block text-sm font-semibold text-[#172033]">
                  Sort Order
                </label>

                <select
                  value={sortOrderInput}
                  onChange={(event) => setSortOrderInput(event.target.value)}
                  className={inputClass}
                >
                  <option value="desc">Descending</option>
                  <option value="asc">Ascending</option>
                </select>
              </div>
            </div>

            <div className="mt-5 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={handleApplyFilters}
                className="h-10 rounded-md bg-[#2049C7] px-5 text-sm font-semibold text-white transition hover:bg-[#173BAA]"
              >
                Apply Filters
              </button>

              <button
                type="button"
                onClick={handleResetFilters}
                className="h-10 rounded-md border border-[#D1D5DB] px-5 text-sm font-semibold text-[#172033] transition hover:bg-gray-50"
              >
                Clear Filters
              </button>
            </div>
          </div>
        )}
      </section>

      {/* Error */}
      {error && (
        <div className="mb-5 border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
          {error}
        </div>
      )}

      {/* Exams Table */}
      <section className="border border-[#E5E7EB] bg-white shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E5E7EB] px-5 py-4">
          <h2 className="text-base font-bold text-[#172033]">All Exams</h2>

          <p className="text-sm text-gray-500">
            {firstItem} - {lastItem} of {total}
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[900px] text-left">
            <thead className="bg-[#F7F8FC]">
              <tr className="border-b border-[#E5E7EB] text-xs font-semibold uppercase tracking-wide text-gray-500">
                <th className="px-5 py-4">Image</th>
                <th className="px-5 py-4">Title</th>
                <th className="px-5 py-4">Diploma</th>
                <th className="px-5 py-4">No. Questions</th>
                <th className="px-5 py-4">Duration</th>
                <th className="w-16 px-5 py-4 text-center"> </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-[#E5E7EB]">
              {loading ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-5 py-14 text-center text-sm text-gray-500"
                  >
                    Loading exams...
                  </td>
                </tr>
              ) : exams.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-5 py-14 text-center text-sm text-gray-500"
                  >
                    No exams found.
                  </td>
                </tr>
              ) : (
                exams.map((exam) => (
                  <tr
                    key={exam.id}
                    className="transition hover:bg-[#F9FAFB]"
                  >
                    {/* Image */}
                    <td className="px-5 py-4">
                      {exam.image ? (
                        <Image
                          src={exam.image}
                          alt={exam.title}
                          width={64}
                          height={48}
                          unoptimized
                          className="h-12 w-16 border border-[#E5E7EB] object-cover"
                        />
                      ) : (
                        <div className="flex h-12 w-16 items-center justify-center border border-[#E5E7EB] bg-[#F7F8FC] text-[10px] text-gray-400">
                          No Image
                        </div>
                      )}
                    </td>

                    {/* Title */}
                    <td className="px-5 py-4">
                      <div className="max-w-xs">
                        <p className="font-semibold text-[#172033]">
                          {exam.title}
                        </p>

                        {exam.immutable && (
                          <span className="mt-1 inline-block border border-red-100 bg-red-50 px-2 py-0.5 text-[11px] font-medium text-red-600">
                            Immutable
                          </span>
                        )}

                        {exam.description && (
                          <p className="mt-1 line-clamp-2 text-xs text-gray-500">
                            {exam.description}
                          </p>
                        )}
                      </div>
                    </td>

                    {/* Diploma */}
                    <td className="px-5 py-4 text-sm text-gray-600">
                      {exam.diploma?.title || "—"}
                    </td>

                    {/* Questions */}
                    <td className="px-5 py-4 text-sm text-gray-600">
                      {exam.questionsCount ?? 0}
                    </td>

                    {/* Duration */}
                    <td className="px-5 py-4 text-sm text-gray-600">
                      {exam.duration} minutes
                    </td>

                    {/* Three-dot menu */}
                    <td className="relative px-5 py-4 text-center">
                      <button
                        type="button"
                        aria-label={`Actions for ${exam.title}`}
                        aria-expanded={activeMenuId === exam.id}
                        onClick={() =>
                          setActiveMenuId((current) =>
                            current === exam.id ? null : exam.id
                          )
                        }
                        disabled={deletingExamId === exam.id}
                        className="inline-flex h-9 w-9 items-center justify-center rounded-md text-[#172033] transition hover:bg-gray-100 disabled:opacity-50"
                      >
                        {deletingExamId === exam.id ? (
                          <span className="text-xs">...</span>
                        ) : (
                          <svg
                            width="20"
                            height="20"
                            viewBox="0 0 24 24"
                            fill="currentColor"
                            aria-hidden="true"
                          >
                            <circle cx="5" cy="12" r="1.7" />
                            <circle cx="12" cy="12" r="1.7" />
                            <circle cx="19" cy="12" r="1.7" />
                          </svg>
                        )}
                      </button>

                      {activeMenuId === exam.id && (
                        <>
                          <button
                            type="button"
                            aria-label="Close actions menu"
                            className="fixed inset-0 z-10 cursor-default"
                            onClick={() => setActiveMenuId(null)}
                          />

                          <div className="absolute right-5 top-14 z-20 w-36 border border-[#E5E7EB] bg-white py-1 text-left shadow-lg">
                            <Link
                              href={`/admin/exams/${exam.id}`}
                              onClick={() => setActiveMenuId(null)}
                              className="block px-4 py-2.5 text-sm text-[#172033] transition hover:bg-[#F3F6FF]"
                            >
                              View
                            </Link>

                            <Link
                              href={`/admin/exams/${exam.id}/edit`}
                              onClick={() => setActiveMenuId(null)}
                              className="block px-4 py-2.5 text-sm text-[#172033] transition hover:bg-[#F3F6FF]"
                            >
                              Edit
                            </Link>

                            <button
                              type="button"
                              onClick={() => handleDeleteExam(exam)}
                              className="block w-full px-4 py-2.5 text-left text-sm text-red-600 transition hover:bg-red-50"
                            >
                              Delete
                            </button>
                          </div>
                        </>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#E5E7EB] px-5 py-4">
          <p className="text-sm text-gray-500">
            Page {page} of {totalPages}
          </p>

          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={page <= 1 || loading}
              onClick={() => {
                setActiveMenuId(null);
                setPage((current) => current - 1);
              }}
              className="h-9 rounded-md border border-[#D1D5DB] px-4 text-sm font-medium text-[#172033] transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Previous
            </button>

            <button
              type="button"
              disabled={page >= totalPages || loading}
              onClick={() => {
                setActiveMenuId(null);
                setPage((current) => current + 1);
              }}
              className="h-9 rounded-md border border-[#D1D5DB] px-4 text-sm font-medium text-[#172033] transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Next
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}