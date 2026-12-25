
"use client";

import { useEffect, useState } from "react";

interface UserProfile {
  firstName: string;
  lastName: string;
  username: string;
  email: string;
  phone: string;
}

type EmailStep = "email" | "code";

export default function AccountPage() {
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

  // Change email states
  const [showEmailModal, setShowEmailModal] = useState(false);
  const [emailStep, setEmailStep] = useState<EmailStep>("email");
  const [newEmail, setNewEmail] = useState("");
  const [verificationCode, setVerificationCode] = useState("");
  const [emailLoading, setEmailLoading] = useState(false);
  const [emailError, setEmailError] = useState("");
  const [emailMessage, setEmailMessage] = useState("");

  // Delete account states
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  useEffect(() => {
    async function getProfile() {
      try {
        const response = await fetch("/api/users/profile");
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Failed to load profile");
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
          err instanceof Error
            ? err.message
            : "Failed to load profile"
        );
      } finally {
        setLoading(false);
      }
    }

    getProfile();
  }, []);

  function handleChange(
    event: React.ChangeEvent<HTMLInputElement>
  ) {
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
        throw new Error(data.message || "Failed to update profile");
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

  // Open change email modal
  function openEmailModal() {
    setNewEmail("");
    setVerificationCode("");
    setEmailStep("email");
    setEmailError("");
    setEmailMessage("");
    setShowEmailModal(true);
  }

  // Send verification code to new email
  async function handleEmailRequest(
    event: React.FormEvent<HTMLFormElement>
  ) {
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
        throw new Error(data.message || "Failed to send verification code.");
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

  // Confirm verification code
  async function handleEmailConfirm(
    event: React.FormEvent<HTMLFormElement>
  ) {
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

  // Delete account
  async function handleDeleteAccount() {
    setDeleting(true);
    setDeleteError("");

    try {
      const response = await fetch("/api/users/account", {
        method: "DELETE",
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to delete account.");
      }

      window.location.href = "/login";
    } catch (err) {
      setDeleteError(
        err instanceof Error
          ? err.message
          : "Something went wrong. Please try again."
      );
      setDeleting(false);
    }
  }

  const inputClass =
    "h-[44px] w-full border-2 border-[#172033] bg-white px-3 text-sm text-[#172033] outline-none focus:border-[#2049C7]";

  const labelClass =
    "mb-2 block text-sm font-semibold text-[#172033]";

  if (loading) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center text-[#172033]">
        Loading account settings...
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-[#F5F6FC] px-5 py-8 md:px-8">
      <div className="mx-auto max-w-[1200px]">
        <p className="mb-4 text-xs text-[#6B7280]">Account</p>

        <div className="mb-7 flex items-center gap-3">
          <button
            type="button"
            onClick={() => window.history.back()}
            className="flex h-12 w-12 items-center justify-center border-2 border-[#172033] bg-white text-2xl text-[#172033] shadow-[4px_4px_0_#172033] hover:bg-[#EFF6FF]"
            aria-label="Go back"
          >
            ‹
          </button>

          <div className="flex h-14 flex-1 items-center gap-3 border-2 border-[#172033] bg-[#2049C7] px-5 text-xl font-bold text-white shadow-[4px_4px_0_#172033]">
            <span aria-hidden="true">◎</span>
            Account Settings
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[200px_minmax(0,1fr)]">
          <aside className="flex flex-col justify-between border-2 border-[#172033] bg-white p-4 shadow-[5px_5px_0_#172033]">
            <div className="space-y-3">
              <button
                type="button"
                className="flex h-12 w-full items-center gap-3 border-2 border-[#172033] bg-[#FFD84A] px-3 text-left text-sm font-semibold text-[#172033]"
              >
                <span aria-hidden="true">◎</span>
                Profile
              </button>

              <button
                type="button"
                onClick={() => {
                  window.location.href = "/account/change-password";
                }}
                className="flex h-12 w-full items-center gap-3 border-2 border-transparent px-3 text-left text-sm font-semibold text-[#172033] hover:border-[#172033] hover:bg-[#EFF6FF]"
              >
                <span aria-hidden="true">♙</span>
                Change Password
              </button>
            </div>
          </aside>

          <section className="border-2 border-[#172033] bg-white p-5 shadow-[5px_5px_0_#172033] md:p-6">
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
                  className={`${inputClass} cursor-not-allowed border-dashed bg-[#EFF0F5] text-[#6B7280]`}
                />
              </div>

              <div className="mt-5">
                <div className="mb-2 flex items-center justify-between">
                  <label className={labelClass + " mb-0"} htmlFor="email">
                    Email
                  </label>

                  <button
                    type="button"
                    onClick={openEmailModal}
                    className="text-sm font-semibold text-[#2049C7] hover:underline"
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

                <div className="flex h-[44px] w-full border-2 border-[#172033]">
                  <div className="flex shrink-0 items-center border-r-2 border-[#172033] bg-[#F5F6FC] px-3 text-sm text-[#172033]">
                    🇪🇬 EG(+20)
                  </div>

                  <input
                    id="phone"
                    name="phone"
                    value={profile.phone}
                    onChange={handleChange}
                    className="min-w-0 flex-1 px-3 text-sm text-[#172033] outline-none focus:bg-[#EFF6FF]"
                  />
                </div>
              </div>

              {error && (
                <p className="mt-5 border border-[#C43D43] bg-[#FCEBEC] px-4 py-3 text-sm text-[#C43D43]">
                  {error}
                </p>
              )}

              {message && (
                <p className="mt-5 border border-[#75D8AA] bg-[#EAF8F0] px-4 py-3 text-sm text-[#176B45]">
                  {message}
                </p>
              )}

              <div className="mt-7 flex flex-col gap-4 sm:flex-row">
                <button
                  type="button"
                  onClick={() => {
                    setDeleteError("");
                    setShowDeleteModal(true);
                  }}
                  className="h-12 flex-1 border-2 border-[#C43D43] bg-[#FCEBEC] px-4 font-semibold text-[#C43D43] hover:bg-[#F8DCDD]"
                >
                  Delete My Account
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="h-12 flex-1 border-2 border-[#172033] bg-[#2049C7] px-4 font-semibold text-white shadow-[4px_4px_0_#172033] hover:bg-[#193DAA] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {saving ? "Saving..." : "Save Changes"}
                </button>
              </div>
            </form>
          </section>
        </div>
      </div>

      {/* Change Email Modal */}
      {showEmailModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#172033]/60 px-4 py-6">
          <div className="w-full max-w-[480px] border-2 border-[#172033] bg-white p-6 shadow-[6px_6px_0_#172033]">
            <div className="mb-6 flex items-center justify-between">
              <h2 className="text-xl font-bold text-[#172033]">
                {emailStep === "email" ? "Change Email" : "Verify Your Email"}
              </h2>

              <button
                type="button"
                onClick={() => setShowEmailModal(false)}
                className="text-2xl text-[#172033] hover:text-[#C43D43]"
                aria-label="Close"
              >
                ×
              </button>
            </div>

            {emailStep === "email" ? (
              <form onSubmit={handleEmailRequest}>
                <p className="mb-5 text-sm text-[#6B7280]">
                  Enter your new email address. We will send you a verification code.
                </p>

                <label className={labelClass} htmlFor="newEmail">
                  New Email
                </label>

                <input
                  id="newEmail"
                  type="email"
                  value={newEmail}
                  onChange={(event) => setNewEmail(event.target.value)}
                  placeholder="Enter your new email"
                  className={inputClass}
                  required
                />

                {emailError && (
                  <p className="mt-4 text-sm text-[#C43D43]">
                    {emailError}
                  </p>
                )}

                <div className="mt-6 flex gap-3">
                  <button
                    type="button"
                    onClick={() => setShowEmailModal(false)}
                    className="h-11 flex-1 border-2 border-[#172033] bg-white font-semibold text-[#172033] hover:bg-[#EFF6FF]"
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    disabled={emailLoading}
                    className="h-11 flex-1 border-2 border-[#172033] bg-[#2049C7] font-semibold text-white shadow-[3px_3px_0_#172033] hover:bg-[#193DAA] disabled:opacity-60"
                  >
                    {emailLoading ? "Sending..." : "Send Code"}
                  </button>
                </div>
              </form>
            ) : (
              <form onSubmit={handleEmailConfirm}>
                <p className="mb-5 text-sm text-[#6B7280]">
                  Enter the verification code sent to:
                  <span className="mt-1 block font-semibold text-[#172033]">
                    {newEmail}
                  </span>
                </p>

                <label className={labelClass} htmlFor="verificationCode">
                  Verification Code
                </label>

                <input
                  id="verificationCode"
                  type="text"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  maxLength={6}
                  value={verificationCode}
                  onChange={(event) =>
                    setVerificationCode(
                      event.target.value.replace(/\D/g, "").slice(0, 6)
                    )
                  }
                  placeholder="Enter verification code"
                  className={`${inputClass} text-center text-lg tracking-[0.4em]`}
                  required
                />

                {emailMessage && (
                  <p className="mt-3 text-sm text-[#176B45]">
                    {emailMessage}
                  </p>
                )}

                {emailError && (
                  <p className="mt-3 text-sm text-[#C43D43]">
                    {emailError}
                  </p>
                )}

                <div className="mt-6 flex gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      setEmailStep("email");
                      setVerificationCode("");
                      setEmailError("");
                      setEmailMessage("");
                    }}
                    className="h-11 flex-1 border-2 border-[#172033] bg-white font-semibold text-[#172033] hover:bg-[#EFF6FF]"
                  >
                    Back
                  </button>

                  <button
                    type="submit"
                    disabled={emailLoading || verificationCode.length === 0}
                    className="h-11 flex-1 border-2 border-[#172033] bg-[#2049C7] font-semibold text-white shadow-[3px_3px_0_#172033] hover:bg-[#193DAA] disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {emailLoading ? "Verifying..." : "Verify"}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* Delete Account Confirmation Modal */}
      {showDeleteModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#172033]/60 px-4 py-6">
          <div className="w-full max-w-[460px] border-2 border-[#172033] bg-white p-6 shadow-[6px_6px_0_#172033]">
            <h2 className="mb-4 text-xl font-bold text-[#172033]">
              Delete Account
            </h2>

            <p className="text-sm leading-6 text-[#6B7280]">
              Are you sure you want to delete your account? This action is
              permanent and cannot be undone.
            </p>

            {deleteError && (
              <p className="mt-4 border border-[#C43D43] bg-[#FCEBEC] px-4 py-3 text-sm text-[#C43D43]">
                {deleteError}
              </p>
            )}

            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              <button
                type="button"
                disabled={deleting}
                onClick={() => setShowDeleteModal(false)}
                className="h-11 flex-1 border-2 border-[#172033] bg-white font-semibold text-[#172033] hover:bg-[#EFF6FF] disabled:opacity-60"
              >
                Cancel
              </button>

              <button
                type="button"
                disabled={deleting}
                onClick={handleDeleteAccount}
                className="h-11 flex-1 border-2 border-[#C43D43] bg-[#C43D43] font-semibold text-white hover:bg-[#A83238] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {deleting ? "Deleting..." : "Yes, delete"}
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
