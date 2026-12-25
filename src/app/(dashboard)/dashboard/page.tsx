
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

interface UserProfile {
  username: string;
  email: string;
  firstName: string;
  lastName: string;
  profilePhoto: string;
}

export default function DashboardPage() {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function getProfile() {
      try {
        const response = await fetch("/api/users/profile", {
          method: "GET",
          cache: "no-store",
        });

        if (!response.ok) {
          throw new Error("Failed to load user profile");
        }

        const data = await response.json();
        setUser(data.user);
      } catch (error) {
        console.error("Dashboard profile error:", error);
      } finally {
        setLoading(false);
      }
    }

    getProfile();
  }, []);

  const fullName = user
    ? `${user.firstName || ""} ${user.lastName || ""}`.trim()
    : "";

  const displayName = fullName || user?.username || "Student";

  return (
    <main className="min-h-screen bg-gray-50 p-8">
      <div className="mx-auto max-w-7xl">
        <h1 className="text-3xl font-bold text-gray-900">
          {loading
            ? "Welcome!"
            : `Welcome, ${displayName}!`}
        </h1>

        <p className="mt-2 text-gray-500">
          Welcome to your Exam App dashboard.
        </p>

        <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-semibold text-gray-800">
              Diplomas
            </h2>

            <p className="mt-2 text-sm text-gray-500">
              Explore available diplomas and start learning.
            </p>

            <Link
              href="/diplomas"
              className="mt-5 inline-block rounded-lg bg-blue-600 px-5 py-2 text-sm font-medium text-white hover:bg-blue-700"
            >
              View Diplomas
            </Link>
          </div>

          <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-semibold text-gray-800">
              Results
            </h2>

            <p className="mt-2 text-sm text-gray-500">
              Check your previous exam results.
            </p>

            <Link
              href="/results"
              className="mt-5 inline-block rounded-lg bg-blue-600 px-5 py-2 text-sm font-medium text-white hover:bg-blue-700"
            >
              View Results
            </Link>
          </div>

          <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-semibold text-gray-800">
              Account Settings
            </h2>

            <p className="mt-2 text-sm text-gray-500">
              Manage your account information.
            </p>

            <Link
              href="/account"
              className="mt-5 inline-block rounded-lg bg-blue-600 px-5 py-2 text-sm font-medium text-white hover:bg-blue-700"
            >
              Manage Account
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}
