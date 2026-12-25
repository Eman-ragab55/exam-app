
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { apiRequest } from "@/src/lib/apis/api";

export default function RegisterPage() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [emailError, setEmailError] = useState("");
  const [apiError, setApiError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const validateEmail = (value: string) => {
    if (!value.trim()) {
      return "Email is required";
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(value.trim())) {
      return "Please enter a valid email address";
    }

    return "";
  };

  const handleSubmit = async (
    event: React.FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    const error = validateEmail(email);
    setEmailError(error);
    setApiError("");

    if (error) return;

    setIsLoading(true);

    try {
      await apiRequest("/api/auth/send-email-verification", {
        method: "POST",
        body: {
          email: email.trim(),
        },
      });

      router.push(
        `/register/verify-otp?email=${encodeURIComponent(email.trim())}`
      );
    } catch (error) {
      setApiError(
        error instanceof Error
          ? error.message
          : "Something went wrong. Please try again."
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="w-full">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-[#1F2937]">
          Create Account
        </h1>

        <p className="mt-2 text-sm text-[#6B7280]">
          Let&apos;s get started with your account.
        </p>
      </div>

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
            disabled={isLoading}
            onChange={(event) => {
              setEmail(event.target.value);

              if (emailError) {
                setEmailError(validateEmail(event.target.value));
              }

              setApiError("");
            }}
            onBlur={() => setEmailError(validateEmail(email))}
            placeholder="Enter your email"
            aria-invalid={Boolean(emailError)}
            aria-describedby={emailError ? "email-error" : undefined}
            className={`w-full rounded-md border px-4 py-3 text-sm text-[#1F2937] outline-none transition placeholder:text-[#9CA3AF]
              ${
                emailError
                  ? "border-red-500 focus:ring-2 focus:ring-red-100"
                  : "border-[#E5E7EB] focus:border-[#155DFC] focus:ring-2 focus:ring-[#155DFC]/10"
              }`}
          />

          {emailError && (
            <p id="email-error" className="text-xs text-red-500" role="alert">
              {emailError}
            </p>
          )}
        </div>

        {apiError && (
          <p className="text-xs text-red-500" role="alert">
            {apiError}
          </p>
        )}

        <button
          type="submit"
          disabled={isLoading}
          className="w-full rounded-md bg-[#155DFC] py-3 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isLoading ? "Sending Code..." : "Next"}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-[#6B7280]">
        Already have an account?{" "}
        <Link
          href="/login"
          className="font-semibold text-[#155DFC] hover:underline"
        >
          Login
        </Link>
      </p>
    </div>
  );
}
