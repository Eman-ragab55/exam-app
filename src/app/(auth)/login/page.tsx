
"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

interface FormErrors {
  username?: string;
  password?: string;
}

export default function LoginPage() {
  const router = useRouter();

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<FormErrors>({});
  const [formError, setFormError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const validateForm = () => {
    const newErrors: FormErrors = {};

    if (!username.trim()) {
      newErrors.username = "Your username is required";
    }

    if (!password.trim()) {
      newErrors.password = "Your password is required";
    }

    setErrors(newErrors);

    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError("");

    if (!validateForm()) return;

    try {
      setIsLoading(true);

      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          username: username.trim(),
          password,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setFormError(data.message || "Invalid username or password");
        return;
      }

      router.push("/");
      router.refresh();
    } catch {
      setFormError("Something went wrong. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const inputClass = (hasError: boolean) =>
    `h-[42px] w-full border bg-white pl-9 pr-3 text-xs text-[#172033] outline-none transition placeholder:text-[#9CA3AF] ${
      hasError
        ? "border-[#C43D43] bg-[#FFF5F5] focus:ring-1 focus:ring-[#C43D43]"
        : "border-[#172033] focus:border-[#2049C7]"
    }`;

  return (
    <div className="w-full">
      {/* Heading */}
      <div className="mb-7">
        <h1 className="text-[32px] font-bold tracking-tight text-[#172033]">
          Login
        </h1>

        <div className="mt-1 h-[4px] w-[105px] -rotate-[3deg] rounded-full bg-[#FF8068]" />
      </div>

      <form onSubmit={handleSubmit} noValidate className="space-y-5">
        {/* Username */}
        <div className="space-y-1.5">
          <label
            htmlFor="username"
            className="block text-[10px] font-semibold text-[#172033]"
          >
            Username
          </label>

          <div className="relative">
            <svg
              className={`absolute left-3 top-1/2 -translate-y-1/2 ${
                errors.username ? "text-[#C43D43]" : "text-[#172033]"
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
              <circle cx="12" cy="8" r="4" />
              <path d="M5 21a7 7 0 0 1 14 0" />
            </svg>

            <input
              id="username"
              name="username"
              type="text"
              value={username}
              onChange={(event) => {
                setUsername(event.target.value);
                setErrors((prev) => ({
                  ...prev,
                  username: undefined,
                }));
                setFormError("");
              }}
              placeholder="user123"
              className={inputClass(Boolean(errors.username))}
            />
          </div>

          {errors.username && (
            <p className="text-[10px] font-medium text-[#C43D43]" role="alert">
              {errors.username}
            </p>
          )}
        </div>

        {/* Password */}
        <div className="space-y-1.5">
          <label
            htmlFor="password"
            className="block text-[10px] font-semibold text-[#172033]"
          >
            Password
          </label>

          <div className="relative">
            <svg
              className={`absolute left-3 top-1/2 -translate-y-1/2 ${
                errors.password ? "text-[#C43D43]" : "text-[#172033]"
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
              placeholder="********"
              className={`${inputClass(Boolean(errors.password))} pr-10`}
            />

            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-[#172033]"
              aria-label={showPassword ? "Hide password" : "Show password"}
            >
              {showPassword ? (
                <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M3 3l18 18" />
                  <path d="M10.6 10.6a2 2 0 0 0 2.8 2.8" />
                  <path d="M9.9 5.2A11 11 0 0 1 12 5c5 0 9 7 9 7a15 15 0 0 1-3.1 3.8" />
                  <path d="M6.2 6.2C4.1 7.6 3 12 3 12s4 7 9 7a9 9 0 0 0 3-.5" />
                </svg>
              ) : (
                <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7-10-7-10-7Z" />
                  <circle cx="12" cy="12" r="3" />
                  <path d="m3 3 18 18" />
                </svg>
              )}
            </button>
          </div>

          {errors.password && (
            <p className="text-[10px] font-medium text-[#C43D43]" role="alert">
              {errors.password}
            </p>
          )}

          <div className="flex justify-end pt-1">
            <Link
              href="/forgot-password"
              className="text-[10px] font-medium text-[#2049C7] underline"
            >
              Forgot your password?
            </Link>
          </div>
        </div>

        {/* General Error */}
        {formError && (
          <div
            className="flex min-h-[42px] items-center gap-2 border border-[#C43D43] bg-[#FFF0F0] px-3 text-[11px] font-semibold text-[#A83238]"
            role="alert"
          >
            <svg
              width="15"
              height="15"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <circle cx="12" cy="12" r="9" />
              <path d="M12 8v4M12 16h.01" />
            </svg>

            {formError}
          </div>
        )}

        {/* Login Button */}
        <button
          type="submit"
          disabled={isLoading}
          className="w-full border border-[#172033] bg-[#2049C7] py-3 text-xs font-bold text-white shadow-[3px_4px_0px_#172033] transition hover:bg-[#193EAE] active:translate-y-[2px] active:shadow-none disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isLoading ? "Logging in..." : "Login"}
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
