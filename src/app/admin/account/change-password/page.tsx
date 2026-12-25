"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

const inputClass =
  "h-[48px] w-full rounded-lg border border-[#E5E7EB] bg-white px-4 pr-12 text-sm text-[#1F2937] outline-none transition focus:border-[#155DFC] focus:ring-2 focus:ring-[#155DFC]/10";

const labelClass =
  "mb-2 block text-sm font-semibold text-[#1F2937]";

interface PasswordFieldProps {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  visible: boolean;
  onToggle: () => void;
}

function PasswordField({
  id,
  label,
  value,
  onChange,
  visible,
  onToggle,
}: PasswordFieldProps) {
  return (
    <div>
      <label htmlFor={id} className={labelClass}>
        {label}
      </label>

      <div className="relative">
        <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-lg text-[#6B7280]">
          ♙
        </span>

        <input
          id={id}
          type={visible ? "text" : "password"}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          className={`${inputClass} pl-10`}
          placeholder="********"
          required
        />

        <button
          type="button"
          onClick={onToggle}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-lg text-[#6B7280] transition hover:text-[#155DFC]"
          aria-label={visible ? "Hide password" : "Show password"}
        >
          {visible ? "◉" : "◉̸"}
        </button>
      </div>
    </div>
  );
}

export default function AdminChangePasswordPage() {
  const router = useRouter();

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function handleSubmit(
    event: React.FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    setMessage("");
    setError("");

    if (newPassword !== confirmPassword) {
      setError("New password and confirmation do not match.");
      return;
    }

    if (!currentPassword || !newPassword || !confirmPassword) {
      setError("Please fill in all fields.");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch("/api/users/change-password", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          currentPassword,
          newPassword,
          confirmPassword,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to update password.");
      }

      setMessage(data.message || "Your password has been updated.");
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#F7F8FC] px-5 py-8 md:px-8">
      <div className="mx-auto max-w-[1200px]">
        <p className="mb-4 text-xs text-[#6B7280]">
          <button
            type="button"
            onClick={() => router.push("/admin/account")}
            className="transition hover:text-[#155DFC]"
          >
            Account
          </button>

          <span className="mx-2">/</span>

          <span className="font-semibold text-[#155DFC]">
            Change Password
          </span>
        </p>

        <div className="mb-7 flex items-center gap-3">
          <button
            type="button"
            onClick={() => router.push("/admin/account")}
            className="flex h-12 w-12 items-center justify-center rounded-lg border border-[#E5E7EB] bg-white text-2xl text-[#1F2937] shadow-sm transition hover:border-[#155DFC] hover:text-[#155DFC]"
            aria-label="Back to account"
          >
            ‹
          </button>

          <div className="flex h-14 flex-1 items-center gap-3 rounded-xl bg-[#155DFC] px-5 text-xl font-bold text-white shadow-sm">
            <span aria-hidden="true">◎</span>
            Account Settings
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[200px_minmax(0,1fr)]">
          <aside className="flex flex-col justify-between rounded-xl border border-[#E5E7EB] bg-white p-4 shadow-sm">
            <div className="space-y-3">
              <button
                type="button"
                onClick={() => router.push("/admin/account")}
                className="flex h-12 w-full items-center gap-3 rounded-lg border border-transparent px-3 text-left text-sm font-semibold text-[#1F2937] transition hover:border-[#E5E7EB] hover:bg-[#F7F8FC]"
              >
                <span aria-hidden="true">◎</span>
                Profile
              </button>

              <button
                type="button"
                className="flex h-12 w-full items-center gap-3 rounded-lg border border-[#155DFC]/20 bg-[#EAF2FF] px-3 text-left text-sm font-semibold text-[#155DFC]"
              >
                <span aria-hidden="true">♙</span>
                Change Password
              </button>
            </div>
          </aside>

          <section className="rounded-xl border border-[#E5E7EB] bg-white p-5 shadow-sm md:p-6">
            <form onSubmit={handleSubmit} className="space-y-5">
              <PasswordField
                id="currentPassword"
                label="Current Password"
                value={currentPassword}
                onChange={setCurrentPassword}
                visible={showCurrent}
                onToggle={() => setShowCurrent(!showCurrent)}
              />

              <div className="border-t border-dashed border-[#E5E7EB]" />

              <PasswordField
                id="newPassword"
                label="New Password"
                value={newPassword}
                onChange={setNewPassword}
                visible={showNew}
                onToggle={() => setShowNew(!showNew)}
              />

              <PasswordField
                id="confirmPassword"
                label="Confirm New Password"
                value={confirmPassword}
                onChange={setConfirmPassword}
                visible={showConfirm}
                onToggle={() => setShowConfirm(!showConfirm)}
              />

              {error && (
                <p className="rounded-lg border border-[#E05260]/30 bg-[#FCEBEC] px-4 py-3 text-sm font-medium text-[#C43D43]">
                  {error}
                </p>
              )}

              {message && (
                <p className="rounded-lg border border-[#16A36A]/30 bg-[#EAF8F0] px-4 py-3 text-sm font-medium text-[#176B45]">
                  {message}
                </p>
              )}

              <button
                type="submit"
                disabled={loading}
                className="h-12 w-full rounded-lg bg-[#155DFC] font-semibold text-white shadow-sm transition hover:bg-[#124BD1] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? "Updating..." : "Update Password"}
              </button>
            </form>
          </section>
        </div>
      </div>
    </main>
  );
}