
"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!email.trim()) {
      setError("Email is required");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError("Please enter a valid email address");
      return;
    }

    setError("");
    setSuccess(false);

    try {
      setIsLoading(true);

      const response = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: email.trim(),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.message || "Unable to send reset instructions");
        return;
      }

      setSuccess(true);
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="w-full">
      {/* Heading */}
      <div className="mb-7">
        <h1 className="text-[32px] font-bold tracking-tight text-[#172033]">
          Forgot Password
        </h1>

        <div className="mt-1 h-[4px] w-[105px] -rotate-[3deg] rounded-full bg-[#FF8068]" />

        <p className="mt-4 text-xs leading-6 text-[#374151]">
          Don’t worry, we will help you recover your account.
        </p>
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit} noValidate className="space-y-5">
        {/* Email */}
        <div className="space-y-1.5">
          <label
            htmlFor="email"
            className="block text-[10px] font-semibold text-[#172033]"
          >
            Email
          </label>

          <div className="relative">
            <svg
              className={`absolute left-3 top-1/2 -translate-y-1/2 ${
                error ? "text-[#C43D43]" : "text-[#172033]"
              }`}
              width="15"
              height="15"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <rect x="3" y="5" width="18" height="14" rx="1" />
              <path d="m3 7 9 6 9-6" />
            </svg>

            <input
              id="email"
              name="email"
              type="email"
              value={email}
              disabled={isLoading || success}
              onChange={(event) => {
                setEmail(event.target.value);
                setError("");
                setSuccess(false);
              }}
              placeholder="user@example.com"
              className={`h-[42px] w-full border bg-white pl-9 pr-3 text-xs text-[#172033] outline-none transition placeholder:text-[#9CA3AF] disabled:opacity-60 ${
                error
                  ? "border-[#C43D43] bg-[#FFF5F5]"
                  : "border-[#172033] focus:border-[#2049C7]"
              }`}
            />
          </div>

          {error && (
            <p className="text-[10px] font-medium text-[#C43D43]" role="alert">
              {error}
            </p>
          )}

          {success && (
            <p
              className="text-[11px] font-medium text-green-700"
              role="status"
            >
              If an account exists with this email, password reset instructions have been sent. Please check your inbox.
            </p>
          )}
        </div>

        {/* Next Button */}
        <button
          type="submit"
          disabled={isLoading || success}
          className="w-full border border-[#172033] bg-[#2049C7] py-3 text-xs font-bold text-white shadow-[3px_4px_0px_#172033] transition hover:bg-[#193EAE] active:translate-y-[2px] active:shadow-none disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isLoading
            ? "Sending..."
            : success
              ? "Email Sent"
              : "Next"}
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
