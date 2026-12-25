
"use client";

import { useEffect, useState } from "react";

interface AuditLog {
  id: string;
  createdAt: string;
  actorUserId: string;
  actorUsername: string;
  actorEmail: string;
  actorRole: string;
  category: string;
  action: string;
  entityType: string;
  entityId: string;
  metadata: Record<string, unknown>;
  ipAddress: string;
  userAgent: string;
  httpMethod: string;
  path: string;
}

interface PaginationMetadata {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

interface AuditLogsResponse {
  status: boolean;
  message?: string;
  payload?: {
    data?: AuditLog[];
    metadata?: PaginationMetadata;
  };
}

const DEFAULT_METADATA: PaginationMetadata = {
  page: 1,
  limit: 12,
  total: 0,
  totalPages: 1,
};

export default function AdminAuditLogsPage() {
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [action, setAction] = useState("");
  const [sortBy, setSortBy] = useState("createdAt");
  const [sortOrder, setSortOrder] = useState("desc");
  const [page, setPage] = useState(1);
  const [refreshKey, setRefreshKey] = useState(0);

  const [metadata, setMetadata] =
    useState<PaginationMetadata>(DEFAULT_METADATA);

  useEffect(() => {
    let cancelled = false;

    async function loadLogs() {
      try {
        const params = new URLSearchParams({
          page: String(page),
          limit: "12",
          sortBy,
          sortOrder,
        });

        if (search.trim()) {
          params.set("search", search.trim());
        }

        if (category) {
          params.set("category", category);
        }

        if (action) {
          params.set("action", action);
        }

        const response = await fetch(
          `/api/admin/audit-logs?${params.toString()}`,
          { cache: "no-store" }
        );

        const data: AuditLogsResponse = await response.json();

        if (!response.ok || !data.status) {
          throw new Error(
            data.message || "Failed to load audit logs"
          );
        }

        if (cancelled) return;

        setLogs(data.payload?.data || []);
        setMetadata(data.payload?.metadata || DEFAULT_METADATA);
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
          setLoading(false);
        }
      }
    }

    void loadLogs();

    return () => {
      cancelled = true;
    };
  }, [page, search, category, action, sortBy, sortOrder, refreshKey]);

  function refreshLogs() {
    setLoading(true);
    setError("");
    setRefreshKey((current) => current + 1);
  }

  function resetFilters() {
    setSearch("");
    setCategory("");
    setAction("");
    setSortBy("createdAt");
    setSortOrder("desc");
    setPage(1);
  }

  function formatDate(date: string) {
    return new Date(date).toLocaleString("en-GB", {
      dateStyle: "medium",
      timeStyle: "short",
    });
  }

