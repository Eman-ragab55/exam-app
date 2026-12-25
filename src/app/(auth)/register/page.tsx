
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

  const inputClass = `h-[44px] w-full border bg-white px-3 text-sm text-[#172033] outline-none transition placeholder:text-[#9CA3AF]`;

  return (
    <div className="w-full">
      <div className="mb-9">
        <h1 className="text-[28px] font-bold tracking-tight text-[#172033]">
          Create Account
        </h1>
      </div>

      <form onSubmit={handleSubmit} noValidate className="space-y-7">
        <div className="space-y-2">
          <label
            htmlFor="email"
            className="block text-xs font-semibold text-[#172033]"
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
            placeholder="user@example.com"
            autoComplete="email"
            aria-invalid={Boolean(emailError)}
            aria-describedby={emailError ? "email-error" : undefined}
            className={`${inputClass} ${
              emailError
                ? "border-[#C43D43] bg-[#FFF5F5] focus:ring-1 focus:ring-[#C43D43]"
                : "border-[#D1D5DB] focus:border-[#2049C7] focus:ring-1 focus:ring-[#2049C7]"
            }`}
          />

          {emailError && (
            <p
              id="email-error"
              className="text-xs font-medium text-[#C43D43]"
              role="alert"
            >
              {emailError}
            </p>
          )}
        </div>

        {apiError && (
          <div
            className="border border-[#C43D43] bg-[#FFF0F0] px-3 py-3 text-xs font-medium text-[#A83238]"
            role="alert"
          >
            {apiError}
          </div>
        )}

        <button
          type="submit"
          disabled={isLoading}
          className="w-full border border-[#172033] bg-[#2049C7] py-3 text-sm font-semibold text-white shadow-[3px_4px_0px_#172033] transition hover:bg-[#193EAE] active:translate-y-[2px] active:shadow-none disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isLoading ? "Sending Code..." : "Next"}
        </button>
      </form>

      <div className="my-6 border-t border-dashed border-[#D1D5DB]" />

      <p className="text-center text-xs text-[#374151]">
        Already have an account?{" "}
        <Link
          href="/login"
          className="font-semibold text-[#2049C7] hover:underline"
        >
          Login
        </Link>
      </p>
    </div>
  );
}
