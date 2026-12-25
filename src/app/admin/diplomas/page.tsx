"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";

interface Diploma {
  id: string;
  title: string;
  description: string;
  image: string;
  immutable: boolean;
  createdAt: string;
  updatedAt: string;
}

interface PaginationMetadata {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

const PAGE_LIMIT = 20;

export default function AdminDiplomasPage() {
  const [diplomas, setDiplomas] = useState<Diploma[]>([]);

  const [metadata, setMetadata] = useState<PaginationMetadata>({
    page: 1,
    limit: PAGE_LIMIT,
    total: 0,
    totalPages: 1,
  });

  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [immutableFilter, setImmutableFilter] = useState("all");
  const [sortOrder, setSortOrder] = useState("desc");

  const [filtersVisible, setFiltersVisible] = useState(true);
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  const fetchDiplomas = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const params = new URLSearchParams({
        page: String(metadata.page),
        limit: String(PAGE_LIMIT),
        sortBy: "createdAt",
        sortOrder,
      });

      if (search.trim()) {
        params.set("search", search.trim());
      }

      if (immutableFilter !== "all") {
        params.set("immutable", immutableFilter);
      }

      const response = await fetch(`/api/diplomas?${params.toString()}`, {
        method: "GET",
        cache: "no-store",
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result?.message || "Failed to load diplomas.");
      }

      // Supports the API response whether the list is inside payload.data
      // or returned directly inside payload.
      const payload = result?.payload ?? result;

      const diplomaList: Diploma[] = Array.isArray(payload)
        ? payload
        : Array.isArray(payload?.data)
          ? payload.data
          : Array.isArray(payload?.diplomas)
            ? payload.diplomas
            : [];

      const pagination =
        payload?.metadata ??
        payload?.pagination ??
        payload?.meta ??
        {};

      setDiplomas(diplomaList);

      setMetadata((previous) => ({
        ...previous,
        page: Number(pagination?.page ?? metadata.page),
        limit: Number(pagination?.limit ?? PAGE_LIMIT),
        total: Number(
          pagination?.total ??
            pagination?.totalItems ??
            diplomaList.length
        ),
        totalPages: Number(
          pagination?.totalPages ??
            Math.max(
              1,
              Math.ceil(
                Number(pagination?.total ?? diplomaList.length) /
                  PAGE_LIMIT
              )
            )
        ),
      }));
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong."
      );
      setDiplomas([]);
    } finally {
      setLoading(false);
    }
  }, [metadata.page, search, immutableFilter, sortOrder]);

  useEffect(() => {
    fetchDiplomas();
  }, [fetchDiplomas]);

  function handleApplyFilters() {
    setMetadata((previous) => ({ ...previous, page: 1 }));
    setSearch(searchInput.trim());
  }

  function handleClearFilters() {
    setSearchInput("");
    setSearch("");
    setImmutableFilter("all");
    setSortOrder("desc");
    setMetadata((previous) => ({ ...previous, page: 1 }));
  }

  function handleSort() {
    setSortOrder((previous) => (previous === "desc" ? "asc" : "desc"));
    setMetadata((previous) => ({ ...previous, page: 1 }));
  }

  function handlePageChange(page: number) {
    if (page < 1 || page > metadata.totalPages) return;

    setMetadata((previous) => ({ ...previous, page }));
    setOpenMenuId(null);
  }

  async function handleDelete(diploma: Diploma) {
    setOpenMenuId(null);

    const confirmed = window.confirm(
      `Are you sure you want to delete "${diploma.title}"?`
    );

    if (!confirmed) return;

    setActionLoading(diploma.id);

    try {
      const response = await fetch(`/api/diplomas/${diploma.id}`, {
        method: "DELETE",
      });

      const result = await response.json().catch(() => null);

      if (!response.ok) {
        throw new Error(result?.message || "Failed to delete diploma.");
      }

      await fetchDiplomas();
    } catch (err) {
      alert(
        err instanceof Error ? err.message : "Something went wrong."
      );
    } finally {
      setActionLoading(null);
    }
  }

  const firstItem =
    metadata.total === 0
      ? 0
      : (metadata.page - 1) * PAGE_LIMIT + 1;

  const lastItem = Math.min(
    metadata.page * PAGE_LIMIT,
    metadata.total
  );

  return (
    <main className="min-h-screen bg-[#F4F6FC] px-4 py-6 md:px-7 md:py-8">
      <div className="mx-auto max-w-[1500px]">
        {/* Page Header */}
        <div className="mb-5 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="mb-1 text-xs font-medium text-[#155DFC]">
              Admin / Diplomas
            </p>

            <h1 className="text-2xl font-bold text-[#172033]">
              Diplomas
            </h1>
          </div>

          <div className="flex items-center gap-4">
            <p className="hidden text-sm text-[#4B5563] md:block">
              {firstItem} - {lastItem} of {metadata.total}
            </p>

            <Link
              href="/admin/diplomas/new"
              className="flex h-10 items-center gap-2 border-2 border-[#172033] bg-[#16B86A] px-4 text-sm font-bold text-white shadow-[3px_3px_0_#172033] transition hover:bg-[#12A85F] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none"
            >
              <span className="text-lg leading-none">+</span>
              Create New Diploma
            </Link>
          </div>
        </div>

        {/* Search & Filters */}
        <section className="mb-6 border-2 border-[#172033] bg-white shadow-[4px_4px_0_#172033]">
          <div className="flex items-center justify-between border-b-2 border-[#172033] bg-[#2049C7] px-4 py-3 text-white">
            <h2 className="text-sm font-bold tracking-wide">
              ☷ Search & Filters
            </h2>

            <button
              type="button"
              onClick={() => setFiltersVisible((previous) => !previous)}
              className="text-xs font-semibold text-white hover:underline"
            >
              {filtersVisible ? "× Hide" : "+ Show"}
            </button>
          </div>

          {filtersVisible && (
            <div className="p-4 md:p-5">
              <div className="mb-4">
                <label className="sr-only" htmlFor="diploma-search">
                  Search by title
                </label>

                <div className="flex h-11 items-center border-2 border-[#172033] px-3">
                  <input
                    id="diploma-search"
                    type="text"
                    value={searchInput}
                    onChange={(event) =>
                      setSearchInput(event.target.value)
                    }
                    onKeyDown={(event) => {
                      if (event.key === "Enter") handleApplyFilters();
                    }}
                    placeholder="Search by title"
                    className="h-full min-w-0 flex-1 bg-transparent text-sm text-[#172033] outline-none placeholder:text-[#6B7280]"
                  />

                  <span className="text-lg text-[#172033]">⌕</span>
                </div>
              </div>

              <div className="flex flex-col gap-4 md:flex-row">
                <div className="w-full md:max-w-[300px]">
                  <label className="sr-only" htmlFor="immutable-filter">
                    Immutability
                  </label>

                  <select
                    id="immutable-filter"
                    value={immutableFilter}
                    onChange={(event) =>
                      setImmutableFilter(event.target.value)
                    }
                    className="h-11 w-full border-2 border-[#172033] bg-white px-3 text-sm text-[#172033] outline-none focus:border-[#2049C7]"
                  >
                    <option value="all">Immutability</option>
                    <option value="true">Immutable</option>
                    <option value="false">Not Immutable</option>
                  </select>
                </div>
              </div>

              <div className="mt-5 flex items-center justify-end gap-5">
                <button
                  type="button"
                  onClick={handleClearFilters}
                  className="text-sm font-semibold text-[#172033] underline underline-offset-2 hover:text-[#2049C7]"
                >
                  Clear
                </button>

                <button
                  type="button"
                  onClick={handleApplyFilters}
                  className="h-10 border-2 border-[#172033] bg-[#FFD84A] px-6 text-sm font-bold text-[#172033] shadow-[3px_3px_0_#172033] transition hover:bg-[#F5CA31] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none"
                >
                  Apply
                </button>
              </div>
            </div>
          )}
        </section>

        {/* Diplomas Table */}
        <section className="overflow-visible border-2 border-[#172033] bg-white shadow-[4px_4px_0_#172033]">
          <div className="flex items-center justify-between border-b-2 border-[#172033] bg-[#2049C7] px-4 py-3 text-white">
            <h2 className="text-sm font-bold">Diploma List</h2>

            <p className="text-xs font-medium md:hidden">
              {firstItem} - {lastItem} of {metadata.total}
            </p>
          </div>

          {error && (
            <div className="m-4 border border-red-300 bg-red-50 p-3 text-sm text-red-700">
              {error}
            </div>
          )}

          <div className="overflow-x-auto">
            <table className="w-full min-w-[750px] border-collapse text-left">
              <thead>
                <tr className="border-b-2 border-[#172033] bg-[#2049C7] text-white">
                  <th className="w-[110px] px-4 py-3 text-xs font-bold">
                    Image
                  </th>

                  <th className="w-[240px] px-4 py-3 text-xs font-bold">
                    Title
                  </th>

                  <th className="px-4 py-3 text-xs font-bold">
                    Description
                  </th>

                  <th className="w-[100px] px-4 py-3 text-center">
                    <button
                      type="button"
                      onClick={handleSort}
                      className="inline-flex items-center gap-1 text-xs font-bold hover:text-[#FFD84A]"
                      title="Sort by creation date"
                    >
                      Sort
                      <span>{sortOrder === "desc" ? "↓" : "↑"}</span>
                    </button>
                  </th>

                  <th className="w-[75px] px-4 py-3 text-center text-xs font-bold">
                    Action
                  </th>
                </tr>
              </thead>

              <tbody>
                {loading ? (
                  <tr>
                    <td
                      colSpan={5}
                      className="px-4 py-14 text-center text-sm text-[#4B5563]"
                    >
                      Loading diplomas...
                    </td>
                  </tr>
                ) : diplomas.length === 0 ? (
                  <tr>
                    <td
                      colSpan={5}
                      className="px-4 py-14 text-center text-sm text-[#4B5563]"
                    >
                      No diplomas found.
                    </td>
                  </tr>
                ) : (
                  diplomas.map((diploma) => (
                    <tr
                      key={diploma.id}
                      className="border-b border-dashed border-[#9CA3AF] last:border-b-0 hover:bg-[#F5F7FF]"
                    >
                      <td className="px-4 py-3">
                        <div className="relative h-12 w-14 overflow-hidden border border-[#172033] bg-[#F3F4F6]">
                          {diploma.image ? (
                            <Image
                              src={diploma.image}
                              alt={diploma.title}
                              fill
                              unoptimized
                              className="object-cover"
                            />
                          ) : (
                            <div className="flex h-full items-center justify-center text-[10px] text-[#6B7280]">
                              No image
                            </div>
                          )}
                        </div>
                      </td>

                      <td className="px-4 py-3">
                        <p className="max-w-[260px] truncate text-sm font-bold text-[#172033]">
                          {diploma.title}
                        </p>
                      </td>

                      <td className="px-4 py-3">
                        <p className="line-clamp-2 max-w-[500px] text-xs leading-5 text-[#4B5563]">
                          {diploma.description || "—"}
                        </p>
                      </td>

                      <td className="px-4 py-3 text-center">
                        <span className="text-xs text-[#4B5563]">
                          {diploma.createdAt
                            ? new Date(
                                diploma.createdAt
                              ).toLocaleDateString()
                            : "—"}
                        </span>
                      </td>

                      <td className="relative px-4 py-3 text-center">
                        <button
                          type="button"
                          aria-label={`Actions for ${diploma.title}`}
                          aria-expanded={openMenuId === diploma.id}
                          onClick={() =>
                            setOpenMenuId((previous) =>
                              previous === diploma.id
                                ? null
                                : diploma.id
                            )
                          }
                          className="inline-flex h-8 w-9 items-center justify-center border-2 border-[#172033] bg-white text-lg font-bold leading-none text-[#172033] shadow-[2px_2px_0_#172033] transition hover:bg-[#FFD84A] active:translate-x-[1px] active:translate-y-[1px] active:shadow-none"
                        >
                          ...
                        </button>

                        {openMenuId === diploma.id && (
                          <div className="absolute right-10 top-1/2 z-30 w-36 -translate-y-1/2 border-2 border-[#172033] bg-white py-1 text-left shadow-[3px_3px_0_#172033]">
                            <Link
                              href={`/admin/diplomas/${diploma.id}`}
                              onClick={() => setOpenMenuId(null)}
                              className="block px-4 py-2.5 text-sm font-semibold text-[#172033] hover:bg-[#EAF2FF]"
                            >
                              View
                            </Link>

                            <Link
                              href={`/admin/diplomas/${diploma.id}/edit`}
                              onClick={() => setOpenMenuId(null)}
                              className="block border-t border-[#E5E7EB] px-4 py-2.5 text-sm font-semibold text-[#172033] hover:bg-[#EAF2FF]"
                            >
                              Edit
                            </Link>

                            <button
                              type="button"
                              disabled={actionLoading === diploma.id}
                              onClick={() => handleDelete(diploma)}
                              className="block w-full border-t border-[#E5E7EB] px-4 py-2.5 text-left text-sm font-semibold text-[#DC2626] hover:bg-[#FEF2F2] disabled:opacity-50"
                            >
                              {actionLoading === diploma.id
                                ? "Deleting..."
                                : "Delete"}
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          <div className="flex flex-col items-center justify-between gap-3 border-t-2 border-[#172033] bg-white px-4 py-4 sm:flex-row">
            <p className="text-xs font-medium text-[#4B5563]">
              Showing {firstItem} - {lastItem} of {metadata.total}
            </p>

            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={metadata.page <= 1 || loading}
                onClick={() => handlePageChange(metadata.page - 1)}
                className="h-9 border-2 border-[#172033] bg-white px-3 text-sm font-semibold text-[#172033] shadow-[2px_2px_0_#172033] hover:bg-[#EAF2FF] disabled:cursor-not-allowed disabled:opacity-40"
              >
                ‹
              </button>

              <span className="min-w-[110px] text-center text-xs font-semibold text-[#172033]">
                Page {metadata.page} of {metadata.totalPages}
              </span>

              <button
                type="button"
                disabled={
                  metadata.page >= metadata.totalPages || loading
                }
                onClick={() => handlePageChange(metadata.page + 1)}
                className="h-9 border-2 border-[#172033] bg-white px-3 text-sm font-semibold text-[#172033] shadow-[2px_2px_0_#172033] hover:bg-[#EAF2FF] disabled:cursor-not-allowed disabled:opacity-40"
              >
                ›
              </button>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}