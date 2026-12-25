
"use client";

import { useState, type FormEvent, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";

interface FormErrors {
  password?: string;
  confirmPassword?: string;
}

function ResetPasswordContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const token = searchParams.get("token") ?? "";

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [errors, setErrors] = useState<FormErrors>({});
  const [formError, setFormError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const validateForm = () => {
    const newErrors: FormErrors = {};

    if (!password) {
      newErrors.password = "New password is required";
    } else if (password.length < 8) {
      newErrors.password = "Password must be at least 8 characters";
    }

    if (!confirmPassword) {
      newErrors.confirmPassword = "Please confirm your password";
    } else if (password !== confirmPassword) {
      newErrors.confirmPassword = "Passwords do not match";
    }

    setErrors(newErrors);

    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError("");

    if (!token) {
      setFormError(
        "Reset token is missing or invalid. Please request a new password reset link."
      );
      return;
    }

    if (!validateForm()) return;

    try {
      setIsLoading(true);

      const response = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          token,
          newPassword: password,
          confirmPassword,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setFormError(data.message || "Unable to reset password");
        return;
      }

      router.push("/login?passwordReset=true");
    } catch {
      setFormError("Something went wrong. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const inputClass = (field: keyof FormErrors) =>
    `h-[42px] w-full border bg-white pl-9 pr-10 text-xs text-[#172033] outline-none transition placeholder:text-[#9CA3AF] ${
      errors[field]
        ? "border-[#C43D43] bg-[#FFF5F5]"
        : "border-[#172033] focus:border-[#2049C7]"
    }`;

  return (
    <div className="w-full">
      {/* Heading */}
      <div className="mb-7">
        <h1 className="text-[30px] font-bold leading-[1.15] tracking-tight text-[#172033]">
          Create a New
          <br />
          Password
        </h1>

        <div className="mt-2 h-[4px] w-[105px] -rotate-[3deg] rounded-full bg-[#FF8068]" />

        <p className="mt-4 text-xs leading-6 text-[#374151]">
          Create a new strong password for your account.
        </p>
      </div>

      <form onSubmit={handleSubmit} noValidate className="space-y-5">
        {/* New Password */}
        <div className="space-y-2">
          <label
            htmlFor="password"
            className="block text-[10px] font-semibold text-[#172033]"
          >
            New Password
          </label>

          <div className="relative">
            <svg
              className="absolute left-3 top-1/2 -translate-y-1/2 text-[#172033]"
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <rect x="4" y="10" width="16" height="11" rx="1" />
              <path d="M8 10V7a4 4 0 0 1 8 0v3" />
            </svg>

            <input
              id="password"
              name="password"
              type={showPassword ? "text" : "password"}
              value={password}
              onChange={(event) => {
                setPassword(event.target.value);
                setErrors((prev) => ({
                  ...prev,
                  password: undefined,
                }));
                setFormError("");
              }}
              placeholder="Enter new password"
              className={inputClass("password")}
            />

            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-[#172033]"
            >
              {showPassword ? (
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M3 3l18 18" />
                  <path d="M10.6 10.6a2 2 0 0 0 2.8 2.8" />
                  <path d="M9.9 5.2A10.8 10.8 0 0 1 12 5c5 0 8.5 4.5 9.5 7-.4 1-1.2 2-2.2 3" />
                  <path d="M6.2 6.2C3.8 7.7 2.5 10 2.5 12c1 2.5 4.5 7 9.5 7 1.2 0 2.3-.3 3.3-.7" />
                </svg>
              ) : (
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" />
                  <circle cx="12" cy="12" r="3" />
                  <path d="m3 3 18 18" />
                </svg>
              )}
            </button>
          </div>

          {errors.password && (
            <p className="text-[10px] text-[#C43D43]" role="alert">
              {errors.password}
            </p>
          )}
        </div>

        {/* Confirm Password */}
        <div className="space-y-2">
          <label
            htmlFor="confirmPassword"
            className="block text-[10px] font-semibold text-[#172033]"
          >
            Confirm New Password
          </label>

          <div className="relative">
            <svg
              className="absolute left-3 top-1/2 -translate-y-1/2 text-[#172033]"
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <rect x="4" y="10" width="16" height="11" rx="1" />
              <path d="M8 10V7a4 4 0 0 1 8 0v3" />
            </svg>

            <input
              id="confirmPassword"
              name="confirmPassword"
              type={showConfirmPassword ? "text" : "password"}
              value={confirmPassword}
              onChange={(event) => {
                setConfirmPassword(event.target.value);
                setErrors((prev) => ({
                  ...prev,
                  confirmPassword: undefined,
                }));
                setFormError("");
              }}
              placeholder="Confirm your new password"
              className={inputClass("confirmPassword")}
            />

            <button
              type="button"
              onClick={() => setShowConfirmPassword((prev) => !prev)}
              aria-label={
                showConfirmPassword ? "Hide password" : "Show password"
              }
              className="absolute right-3 top-1/2 -translate-y-1/2 text-[#172033]"
            >
              {showConfirmPassword ? (
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M3 3l18 18" />
                  <path d="M10.6 10.6a2 2 0 0 0 2.8 2.8" />
                  <path d="M9.9 5.2A10.8 10.8 0 0 1 12 5c5 0 8.5 4.5 9.5 7-.4 1-1.2 2-2.2 3" />
                  <path d="M6.2 6.2C3.8 7.7 2.5 10 2.5 12c1 2.5 4.5 7 9.5 7 1.2 0 2.3-.3 3.3-.7" />
                </svg>
              ) : (
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" />
                  <circle cx="12" cy="12" r="3" />
                  <path d="m3 3 18 18" />
                </svg>
              )}
            </button>
          </div>

          {errors.confirmPassword && (
            <p className="text-[10px] text-[#C43D43]" role="alert">
              {errors.confirmPassword}
            </p>
          )}
        </div>

        {/* General Error */}
        {formError && (
          <p
            className="text-[10px] font-medium text-[#C43D43]"
            role="alert"
          >
            {formError}
          </p>
        )}

        {/* Reset Password Button */}
        <button
          type="submit"
          disabled={isLoading || !token}
          className="w-full border border-[#172033] bg-[#2049C7] py-3 text-xs font-bold text-white shadow-[3px_4px_0px_#172033] transition hover:bg-[#193EAE] active:translate-y-[2px] active:shadow-none disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isLoading ? "Resetting Password..." : "Reset Password"}
        </button>
      </form>

      {/* Divider */}
      <div className="my-5 border-t border-dashed border-[#AEB3C0]" />

      {/* Register Link */}
      <p className="text-center text-[10px] text-[#374151]">
        Don’t have an account?{" "}
        <Link
          href="/register"
          className="font-semibold text-[#2049C7] underline"
        >
          Create yours
        </Link>
      </p>
    </div>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={null}>
      <ResetPasswordContent />
    </Suspense>
  );
}
