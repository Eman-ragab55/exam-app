
"use client";

import Image from "next/image";
import { useEffect, useState } from "react";

interface User {
  id: string;
  username: string;
  email: string;
  phone: string;
  firstName: string;
  lastName: string;
  profilePhoto: string | null;
  emailVerified: boolean;
  phoneVerified: boolean;
  role: "USER" | "ADMIN" | "SUPER_ADMIN";
  immutable: boolean;
  createdAt: string;
  updatedAt: string;
}

interface UsersResponse {
  message?: string;
  payload?: {
    data?: User[];
    metadata?: {
      total?: number;
      totalPages?: number;
    };
  };
}

export default function AdminUsersPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);

  const [showFilters, setShowFilters] = useState(false);

  const [searchInput, setSearchInput] = useState("");
  const [roleInput, setRoleInput] = useState("");
  const [immutableInput, setImmutableInput] = useState("");
  const [sortByInput, setSortByInput] = useState("createdAt");
  const [sortOrderInput, setSortOrderInput] = useState("desc");

  const [search, setSearch] = useState("");
  const [role, setRole] = useState("");
  const [immutable, setImmutable] = useState("");
  const [sortBy, setSortBy] = useState("createdAt");
  const [sortOrder, setSortOrder] = useState("desc");

  useEffect(() => {
    let cancelled = false;

    async function loadUsers() {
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

        if (role) {
          params.set("role", role);
        }

        if (immutable !== "") {
          params.set("immutable", immutable);
        }

        const response = await fetch(
          `/api/admin/users?${params.toString()}`,
          {
            cache: "no-store",
          }
        );

        const data: UsersResponse = await response.json();

        if (!response.ok) {
          throw new Error(
            data.message || "Failed to fetch users."
          );
        }

        if (cancelled) return;

        setUsers(data.payload?.data || []);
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

    void loadUsers();

    return () => {
      cancelled = true;
    };
  }, [page, search, role, immutable, sortBy, sortOrder]);

  const handleApplyFilters = () => {
    setLoading(true);
    setSearch(searchInput);
    setRole(roleInput);
    setImmutable(immutableInput);
    setSortBy(sortByInput);
    setSortOrder(sortOrderInput);
    setPage(1);
  };

  const handleResetFilters = () => {
    setLoading(true);

    setSearchInput("");
    setRoleInput("");
    setImmutableInput("");
    setSortByInput("createdAt");
    setSortOrderInput("desc");

    setSearch("");
    setRole("");
    setImmutable("");
    setSortBy("createdAt");
    setSortOrder("desc");
    setPage(1);
  };

  const formatDate = (date: string) => {
    if (!date) return "—";

    return new Date(date).toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const getFullName = (user: User) => {
    return (
      `${user.firstName || ""} ${user.lastName || ""}`.trim() ||
      user.username
    );
  };

  return (
    <div className="mx-auto w-full max-w-7xl">
      {/* Breadcrumb */}
      <p className="mb-6 text-sm font-medium text-[#172033]">
        <span className="text-gray-500">Admin</span>
        <span className="mx-2 text-gray-400">/</span>
        <span>Users</span>
      </p>

      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-[#172033]">
          Users
        </h1>

        <p className="mt-2 text-sm text-gray-500">
          Manage and view all registered users.
        </p>
      </div>

      {/* Search and Filters */}
      <section className="mb-6 rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
        <div className="flex flex-wrap items-center gap-3">
          <div className="min-w-0 flex-1">
            <input
              type="text"
              value={searchInput}
              onChange={(event) =>
                setSearchInput(event.target.value)
              }
              onKeyDown={(event) => {
                if (event.key === "Enter") {
                  handleApplyFilters();
                }
              }}
              placeholder="Search by name, username, or email..."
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
                Role
              </label>

              <select
                value={roleInput}
                onChange={(event) =>
                  setRoleInput(event.target.value)
                }
                className="w-full rounded-lg border border-gray-300 bg-white px-3 py-3 text-sm text-[#172033] outline-none focus:border-[#2049C7]"
              >
                <option value="">All Roles</option>
                <option value="USER">User</option>
                <option value="ADMIN">Admin</option>
                <option value="SUPER_ADMIN">Super Admin</option>
              </select>
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-[#172033]">
                Immutable
              </label>

              <select
                value={immutableInput}
                onChange={(event) =>
                  setImmutableInput(event.target.value)
                }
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
                onChange={(event) =>
                  setSortByInput(event.target.value)
                }
                className="w-full rounded-lg border border-gray-300 bg-white px-3 py-3 text-sm text-[#172033] outline-none focus:border-[#2049C7]"
              >
                <option value="createdAt">Created Date</option>
                <option value="username">Username</option>
                <option value="email">Email</option>
                <option value="role">Role</option>
              </select>
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-[#172033]">
                Sort Order
              </label>

              <select
                value={sortOrderInput}
                onChange={(event) =>
                  setSortOrderInput(event.target.value)
                }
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

      {/* Users Table */}
      <section className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-100 px-6 py-5">
          <h2 className="text-lg font-bold text-[#172033]">
            All Users
          </h2>

          <p className="text-sm text-gray-500">
            Total: {total} users
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[1050px] text-left">
            <thead className="bg-[#F7F8FC]">
              <tr className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                <th className="px-6 py-4">User</th>
                <th className="px-6 py-4">Username</th>
                <th className="px-6 py-4">Email</th>
                <th className="px-6 py-4">Phone</th>
                <th className="px-6 py-4">Role</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4">Created At</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100">
              {loading ? (
                <tr>
                  <td
                    colSpan={7}
                    className="px-6 py-12 text-center text-sm text-gray-500"
                  >
                    Loading users...
                  </td>
                </tr>
              ) : users.length === 0 ? (
                <tr>
                  <td
                    colSpan={7}
                    className="px-6 py-12 text-center text-sm text-gray-500"
                  >
                    No users found.
                  </td>
                </tr>
              ) : (
                users.map((user) => (
                  <tr
                    key={user.id}
                    className="transition hover:bg-gray-50"
                  >
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        {user.profilePhoto ? (
                          <Image
                            src={user.profilePhoto}
                            alt={getFullName(user)}
                            width={40}
                            height={40}
                            unoptimized
                            className="h-10 w-10 rounded-full border border-gray-200 object-cover"
                          />
                        ) : (
                          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#EFF4FF] text-sm font-bold text-[#2049C7]">
                            {getFullName(user)
                              .charAt(0)
                              .toUpperCase()}
                          </div>
                        )}

                        <div className="min-w-0">
                          <p className="font-semibold text-[#172033]">
                            {getFullName(user)}
                          </p>

                          {user.immutable && (
                            <span className="mt-1 inline-block rounded-full bg-red-50 px-2 py-1 text-xs font-medium text-red-600">
                              Locked
                            </span>
                          )}
                        </div>
                      </div>
                    </td>

                    <td className="px-6 py-4 text-sm text-gray-600">
                      {user.username}
                    </td>

                    <td className="px-6 py-4 text-sm text-gray-600">
                      <div>
                        <p>{user.email}</p>
                        <p className="mt-1 text-xs text-gray-400">
                          {user.emailVerified
                            ? "Verified"
                            : "Not verified"}
                        </p>
                      </div>
                    </td>

                    <td className="px-6 py-4 text-sm text-gray-600">
                      {user.phone || "—"}
                    </td>

                    <td className="px-6 py-4">
                      <span
                        className={`inline-block rounded-full px-3 py-1 text-xs font-semibold ${
                          user.role === "SUPER_ADMIN"
                            ? "bg-purple-50 text-purple-700"
                            : user.role === "ADMIN"
                              ? "bg-blue-50 text-blue-700"
                              : "bg-gray-100 text-gray-600"
                        }`}
                      >
                        {user.role.replace("_", " ")}
                      </span>
                    </td>

                    <td className="px-6 py-4">
                      <span
                        className={`inline-block rounded-full px-3 py-1 text-xs font-semibold ${
                          user.immutable
                            ? "bg-red-50 text-red-600"
                            : "bg-green-50 text-green-700"
                        }`}
                      >
                        {user.immutable ? "Locked" : "Active"}
                      </span>
                    </td>

                    <td className="px-6 py-4 text-sm text-gray-600">
                      {formatDate(user.createdAt)}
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
