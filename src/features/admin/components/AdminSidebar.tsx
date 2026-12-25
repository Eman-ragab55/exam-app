"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

interface UserProfile {
  id: string;
  username: string;
  email: string;
  firstName: string;
  lastName: string;
  profilePhoto: string;
  role: string;
}

const navigationLinks = [
  { label: "Diplomas", href: "/admin/diplomas" },
  { label: "Exams", href: "/admin/exams" },
  { label: "Account Settings", href: "/admin/account" },
  { label: "Audit Logs", href: "/admin/audit-logs" },
  { label: "Users", href: "/admin/users" },
];

export default function AdminSidebar() {
  const pathname = usePathname();
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function getProfile() {
      try {
        const response = await fetch("/api/users/profile", {
          cache: "no-store",
        });

        if (!response.ok) throw new Error("Failed to load profile");

        const data = await response.json();
        setUser(data?.payload?.user || data?.user || null);
      } catch (error) {
        console.error("Admin profile error:", error);
      } finally {
        setLoading(false);
      }
    }

    getProfile();
  }, []);

  const fullName = user
    ? `${user.firstName || ""} ${user.lastName || ""}`.trim()
    : "";

  const displayName = fullName || user?.username || "Admin";

  return (
    <aside className="flex min-h-screen w-64 shrink-0 flex-col border-r border-[#172131] bg-[#202B3C] px-5 py-7">
      <div className="mb-10 px-2">
        <h1 className="text-2xl font-bold tracking-wide text-[#AEB7C5]">
          ELEVATE
        </h1>
        <p className="mt-1 text-sm font-medium text-white">Exam App</p>
      </div>

      <nav className="flex-1 space-y-2">
        {navigationLinks.map((link) => {
          const isActive =
            pathname === link.href || pathname.startsWith(`${link.href}/`);

          return (
            <Link
              key={link.href}
              href={link.href}
              className={`flex items-center gap-3 rounded-md border px-4 py-3 text-sm font-medium transition-colors ${
                isActive
                  ? "border-[#718096] bg-[#354357] text-white"
                  : "border-transparent text-[#C2CAD5] hover:bg-[#2B394D] hover:text-white"
              }`}
            >
              <span>{link.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-[#3A4658] pt-5">
        <div className="flex items-center gap-3 px-1">
          {user?.profilePhoto ? (
            <img
              src={user.profilePhoto}
              alt={displayName}
              className="h-10 w-10 shrink-0 rounded-md object-cover"
            />
          ) : (
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-[#354357] text-sm font-bold text-white">
              {displayName.charAt(0).toUpperCase()}
            </div>
          )}

          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-white">
              {loading ? "Loading..." : displayName}
            </p>
            <p className="truncate text-xs text-[#AAB4C2]">
              {user?.role || "Admin"}
            </p>
          </div>
        </div>

        <form action="/api/auth/logout" method="POST">
          <button
            type="submit"
            className="mt-5 w-full rounded-md px-4 py-3 text-left text-sm font-medium text-[#C2CAD5] transition-colors hover:bg-[#354357] hover:text-red-300"
          >
            Logout
          </button>
        </form>
      </div>
    </aside>
  );
}