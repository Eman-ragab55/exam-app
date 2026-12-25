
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
  {
    label: "Diplomas",
    href: "/admin/diplomas",
  },
  {
    label: "Exams",
    href: "/admin/exams",
  },
  {
    label: "Account Settings",
    href: "/account",
  },
  {
    label: "Audit Log",
    href: "/admin/audit-logs",
  },
  {
  label: "Users",
  href: "/admin/users",
},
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

        if (!response.ok) {
          throw new Error("Failed to load profile");
        }

        const data = await response.json();
        setUser(data.user);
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
    <aside className="flex min-h-screen w-64 shrink-0 flex-col border-r border-gray-200 bg-white px-5 py-7">
      <div className="mb-10 px-2">
        <h1 className="text-2xl font-bold tracking-wide text-[#2049C7]">
          ELEVATE
        </h1>

        <p className="mt-1 text-sm font-medium text-[#172033]">
          Exam App
        </p>
      </div>

      <nav className="flex-1 space-y-2">
        {navigationLinks.map((link) => {
          const isActive =
            pathname === link.href ||
            pathname.startsWith(`${link.href}/`);

          return (
            <Link
              key={link.href}
              href={link.href}
              className={`block rounded-xl px-4 py-3 text-sm font-medium transition-colors ${
                isActive
                  ? "bg-[#2049C7] text-white"
                  : "text-[#172033] hover:bg-[#EFF4FF]"
              }`}
            >
              {link.label}
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-gray-200 pt-5">
        <div className="flex items-center gap-3 px-1">
          {user?.profilePhoto ? (
            <img
              src={user.profilePhoto}
              alt={displayName}
              className="h-10 w-10 rounded-full object-cover"
            />
          ) : (
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#EFF4FF] text-sm font-bold text-[#2049C7]">
              {displayName.charAt(0).toUpperCase()}
            </div>
          )}

          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-[#172033]">
              {loading ? "Loading..." : displayName}
            </p>

            <p className="truncate text-xs text-gray-500">
              {user?.role || "Admin"}
            </p>
          </div>
        </div>

        <form action="/api/auth/logout" method="POST">
          <button
            type="submit"
            className="mt-5 w-full rounded-xl px-4 py-3 text-left text-sm font-medium text-[#172033] transition-colors hover:bg-red-50 hover:text-red-600"
          >
            Logout
          </button>
        </form>
      </div>
    </aside>
  );
}
