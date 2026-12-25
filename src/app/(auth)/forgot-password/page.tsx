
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
        <h1 className="text-2xl font-bold tracking-tight text-[#1F2937]">
          Forgot Password?
        </h1>

        <p className="mt-2 text-sm leading-6 text-[#6B7280]">
          Don’t worry, we will help you recover your account.
          Enter your email address and we will send you instructions
          to reset your password.
        </p>
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit} noValidate className="space-y-5">
        <div className="space-y-2">
          <label
            htmlFor="email"
            className="block text-sm font-medium text-[#374151]"
          >
            Email
          </label>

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
            aria-invalid={Boolean(error)}
            className={`h-11 w-full rounded-md border bg-white px-3 text-sm text-[#1F2937] outline-none transition placeholder:text-[#9CA3AF] focus:border-[#2049C7] disabled:opacity-60 ${
              error
                ? "border-[#C43D43] bg-[#FFF5F5]"
                : "border-[#D1D5DB]"
            }`}
          />

          {error && (
            <p className="text-xs text-[#C43D43]" role="alert">
              {error}
            </p>
          )}

          {success && (
            <p
              className="rounded-md bg-[#F0FDF4] p-3 text-xs leading-5 text-green-700"
              role="status"
            >
              If an account exists with this email, password reset
              instructions have been sent. Please check your inbox.
            </p>
          )}
        </div>

        {/* Submit Button */}
        <button
          type="submit"
          disabled={isLoading || success}
          className="h-11 w-full rounded-md bg-[#2049C7] text-sm font-semibold text-white transition hover:bg-[#193EAE] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isLoading
            ? "Sending..."
            : success
              ? "Email Sent"
              : "Send Reset Instructions"}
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
