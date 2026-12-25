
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

export default function AdminExamsPage() {
  const [exams, setExams] = useState<Exam[]>([]);
  const [diplomas, setDiplomas] = useState<Diploma[]>([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingExamId, setUpdatingExamId] = useState<string | null>(null);

  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);

  const [showFilters, setShowFilters] = useState(false);

  const [searchInput, setSearchInput] = useState("");
  const [immutableInput, setImmutableInput] = useState("");
  const [diplomaInput, setDiplomaInput] = useState("");
  const [sortByInput, setSortByInput] = useState("createdAt");
  const [sortOrderInput, setSortOrderInput] = useState("desc");

  const [search, setSearch] = useState("");
  const [immutable, setImmutable] = useState("");
  const [diplomaId, setDiplomaId] = useState("");
  const [sortBy, setSortBy] = useState("createdAt");
  const [sortOrder, setSortOrder] = useState("desc");

  const [refreshKey, setRefreshKey] = useState(0);

  // Fetch diplomas
  useEffect(() => {
    let cancelled = false;

    async function loadDiplomas() {
      try {
        const response = await fetch(
          "/api/diplomas?page=1&limit=100",
          {
            cache: "no-store",
          }
        );

        const data: DiplomasResponse = await response.json();

        if (!response.ok) {
          throw new Error(
            data.message || "Failed to load diplomas."
          );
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
        setError("");

        const params = new URLSearchParams({
          page: String(page),
          limit: "12",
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

        const response = await fetch(
          `/api/exams?${params.toString()}`,
          {
            cache: "no-store",
          }
        );

        const data: ExamsResponse = await response.json();

        if (!response.ok) {
          throw new Error(
            data.message || "Failed to fetch exams."
          );
        }

        if (cancelled) return;

        setExams(data.payload?.data || []);
        setTotal(data.payload?.metadata?.total || 0);
        setTotalPages(data.payload?.metadata?.totalPages || 1);
      } catch (err) {
        if (cancelled) return;

        setError(
          err instanceof Error
            ? err.message
            : "Something went wrong."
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
    setRefreshKey((current) => current + 1);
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
    setRefreshKey((current) => current + 1);
  };

  const handleToggleImmutable = async (exam: Exam) => {
    const newImmutableStatus = !exam.immutable;

    try {
      setUpdatingExamId(exam.id);
      setError("");

      const response = await fetch(
        `/api/admin/exams/${encodeURIComponent(exam.id)}/immutable`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            immutable: newImmutableStatus,
          }),
        }
      );

      const data: ApiMessageResponse | null =
        await response.json().catch(() => null);

      if (!response.ok) {
        throw new Error(
          data?.message || "Failed to update exam status."
        );
      }

      setExams((previous) =>
        previous.map((item) =>
          item.id === exam.id
            ? { ...item, immutable: newImmutableStatus }
            : item
        )
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to update exam status."
      );
    } finally {
      setUpdatingExamId(null);
    }
  };

  return (
    <div className="mx-auto w-full max-w-7xl">
      {/* Breadcrumb */}
      <p className="mb-6 text-sm font-medium text-[#172033]">
        <span className="text-gray-500">Admin</span>
        <span className="mx-2 text-gray-400">/</span>
        <span>Exams</span>
      </p>

      {/* Header */}
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#172033]">
            Exams
          </h1>

          <p className="mt-2 text-sm text-gray-500">
            Manage all exams in the system.
          </p>
        </div>

        <Link
          href="/admin/exams/new"
          className="rounded-lg bg-[#2049C7] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#173BAA]"
        >
          + Add New Exam
        </Link>
      </div>

      {/* Search and Filters */}
      <section className="mb-6 rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
        <div className="flex flex-wrap items-center gap-3">
          <div className="min-w-0 flex-1">
            <input
              type="text"
              value={searchInput}
              onChange={(event) => setSearchInput(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter") handleApplyFilters();
              }}
              placeholder="Search exams by title..."
              className="w-full rounded-lg border border-gray-300 px-4 py-3 text-sm text-[#172033] outline-none transition placeholder:text-gray-400 focus:border-[#2049C7] focus:ring-2 focus:ring-[#2049C7]/10"
            />
          </div>

          <button
            type="button"
            onClick={handleApplyFilters}
            className="rounded-lg bg-[#2049C7] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#173BAA]"
          >
            Search
          </button>

          <button
            type="button"
            onClick={() => setShowFilters(!showFilters)}
            className="rounded-lg border border-gray-300 bg-white px-5 py-3 text-sm font-semibold text-[#172033] transition hover:bg-gray-50"
          >
            {showFilters ? "Hide Filters" : "Filters"}
          </button>
        </div>

        {showFilters && (
          <div className="mt-5 grid grid-cols-1 gap-4 border-t border-gray-100 pt-5 md:grid-cols-2 lg:grid-cols-4">
            <div>
              <label className="mb-2 block text-sm font-semibold text-[#172033]">
                Diploma
              </label>

              <select
                value={diplomaInput}
                onChange={(event) => setDiplomaInput(event.target.value)}
                className="w-full rounded-lg border border-gray-300 bg-white px-3 py-3 text-sm text-[#172033] outline-none focus:border-[#2049C7]"
              >
                <option value="">All Diplomas</option>

                {diplomas.map((diploma) => (
                  <option key={diploma.id} value={diploma.id}>
                    {diploma.title}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-[#172033]">
                Immutable
              </label>

              <select
                value={immutableInput}
                onChange={(event) => setImmutableInput(event.target.value)}
                className="w-full rounded-lg border border-gray-300 bg-white px-3 py-3 text-sm text-[#172033] outline-none focus:border-[#2049C7]"
              >
                <option value="">All</option>
                <option value="true">Locked</option>
                <option value="false">Unlocked</option>
              </select>
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-[#172033]">
                Sort By
              </label>

              <select
                value={sortByInput}
                onChange={(event) => setSortByInput(event.target.value)}
                className="w-full rounded-lg border border-gray-300 bg-white px-3 py-3 text-sm text-[#172033] outline-none focus:border-[#2049C7]"
              >
                <option value="createdAt">Created Date</option>
                <option value="title">Title</option>
                <option value="questions">Questions Count</option>
              </select>
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-[#172033]">
                Sort Order
              </label>

              <select
                value={sortOrderInput}
                onChange={(event) => setSortOrderInput(event.target.value)}
                className="w-full rounded-lg border border-gray-300 bg-white px-3 py-3 text-sm text-[#172033] outline-none focus:border-[#2049C7]"
              >
                <option value="desc">Descending</option>
                <option value="asc">Ascending</option>
              </select>
            </div>

            <div className="flex flex-wrap gap-3 md:col-span-2 lg:col-span-4">
              <button
                type="button"
                onClick={handleApplyFilters}
                className="rounded-lg bg-[#2049C7] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#173BAA]"
              >
                Apply Filters
              </button>

              <button
                type="button"
                onClick={handleResetFilters}
                className="rounded-lg border border-gray-300 px-5 py-2.5 text-sm font-semibold text-[#172033] hover:bg-gray-50"
              >
                Reset
              </button>
            </div>
          </div>
        )}
      </section>

      {/* Error */}
      {error && (
        <div className="mb-5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-600">
          {error}
        </div>
      )}

      {/* Exams Table */}
      <section className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-100 px-6 py-5">
          <h2 className="text-lg font-bold text-[#172033]">
            All Exams
          </h2>

          <p className="text-sm text-gray-500">
            Total: {total} exams
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[900px] text-left">
            <thead className="bg-[#F7F8FC]">
              <tr className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                <th className="px-6 py-4">Image</th>
                <th className="px-6 py-4">Title</th>
                <th className="px-6 py-4">Diploma</th>
                <th className="px-6 py-4">Questions</th>
                <th className="px-6 py-4">Duration</th>
                <th className="px-6 py-4">Action</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100">
              {loading ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-6 py-12 text-center text-sm text-gray-500"
                  >
                    Loading exams...
                  </td>
                </tr>
              ) : exams.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-6 py-12 text-center text-sm text-gray-500"
                  >
                    No exams found.
                  </td>
                </tr>
              ) : (
                exams.map((exam) => (
                  <tr
                    key={exam.id}
                    className="transition hover:bg-gray-50"
                  >
                    <td className="px-6 py-4">
                      {exam.image ? (
                        <Image
                          src={exam.image}
                          alt={exam.title}
                          width={64}
                          height={48}
                          unoptimized
                          className="h-12 w-16 rounded-lg border border-gray-200 object-cover"
                        />
                      ) : (
                        <div className="flex h-12 w-16 items-center justify-center rounded-lg bg-gray-100 text-xs text-gray-400">
                          No Image
                        </div>
                      )}
                    </td>

                    <td className="px-6 py-4">
                      <div className="max-w-xs">
                        <p className="font-semibold text-[#172033]">
                          {exam.title}
                        </p>

                        {exam.immutable && (
                          <span className="mt-1 inline-block rounded-full bg-red-50 px-2 py-1 text-xs font-medium text-red-600">
                            Locked
                          </span>
                        )}

                        <p className="mt-1 line-clamp-2 text-xs text-gray-500">
                          {exam.description}
                        </p>
                      </div>
                    </td>

                    <td className="px-6 py-4 text-sm text-gray-600">
                      {exam.diploma?.title || "—"}
                    </td>

                    <td className="px-6 py-4 text-sm text-gray-600">
                      {exam.questionsCount ?? 0}
                    </td>

                    <td className="px-6 py-4 text-sm text-gray-600">
                      {exam.duration} min
                    </td>

                    <td className="px-6 py-4">
                      <button
                        type="button"
                        onClick={() => handleToggleImmutable(exam)}
                        disabled={updatingExamId === exam.id}
                        className={`rounded-lg px-3 py-2 text-xs font-semibold transition disabled:cursor-not-allowed disabled:opacity-50 ${
                          exam.immutable
                            ? "bg-green-50 text-green-700 hover:bg-green-100"
                            : "bg-red-50 text-red-600 hover:bg-red-100"
                        }`}
                      >
                        {updatingExamId === exam.id
                          ? "Updating..."
                          : exam.immutable
                            ? "Unlock"
                            : "Lock"}
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-gray-100 px-6 py-5">
          <p className="text-sm text-gray-500">
            Page {page} of {totalPages}
          </p>

          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={page <= 1 || loading}
              onClick={() => {
                setLoading(true);
                setPage((current) => current - 1);
              }}
              className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-[#172033] transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Previous
            </button>

            <button
              type="button"
              disabled={page >= totalPages || loading}
              onClick={() => {
                setLoading(true);
                setPage((current) => current + 1);
              }}
              className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-[#172033] transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Next
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
