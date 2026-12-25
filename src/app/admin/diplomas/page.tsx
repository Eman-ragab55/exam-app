
"use client";

import Image from "next/image";
import { useEffect, useState } from "react";

interface Exam {
  id: string;
  title: string;
  description: string;
  image: string;
  duration: number;
  questionsCount: number;
  diplomaId: string;
  diploma: {
    id: string;
    title: string;
  };
  immutable: boolean;
  createdAt: string;
  updatedAt: string;
}

interface DiplomaOption {
  id: string;
  title: string;
}

interface ExamsResponse {
  status: boolean;
  code: number;
  message?: string;
  payload: {
    data: Exam[];
    metadata: {
      page: number;
      limit: number;
      total: number;
      totalPages: number;
    };
  };
}

interface DiplomasResponse {
  status: boolean;
  code: number;
  message?: string;
  payload: {
    data: DiplomaOption[];
    metadata: {
      page: number;
      limit: number;
      total: number;
      totalPages: number;
    };
  };
}

export default function AdminExamsPage() {
  const [exams, setExams] = useState<Exam[]>([]);
  const [diplomas, setDiplomas] = useState<DiplomaOption[]>([]);

  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingExamId, setUpdatingExamId] = useState<string | null>(null);

  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);

  const [showFilters, setShowFilters] = useState(true);

  const [searchInput, setSearchInput] = useState("");
  const [immutableInput, setImmutableInput] = useState("all");
  const [diplomaIdInput, setDiplomaIdInput] = useState("");
  const [sortByInput, setSortByInput] = useState("createdAt");
  const [sortOrderInput, setSortOrderInput] = useState("desc");

  const [search, setSearch] = useState("");
  const [immutable, setImmutable] = useState("all");
  const [diplomaId, setDiplomaId] = useState("");
  const [sortBy, setSortBy] = useState("createdAt");
  const [sortOrder, setSortOrder] = useState("desc");

  const [retryCount, setRetryCount] = useState(0);

  // Fetch diplomas for the filter dropdown
  useEffect(() => {
    let cancelled = false;

    async function loadDiplomas() {
      try {
        const response = await fetch("/api/diplomas?page=1&limit=100", {
          method: "GET",
          cache: "no-store",
        });

        const data: DiplomasResponse = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Failed to load diplomas.");
        }

        if (!cancelled && data?.payload?.data) {
          setDiplomas(data.payload.data);
        }
      } catch (err) {
        if (!cancelled) {
          console.error("Load diplomas error:", err);
        }
      }
    }

    void loadDiplomas();

    return () => {
      cancelled = true;
    };
  }, []);

  // Fetch exams whenever filters or pagination change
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

        if (search) {
          params.set("search", search);
        }

        if (immutable !== "all") {
          params.set("immutable", immutable);
        }

        if (diplomaId) {
          params.set("diplomaId", diplomaId);
        }

        const response = await fetch(`/api/exams?${params.toString()}`, {
          method: "GET",
          cache: "no-store",
        });

        const data: ExamsResponse = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Failed to load exams.");
        }

        if (!data?.payload?.data) {
          throw new Error("Invalid exams response.");
        }

        if (!cancelled) {
          setExams(data.payload.data);
          setTotalPages(data.payload.metadata.totalPages);
          setTotal(data.payload.metadata.total);
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error ? err.message : "Something went wrong."
          );
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    }

    void loadExams();

    return () => {
      cancelled = true;
    };
  }, [page, search, immutable, diplomaId, sortBy, sortOrder, retryCount]);

  const handleRetry = () => {
    setIsLoading(true);
    setRetryCount((previous) => previous + 1);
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

      const data = await response.json().catch(() => null);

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
        err instanceof Error ? err.message : "Something went wrong."
      );
    } finally {
      setUpdatingExamId(null);
    }
  };

  const handleApplyFilters = () => {
    setIsLoading(true);
    setPage(1);
    setSearch(searchInput.trim());
    setImmutable(immutableInput);
    setDiplomaId(diplomaIdInput);
    setSortBy(sortByInput);
    setSortOrder(sortOrderInput);
  };

  const handleClearFilters = () => {
    setIsLoading(true);

    setSearchInput("");
    setImmutableInput("all");
    setDiplomaIdInput("");
    setSortByInput("createdAt");
    setSortOrderInput("desc");

    setSearch("");
    setImmutable("all");
    setDiplomaId("");
    setSortBy("createdAt");
    setSortOrder("desc");
    setPage(1);
  };

  const handlePageChange = (newPage: number) => {
    setIsLoading(true);
    setPage(newPage);
  };

  const startItem = total === 0 ? 0 : (page - 1) * 12 + 1;
  const endItem = Math.min(page * 12, total);

  return (
    <div className="min-h-screen text-[#172033]">
      {/* Page Header */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="font-mono text-xs text-[#2049C7]">
            Exams
          </p>

          <h1 className="mt-2 text-2xl font-extrabold">
            Exams
          </h1>
        </div>
      </div>

      {/* Pagination Header */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <p className="font-mono text-xs text-[#172033]">
          {startItem} - {endItem} of {total}
        </p>

        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={page <= 1 || isLoading}
            onClick={() => handlePageChange(page - 1)}
            className="h-9 w-9 border-2 border-[#172033] bg-white text-lg font-bold shadow-[2px_2px_0_#172033] disabled:opacity-40"
          >
            ‹
          </button>

          <span className="border-2 border-[#172033] bg-white px-4 py-2 font-mono text-xs">
            Page {page} of {totalPages}
          </span>

          <button
            type="button"
            disabled={page >= totalPages || isLoading}
            onClick={() => handlePageChange(page + 1)}
            className="h-9 w-9 border-2 border-[#172033] bg-white text-lg font-bold shadow-[2px_2px_0_#172033] disabled:opacity-40"
          >
            ›
          </button>
        </div>
      </div>

      {/* Search & Filters */}
      <section className="mb-6 border-2 border-[#172033] bg-white shadow-[4px_4px_0_#172033]">
        <div className="flex items-center justify-between bg-[#2049C7] px-4 py-3 text-white">
          <h2 className="text-sm font-bold">
            Search & Filters
          </h2>

          <button
            type="button"
            onClick={() => setShowFilters((previous) => !previous)}
            className="text-xs font-semibold hover:text-[#FFD84A]"
          >
            {showFilters ? "× Hide" : "+ Show"}
          </button>
        </div>

        {showFilters && (
          <div className="grid gap-4 p-4 md:grid-cols-2">
            <div className="md:col-span-2">
              <label className="mb-2 block text-xs font-bold">
                Search by title
              </label>

              <input
                type="text"
                value={searchInput}
                onChange={(event) => setSearchInput(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "Enter") {
                    handleApplyFilters();
                  }
                }}
                placeholder="Search by title..."
                maxLength={200}
                className="w-full border-2 border-[#172033] bg-white px-3 py-3 text-sm outline-none focus:border-[#2049C7]"
              />
            </div>

            <div>
              <label className="mb-2 block text-xs font-bold">
                Diploma
              </label>

              <select
                value={diplomaIdInput}
                onChange={(event) => setDiplomaIdInput(event.target.value)}
                className="w-full border-2 border-[#172033] bg-white px-3 py-3 text-sm outline-none focus:border-[#2049C7]"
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
              <label className="mb-2 block text-xs font-bold">
                Immutability
              </label>

              <select
                value={immutableInput}
                onChange={(event) => setImmutableInput(event.target.value)}
                className="w-full border-2 border-[#172033] bg-white px-3 py-3 text-sm outline-none focus:border-[#2049C7]"
              >
                <option value="all">All</option>
                <option value="true">Immutable</option>
                <option value="false">Not Immutable</option>
              </select>
            </div>

            <div>
              <label className="mb-2 block text-xs font-bold">
                Sort
              </label>

              <div className="flex gap-2">
                <select
                  value={sortByInput}
                  onChange={(event) => setSortByInput(event.target.value)}
                  className="min-w-0 flex-1 border-2 border-[#172033] bg-white px-2 py-3 text-sm"
                >
                  <option value="createdAt">Created Date</option>
                  <option value="title">Title</option>
                  <option value="questions">Questions Count</option>
                </select>

                <select
                  value={sortOrderInput}
                  onChange={(event) => setSortOrderInput(event.target.value)}
                  className="min-w-0 flex-1 border-2 border-[#172033] bg-white px-2 py-3 text-sm"
                >
                  <option value="desc">Descending</option>
                  <option value="asc">Ascending</option>
                </select>
              </div>
            </div>

            <div className="flex items-center justify-end gap-4 md:col-span-2">
              <button
                type="button"
                onClick={handleClearFilters}
                className="text-xs font-bold underline"
              >
                Clear
              </button>

              <button
                type="button"
                onClick={handleApplyFilters}
                className="border-2 border-[#172033] bg-[#FFD84A] px-7 py-2.5 text-xs font-extrabold shadow-[3px_3px_0_#172033] hover:bg-yellow-300"
              >
                Apply
              </button>
            </div>
          </div>
        )}
      </section>

      {/* Error */}
      {error && (
        <div className="mb-5 border-2 border-red-500 bg-red-50 p-4 text-sm font-semibold text-red-600">
          {error}

          <button
            type="button"
            onClick={handleRetry}
            className="ml-3 underline"
          >
            Retry
          </button>
        </div>
      )}

      {/* Exams Table */}
      <section className="overflow-hidden border-2 border-[#172033] bg-white shadow-[4px_4px_0_#172033]">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[950px] table-fixed">
            <thead>
              <tr className="bg-[#2049C7] text-left text-xs font-bold text-white">
                <th className="w-[100px] px-4 py-4">Image</th>
                <th className="w-[22%] px-4 py-4">Title</th>
                <th className="w-[20%] px-4 py-4">Diploma</th>
                <th className="w-[110px] px-4 py-4 text-center">
                  Questions
                </th>
                <th className="w-[110px] px-4 py-4 text-center">
                  Duration
                </th>
                <th className="w-[150px] px-4 py-4 text-center">
                  Action
                </th>
              </tr>
            </thead>

            <tbody>
              {isLoading ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-4 py-16 text-center text-sm font-semibold text-[#2049C7]"
                  >
                    Loading exams...
                  </td>
                </tr>
              ) : exams.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-4 py-16 text-center text-sm text-gray-500"
                  >
                    No exams found.
                  </td>
                </tr>
              ) : (
                exams.map((exam) => (
                  <tr
                    key={exam.id}
                    className="border-b border-dashed border-gray-300 last:border-0 hover:bg-[#F7F8FC]"
                  >
                    <td className="px-3 py-3">
                      {exam.image ? (
                        <div className="relative h-14 w-14 border border-[#172033]">
                          <Image
                            src={exam.image}
                            alt={exam.title}
                            fill
                            unoptimized
                            sizes="56px"
                            className="object-cover"
                          />
                        </div>
                      ) : (
                        <div className="flex h-14 w-14 items-center justify-center border border-[#172033] bg-[#EFF4FF] text-xs">
                          No image
                        </div>
                      )}
                    </td>

                    <td className="px-4 py-3">
                      <p className="truncate text-sm font-bold">
                        {exam.title}
                      </p>

                      <span
                        className={`mt-1 inline-block text-[10px] font-bold ${
                          exam.immutable
                            ? "text-[#2049C7]"
                            : "text-gray-500"
                        }`}
                      >
                        {exam.immutable ? "Immutable" : "Not Immutable"}
                      </span>

                      <p className="mt-1 line-clamp-2 text-xs text-gray-500">
                        {exam.description}
                      </p>
                    </td>

                    <td className="px-4 py-3">
                      <p className="line-clamp-2 text-xs font-semibold text-gray-600">
                        {exam.diploma?.title || "Unknown Diploma"}
                      </p>
                    </td>

                    <td className="px-4 py-3 text-center text-sm font-bold">
                      {exam.questionsCount}
                    </td>

                    <td className="px-4 py-3 text-center text-xs font-semibold">
                      {exam.duration} min
                    </td>

                    <td className="px-3 py-3">
                      <div className="flex items-center justify-center">
                        <button
                          type="button"
                          onClick={() => handleToggleImmutable(exam)}
                          disabled={updatingExamId === exam.id}
                          title={
                            exam.immutable
                              ? "Remove Immutable"
                              : "Make Immutable"
                          }
                          className={`border-2 border-[#172033] px-3 py-2 text-[10px] font-bold shadow-[2px_2px_0_#172033] disabled:cursor-not-allowed disabled:opacity-50 ${
                            exam.immutable
                              ? "bg-gray-200 hover:bg-gray-300"
                              : "bg-[#75D8AA] hover:bg-green-300"
                          }`}
                        >
                          {updatingExamId === exam.id
                            ? "..."
                            : exam.immutable
                              ? "Unlock"
                              : "Lock"}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
