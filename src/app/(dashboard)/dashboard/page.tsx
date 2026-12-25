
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

  const cards = [
    {
      title: "Diplomas",
      description: "Explore available diplomas and start learning.",
      button: "View Diplomas",
      href: "/diplomas",
    },
    {
      title: "Results",
      description: "Check your previous exam results.",
      button: "View Results",
      href: "/results",
    },
    {
      title: "Account Settings",
      description: "Manage your account information.",
      button: "Manage Account",
      href: "/account",
    },
  ];

  return (
    <main className="min-h-screen bg-[#F7F8FC] p-6 md:p-8">
      <div className="mx-auto max-w-7xl">
        <h1 className="text-2xl font-bold text-[#1F2937] md:text-3xl">
          {loading ? "Welcome!" : `Welcome, ${displayName}!`}
        </h1>

        <p className="mt-2 text-sm text-[#6B7280] md:text-base">
          Welcome to your Exam App dashboard.
        </p>

        <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {cards.map((card) => (
            <div
              key={card.title}
              className="rounded-xl border border-[#E5E7EB] bg-white p-6 shadow-sm transition-shadow duration-200 hover:shadow-md"
            >
              <h2 className="text-lg font-semibold text-[#1F2937]">
                {card.title}
              </h2>

              <p className="mt-2 text-sm leading-6 text-[#6B7280]">
                {card.description}
              </p>

              <Link
                href={card.href}
                className="mt-5 inline-flex items-center justify-center rounded-lg bg-[#155DFC] px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#124BD1] focus:outline-none focus:ring-2 focus:ring-[#155DFC] focus:ring-offset-2"
              >
                {card.button}
              </Link>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}