  function getActionColor(value: string) {
    switch (value) {
      case "CREATE":
        return "bg-green-100 text-green-700";
      case "UPDATE":
        return "bg-blue-100 text-blue-700";
      case "DELETE":
        return "bg-red-100 text-red-700";
      case "SET_IMMUTABLE":
        return "bg-yellow-100 text-yellow-700";
      case "SEED_DATA":
        return "bg-purple-100 text-purple-700";
      default:
        return "bg-gray-100 text-gray-700";
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[#172033]">
            Audit Logs
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Track administrative activities and system changes.
          </p>
        </div>

        <button
          onClick={refreshLogs}
          className="rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-medium text-[#172033] hover:bg-gray-50"
        >
          Refresh
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-gray-100 bg-white p-5">
          <p className="text-sm text-gray-500">Total Activities</p>
          <p className="mt-2 text-2xl font-bold text-[#172033]">
            {metadata.total}
          </p>
        </div>

        <div className="rounded-2xl border border-gray-100 bg-white p-5">
          <p className="text-sm text-gray-500">Current Page</p>
          <p className="mt-2 text-2xl font-bold text-[#2049C7]">
            {metadata.page}
          </p>
        </div>

        <div className="rounded-2xl border border-gray-100 bg-white p-5">
          <p className="text-sm text-gray-500">Total Pages</p>
          <p className="mt-2 text-2xl font-bold text-[#172033]">
            {metadata.totalPages}
          </p>
        </div>

        <div className="rounded-2xl border border-gray-100 bg-white p-5">
          <p className="text-sm text-gray-500">Activities Per Page</p>
          <p className="mt-2 text-2xl font-bold text-[#172033]">
            {metadata.limit}
          </p>
        </div>
      </div>

      <div className="rounded-2xl border border-gray-100 bg-white p-5">
        <div className="mb-5">
          <h2 className="font-semibold text-[#172033]">
            Search & Filters
          </h2>
          <p className="mt-1 text-sm text-gray-500">
            Find activities by actor, category, action, or request path.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
          <div>
            <label className="mb-2 block text-sm font-medium text-[#172033]">
              Search
            </label>
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search activities..."
              className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-[#2049C7]"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-[#172033]">
              Category
            </label>
            <select
              value={category}
              onChange={(e) => {
                setCategory(e.target.value);
                setPage(1);
              }}
              className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-[#2049C7]"
            >
              <option value="">All Categories</option>
              <option value="DIPLOMA">Diploma</option>
              <option value="EXAM">Exam</option>
              <option value="QUESTION">Question</option>
              <option value="USER">User</option>
              <option value="SYSTEM">System</option>
            </select>
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-[#172033]">
              Action
            </label>
            <select
              value={action}
              onChange={(e) => {
                setAction(e.target.value);
                setPage(1);
              }}
              className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-[#2049C7]"
            >
              <option value="">All Actions</option>
              <option value="CREATE">Create</option>
              <option value="UPDATE">Update</option>
              <option value="DELETE">Delete</option>
              <option value="SET_IMMUTABLE">Set Immutable</option>
              <option value="SEED_DATA">Seed Data</option>
            </select>
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-[#172033]">
              Sort By
            </label>
            <select
              value={sortBy}
              onChange={(e) => {
                setSortBy(e.target.value);
                setPage(1);
              }}
              className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-[#2049C7]"
            >
              <option value="createdAt">Date</option>
              <option value="action">Action</option>
              <option value="user">User</option>
              <option value="entity">Entity</option>
            </select>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2">
            <label className="text-sm font-medium text-[#172033]">
              Order:
            </label>
            <select
              value={sortOrder}
              onChange={(e) => {
                setSortOrder(e.target.value);
                setPage(1);
              }}
              className="rounded-xl border border-gray-200 bg-white px-3 py-2 text-sm outline-none focus:border-[#2049C7]"
            >
              <option value="desc">Newest First</option>
              <option value="asc">Oldest First</option>
            </select>
          </div>

          <button
            onClick={resetFilters}
            className="rounded-xl border border-gray-200 px-4 py-2 text-sm font-medium text-gray-600 hover:bg-gray-50"
          >
            Reset Filters
          </button>
        </div>
      </div>

      <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white">
        <div className="border-b border-gray-100 px-5 py-4">
          <h2 className="font-semibold text-[#172033]">
            Activity History
          </h2>
        </div>

        {loading ? (
          <div className="p-10 text-center text-sm text-gray-500">
            Loading audit logs...
          </div>
        ) : error ? (
          <div className="p-10 text-center">
            <p className="text-sm text-red-600">{error}</p>
            <button
              onClick={refreshLogs}
              className="mt-4 rounded-xl bg-[#2049C7] px-5 py-2.5 text-sm font-medium text-white"
            >
              Try Again
            </button>
          </div>
        ) : logs.length === 0 ? (
          <div className="p-10 text-center text-sm text-gray-500">
            No audit logs found.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[1100px] text-left">
              <thead className="bg-[#F7F8FC]">
                <tr className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                  <th className="px-5 py-4">Administrator</th>
                  <th className="px-5 py-4">Action</th>
                  <th className="px-5 py-4">Category</th>
                  <th className="px-5 py-4">Entity</th>
                  <th className="px-5 py-4">Request</th>
                  <th className="px-5 py-4">Date</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100">
                {logs.map((log) => (
                  <tr key={log.id} className="text-sm hover:bg-gray-50">
                    <td className="px-5 py-4">
                      <p className="font-semibold text-[#172033]">
                        {log.actorUsername || "Unknown"}
                      </p>
                      <p className="mt-1 text-xs text-gray-500">
                        {log.actorEmail || "-"}
                      </p>
                      <span className="mt-1 inline-block text-xs text-[#2049C7]">
                        {log.actorRole || "-"}
                      </span>
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${getActionColor(
                          log.action
                        )}`}
                      >
                        {log.action}
                      </span>
                    </td>

                    <td className="px-5 py-4">
                      <span className="rounded-lg bg-gray-100 px-3 py-1 text-xs font-medium text-gray-700">
                        {log.category}
                      </span>
                    </td>

                    <td className="px-5 py-4">
                      <p className="font-medium text-[#172033]">
                        {log.entityType || "-"}
                      </p>
                      <p className="mt-1 max-w-[180px] truncate text-xs text-gray-500">
                        {log.entityId || "-"}
                      </p>
                    </td>

                    <td className="px-5 py-4">
                      <p className="font-semibold text-[#172033]">
                        {log.httpMethod || "-"}
                      </p>
                      <p className="mt-1 max-w-[220px] truncate text-xs text-gray-500">
                        {log.path || "-"}
                      </p>
                    </td>

                    <td className="whitespace-nowrap px-5 py-4 text-xs text-gray-600">
                      {formatDate(log.createdAt)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {!loading && !error && (
          <div className="flex flex-col gap-3 border-t border-gray-100 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-gray-500">
              Showing {logs.length} of {metadata.total} activities
            </p>

            <div className="flex items-center gap-2">
              <button
                disabled={page <= 1}
                onClick={() => {
                  setLoading(true);
                  setPage((current) => current - 1);
                }}
                className="rounded-xl border border-gray-200 px-4 py-2 text-sm font-medium text-[#172033] disabled:cursor-not-allowed disabled:opacity-40"
              >
                Previous
              </button>

              <span className="px-2 text-sm text-gray-600">
                {page} / {metadata.totalPages}
              </span>

              <button
                disabled={page >= metadata.totalPages}
                onClick={() => {
                  setLoading(true);
                  setPage((current) => current + 1);
                }}
                className="rounded-xl border border-gray-200 px-4 py-2 text-sm font-medium text-[#172033] disabled:cursor-not-allowed disabled:opacity-40"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
