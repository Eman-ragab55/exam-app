"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

interface UserProfile {
  firstName: string;
  lastName: string;
  username: string;
  email: string;
  phone: string;
}

type EmailStep = "email" | "code";

export default function AdminAccountPage() {
  const router = useRouter();

  const [profile, setProfile] = useState<UserProfile>({
    firstName: "",
    lastName: "",
    username: "",
    email: "",
    phone: "",
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const [showEmailModal, setShowEmailModal] = useState(false);
  const [emailStep, setEmailStep] = useState<EmailStep>("email");
  const [newEmail, setNewEmail] = useState("");
  const [verificationCode, setVerificationCode] = useState("");
  const [emailLoading, setEmailLoading] = useState(false);
  const [emailError, setEmailError] = useState("");
  const [emailMessage, setEmailMessage] = useState("");

  useEffect(() => {
    async function getProfile() {
      try {
        const response = await fetch("/api/users/profile", {
          cache: "no-store",
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Failed to load profile.");
        }

        const user = data.user || data.payload?.user || data.payload;

        setProfile({
          firstName: user?.firstName || "",
          lastName: user?.lastName || "",
          username: user?.username || "",
          email: user?.email || "",
          phone: user?.phone || "",
        });
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Failed to load profile."
        );
      } finally {
        setLoading(false);
      }
    }

    getProfile();
  }, []);

  function handleChange(event: React.ChangeEvent<HTMLInputElement>) {
    const { name, value } = event.target;

    setProfile((previous) => ({
      ...previous,
      [name]: value,
    }));
  }

  async function handleSave(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setSaving(true);
    setMessage("");
    setError("");

    try {
      const response = await fetch("/api/users/profile", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          firstName: profile.firstName,
          lastName: profile.lastName,
          phone: profile.phone,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to update profile.");
      }

      const updatedUser = data.user || data.payload?.user;

      if (updatedUser) {
        setProfile((previous) => ({
          ...previous,
          firstName: updatedUser.firstName ?? previous.firstName,
          lastName: updatedUser.lastName ?? previous.lastName,
          phone: updatedUser.phone ?? previous.phone,
        }));
      }

      setMessage("Your profile has been updated successfully.");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong. Please try again."
      );
    } finally {
      setSaving(false);
    }
  }

  function openEmailModal() {
    setNewEmail("");
    setVerificationCode("");
    setEmailStep("email");
    setEmailError("");
    setEmailMessage("");
    setShowEmailModal(true);
  }

  async function handleEmailRequest(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setEmailLoading(true);
    setEmailError("");
    setEmailMessage("");

    try {
      const response = await fetch("/api/users/email/request", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          newEmail: newEmail.trim(),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Failed to send verification code."
        );
      }

      setEmailStep("code");
      setEmailMessage(
        data.message || "Verification code sent to your new email."
      );
    } catch (err) {
      setEmailError(
        err instanceof Error
          ? err.message
          : "Something went wrong. Please try again."
      );
    } finally {
      setEmailLoading(false);
    }
  }

  async function handleEmailConfirm(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setEmailLoading(true);
    setEmailError("");
    setEmailMessage("");

    try {
      const response = await fetch("/api/users/email/confirm", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          code: verificationCode.trim(),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Invalid verification code.");
      }

      const updatedUser = data.user || data.payload?.user;

      setProfile((previous) => ({
        ...previous,
        email: updatedUser?.email || newEmail,
      }));

      setShowEmailModal(false);
      setEmailMessage("");
      setMessage(data.message || "Email updated successfully.");
    } catch (err) {
      setEmailError(
        err instanceof Error
          ? err.message
          : "Something went wrong. Please try again."
      );
    } finally {
      setEmailLoading(false);
    }
  }

  const inputClass =
    "h-[44px] w-full rounded-lg border border-[#E5E7EB] bg-white px-3 text-sm text-[#1F2937] outline-none transition-colors focus:border-[#155DFC] focus:ring-1 focus:ring-[#155DFC]";

  const labelClass = "mb-2 block text-sm font-semibold text-[#1F2937]";

  if (loading) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center text-[#155DFC]">
        Loading account settings...
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-[#F7F8FC] px-5 py-8 md:px-8">
      <div className="mx-auto max-w-[1200px]">
        <p className="mb-4 text-xs text-[#6B7280]">Account</p>

        <div className="mb-7 flex items-center gap-3">
          <button
            type="button"
            onClick={() => router.back()}
            className="flex h-12 w-12 items-center justify-center rounded-lg border border-[#E5E7EB] bg-white text-2xl text-[#1F2937] transition-colors hover:bg-[#EAF2FF] hover:text-[#155DFC]"
            aria-label="Go back"
          >
            ‹
          </button>

          <div className="flex h-14 flex-1 items-center gap-3 rounded-lg border border-[#E5E7EB] bg-white px-5 text-xl font-bold text-[#155DFC]">
            <span aria-hidden="true">◎</span>
            Account Settings
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[200px_minmax(0,1fr)]">
          <aside className="flex flex-col justify-between rounded-xl border border-[#E5E7EB] bg-white p-4 shadow-sm">
            <div className="space-y-3">
              <button
                type="button"
                className="flex h-12 w-full items-center gap-3 rounded-lg border border-[#155DFC] bg-[#EAF2FF] px-3 text-left text-sm font-semibold text-[#155DFC]"
              >
                <span aria-hidden="true">◎</span>
                Profile
              </button>

              <button
                type="button"
                onClick={() => router.push("/admin/account/change-password")}
                className="flex h-12 w-full items-center gap-3 rounded-lg border border-transparent px-3 text-left text-sm font-semibold text-[#1F2937] transition-colors hover:border-[#E5E7EB] hover:bg-[#F7F8FC]"
              >
                <span aria-hidden="true">♙</span>
                Change Password
              </button>
            </div>
          </aside>

          <section className="rounded-xl border border-[#E5E7EB] bg-white p-5 shadow-sm md:p-6">
            <form onSubmit={handleSave}>
              <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                <div>
                  <label className={labelClass} htmlFor="firstName">
                    First name
                  </label>
                  <input
                    id="firstName"
                    name="firstName"
                    value={profile.firstName}
                    onChange={handleChange}
                    className={inputClass}
                    required
                  />
                </div>

                <div>
                  <label className={labelClass} htmlFor="lastName">
                    Last name
                  </label>
                  <input
                    id="lastName"
                    name="lastName"
                    value={profile.lastName}
                    onChange={handleChange}
                    className={inputClass}
                    required
                  />
                </div>
              </div>

              <div className="mt-5">
                <label className={labelClass} htmlFor="username">
                  Username
                </label>
                <input
                  id="username"
                  value={profile.username}
                  readOnly
                  className={`${inputClass} cursor-not-allowed border-dashed bg-[#F7F8FC] text-[#6B7280]`}
                />
              </div>

              <div className="mt-5">
                <div className="mb-2 flex items-center justify-between">
                  <label className={`${labelClass} mb-0`} htmlFor="email">
                    Email
                  </label>

                  <button
                    type="button"
                    onClick={openEmailModal}
                    className="text-sm font-semibold text-[#155DFC] transition-colors hover:text-[#124BD1] hover:underline"
                  >
                    ✎ Change
                  </button>
                </div>

                <input
                  id="email"
                  value={profile.email}
                  readOnly
                  className={`${inputClass} cursor-not-allowed`}
                />
              </div>

              <div className="mt-5">
                <label className={labelClass} htmlFor="phone">
                  Phone
                </label>

                <div className="flex h-[44px] w-full overflow-hidden rounded-lg border border-[#E5E7EB]">
                  <div className="flex shrink-0 items-center border-r border-[#E5E7EB] bg-[#F7F8FC] px-3 text-sm text-[#1F2937]">
                    EG(+20)
                  </div>

                  <input
                    id="phone"
                    name="phone"
                    value={profile.phone}
                    onChange={handleChange}
                    className="min-w-0 flex-1 px-3 text-sm text-[#1F2937] outline-none focus:bg-[#F7F8FC]"
                  />
                </div>
              </div>

              {error && (
                <p className="mt-5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
                  {error}
                </p>
              )}

              {message && (
                <p className="mt-5 rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
                  {message}
                </p>
              )}

              <div className="mt-7">
                <button
                  type="submit"
                  disabled={saving}
                  className="h-12 w-full rounded-lg bg-[#155DFC] px-4 font-semibold text-white transition-colors hover:bg-[#124BD1] disabled:cursor-not-allowed disabled:opacity-60 sm:w-1/2"
                >
                  {saving ? "Saving..." : "Save Changes"}
                </button>
              </div>
            </form>
          </section>
        </div>
      </div>

      {showEmailModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4">
          <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl">
            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-lg font-bold text-[#1F2937]">
                Change Email
              </h2>

              <button
                type="button"
                onClick={() => setShowEmailModal(false)}
                className="text-xl text-[#6B7280] hover:text-[#1F2937]"
                aria-label="Close"
              >
                ×
              </button>
            </div>

            {emailStep === "email" ? (
              <form onSubmit={handleEmailRequest}>
                <label className={labelClass} htmlFor="newEmail">
                  New Email Address
                </label>

                <input
                  id="newEmail"
                  type="email"
                  value={newEmail}
                  onChange={(event) => setNewEmail(event.target.value)}
                  className={inputClass}
                  placeholder="Enter your new email"
                  required
                />

                {emailError && (
                  <p className="mt-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">
                    {emailError}
                  </p>
                )}

                {emailMessage && (
                  <p className="mt-4 rounded-lg bg-green-50 px-3 py-2 text-sm text-green-700">
                    {emailMessage}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={emailLoading}
                  className="mt-5 h-11 w-full rounded-lg bg-[#155DFC] font-semibold text-white hover:bg-[#124BD1] disabled:opacity-60"
                >
                  {emailLoading ? "Sending..." : "Send Verification Code"}
                </button>
              </form>
            ) : (
              <form onSubmit={handleEmailConfirm}>
                <p className="mb-4 text-sm text-[#6B7280]">
                  Enter the verification code sent to your new email address.
                </p>

                <label className={labelClass} htmlFor="verificationCode">
                  Verification Code
                </label>

                <input
                  id="verificationCode"
                  value={verificationCode}
                  onChange={(event) =>
                    setVerificationCode(event.target.value)
                  }
                  className={inputClass}
                  placeholder="Enter verification code"
                  required
                />

                {emailError && (
                  <p className="mt-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">
                    {emailError}
                  </p>
                )}

                {emailMessage && (
                  <p className="mt-4 rounded-lg bg-green-50 px-3 py-2 text-sm text-green-700">
                    {emailMessage}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={emailLoading}
                  className="mt-5 h-11 w-full rounded-lg bg-[#155DFC] font-semibold text-white hover:bg-[#124BD1] disabled:opacity-60"
                >
                  {emailLoading ? "Verifying..." : "Verify Email"}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setEmailStep("email");
                    setEmailError("");
                    setEmailMessage("");
                  }}
                  className="mt-3 w-full text-sm font-semibold text-[#155DFC] hover:underline"
                >
                  Back
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </main>
  );
}