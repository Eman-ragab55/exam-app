
"use client";

import { useState, type FormEvent, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";

interface FormErrors {
  password?: string;
  confirmPassword?: string;
}

function EyeIcon({ visible }: { visible: boolean }) {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {visible ? (
        <>
          <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" />
          <circle cx="12" cy="12" r="3" />
        </>
      ) : (
        <>
          <path d="M3 3l18 18" />
          <path d="M10.6 5.1A10.8 10.8 0 0 1 12 5c6.5 0 10 7 10 7a16 16 0 0 1-3.1 3.8" />
          <path d="M6.2 6.2C3.5 8 2 12 2 12s3.5 7 10 7a10 10 0 0 0 4-.8" />
        </>
      )}
    </svg>
  );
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
    `h-11 w-full rounded-md border bg-white px-3 pr-11 text-sm text-[#1F2937] outline-none transition placeholder:text-[#9CA3AF] focus:border-[#2049C7] ${
      errors[field]
        ? "border-[#C43D43] bg-[#FFF5F5]"
        : "border-[#D1D5DB]"
    }`;

  return (
    <div className="w-full">
      {/* Heading */}
      <div className="mb-7">
        <h1 className="text-2xl font-bold tracking-tight text-[#1F2937]">
          Reset Password
        </h1>

        <p className="mt-2 text-sm leading-6 text-[#6B7280]">
          Create a new password for your account. Make sure it is
          strong and easy for you to remember.
        </p>
      </div>

      {!token && (
        <p
          className="mb-5 rounded-md bg-[#FFF5F5] p-3 text-xs leading-5 text-[#C43D43]"
          role="alert"
        >
          Reset token is missing or invalid. Please request a new
          password reset link.
        </p>
      )}

      <form onSubmit={handleSubmit} noValidate className="space-y-5">
        {/* New Password */}
        <div className="space-y-2">
          <label
            htmlFor="password"
            className="block text-sm font-medium text-[#374151]"
          >
            New Password
          </label>

          <div className="relative">
            <input
              id="password"
              name="password"
              type={showPassword ? "text" : "password"}
              value={password}
              disabled={isLoading || !token}
              onChange={(event) => {
                setPassword(event.target.value);
                setErrors((prev) => ({
                  ...prev,
                  password: undefined,
                }));
                setFormError("");
              }}
              placeholder="Enter new password"
              aria-invalid={Boolean(errors.password)}
              className={inputClass("password")}
            />

            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-[#6B7280] hover:text-[#2049C7]"
              aria-label={showPassword ? "Hide password" : "Show password"}
            >
              <EyeIcon visible={showPassword} />
            </button>
          </div>

          {errors.password && (
            <p className="text-xs text-[#C43D43]" role="alert">
              {errors.password}
            </p>
          )}

          <p className="text-xs text-[#9CA3AF]">
            Password must contain at least 8 characters.
          </p>
        </div>

        {/* Confirm Password */}
        <div className="space-y-2">
          <label
            htmlFor="confirmPassword"
            className="block text-sm font-medium text-[#374151]"
          >
            Confirm New Password
          </label>

          <div className="relative">
            <input
              id="confirmPassword"
              name="confirmPassword"
              type={showConfirmPassword ? "text" : "password"}
              value={confirmPassword}
              disabled={isLoading || !token}
              onChange={(event) => {
                setConfirmPassword(event.target.value);
                setErrors((prev) => ({
                  ...prev,
                  confirmPassword: undefined,
                }));
                setFormError("");
              }}
              placeholder="Confirm your new password"
              aria-invalid={Boolean(errors.confirmPassword)}
              className={inputClass("confirmPassword")}
            />

            <button
              type="button"
              onClick={() =>
                setShowConfirmPassword((prev) => !prev)
              }
              className="absolute right-3 top-1/2 -translate-y-1/2 text-[#6B7280] hover:text-[#2049C7]"
              aria-label={
                showConfirmPassword
                  ? "Hide confirm password"
                  : "Show confirm password"
              }
            >
              <EyeIcon visible={showConfirmPassword} />
            </button>
          </div>

          {errors.confirmPassword && (
            <p className="text-xs text-[#C43D43]" role="alert">
              {errors.confirmPassword}
            </p>
          )}
        </div>

        {/* General Error */}
        {formError && token && (
          <p
            className="rounded-md bg-[#FFF5F5] p-3 text-xs text-[#C43D43]"
            role="alert"
          >
            {formError}
          </p>
        )}

        {/* Submit Button */}
        <button
          type="submit"
          disabled={isLoading || !token}
          className="h-11 w-full rounded-md bg-[#2049C7] text-sm font-semibold text-white transition hover:bg-[#193EAE] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isLoading ? "Resetting Password..." : "Reset Password"}
        </button>
      </form>

      {/* Back to Login */}
      <div className="mt-6 border-t border-[#E5E7EB] pt-5">
        <p className="text-center text-sm text-[#6B7280]">
          Remember your password?{" "}
          <Link
            href="/login"
            className="font-semibold text-[#2049C7] hover:underline"
          >
            Back to Login
          </Link>
        </p>
      </div>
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
