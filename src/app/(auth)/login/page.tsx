"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

interface FormErrors {
  username?: string;
  password?: string;
}

interface LoginResponse {
  message?: string;
}

interface ProfileResponse {
  payload?: {
    user?: {
      role?: string;
    };
  };
  message?: string;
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

      // Step 1: Login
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

      const data: LoginResponse = await response.json();

      if (!response.ok) {
        setFormError(data.message || "Invalid username or password");
        return;
      }

      // Step 2: Get the logged-in user's profile
      const profileResponse = await fetch("/api/users/profile", {
        method: "GET",
        headers: {
          Accept: "application/json",
        },
        cache: "no-store",
      });

      const profileData: ProfileResponse =
        await profileResponse.json();

      if (!profileResponse.ok) {
        setFormError(
          profileData.message ||
            "Login successful, but failed to verify your account role."
        );
        return;
      }

      // Step 3: Read the actual role from the profile response
      const role = profileData.payload?.user?.role?.toUpperCase();

      if (!role) {
        setFormError("Could not determine your account role. Please try again.");
        return;
      }

      // Step 4: Redirect based on the user's role
      if (role === "ADMIN" || role === "SUPER_ADMIN") {
        router.push("/admin");
      } else {
        router.push("/dashboard");
      }

      router.refresh();
    } catch {
      setFormError("Something went wrong. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const inputClass = (hasError: boolean) =>
    `h-[44px] w-full border px-3 text-sm text-[#172033] outline-none transition placeholder:text-[#9CA3AF] ${
      hasError
        ? "border-[#C43D43] bg-[#FFF5F5] focus:ring-1 focus:ring-[#C43D43]"
        : "border-[#D1D5DB] bg-white focus:border-[#2049C7] focus:ring-1 focus:ring-[#2049C7]"
    }`;

  return (
    <div className="w-full">
      <div className="mb-8">
        <h1 className="text-[28px] font-bold tracking-tight text-[#172033]">
          Login
        </h1>
      </div>

      <form onSubmit={handleSubmit} noValidate className="space-y-5">
        <div className="space-y-2">
          <label
            htmlFor="username"
            className="block text-xs font-semibold text-[#172033]"
          >
            Username
          </label>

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
            autoComplete="username"
            className={inputClass(Boolean(errors.username))}
          />

          {errors.username && (
            <p className="text-xs font-medium text-[#C43D43]" role="alert">
              {errors.username}
            </p>
          )}
        </div>

        <div className="space-y-2">
          <label
            htmlFor="password"
            className="block text-xs font-semibold text-[#172033]"
          >
            Password
          </label>

          <div className="relative">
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
              autoComplete="current-password"
              className={`${inputClass(Boolean(errors.password))} pr-11`}
            />

            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-[#6B7280] transition hover:text-[#2049C7]"
              aria-label={showPassword ? "Hide password" : "Show password"}
            >
              {showPassword ? (
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.7"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M3 3l18 18" />
                  <path d="M10.6 10.6a2 2 0 0 0 2.8 2.8" />
                  <path d="M9.9 5.2A11 11 0 0 1 12 5c5 0 9 7 9 7a15 15 0 0 1-3.1 3.8" />
                  <path d="M6.2 6.2C4.1 7.6 3 12 3 12s4 7 9 7a9 9 0 0 0 3-.5" />
                </svg>
              ) : (
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.7"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7-10-7-10-7Z" />
                  <circle cx="12" cy="12" r="3" />
                </svg>
              )}
            </button>
          </div>

          {errors.password && (
            <p className="text-xs font-medium text-[#C43D43]" role="alert">
              {errors.password}
            </p>
          )}

          <div className="flex justify-end pt-1">
            <Link
              href="/forgot-password"
              className="text-xs font-medium text-[#2049C7] hover:underline"
            >
              Forgot your password?
            </Link>
          </div>
        </div>

        {formError && (
          <div
            className="flex min-h-[42px] items-center gap-2 border border-[#C43D43] bg-[#FFF0F0] px-3 text-xs font-medium text-[#A83238]"
            role="alert"
          >
            <svg
              width="16"
              height="16"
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

        <button
          type="submit"
          disabled={isLoading}
          className="w-full border border-[#172033] bg-[#2049C7] py-3 text-sm font-semibold text-white shadow-[3px_4px_0px_#172033] transition hover:bg-[#193EAE] active:translate-y-[2px] active:shadow-none disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isLoading ? "Logging in..." : "Login"}
        </button>
      </form>

      <div className="my-6 border-t border-dashed border-[#D1D5DB]" />

      <p className="text-center text-xs text-[#374151]">
        Don’t have an account?{" "}
        <Link
          href="/register"
          className="font-semibold text-[#2049C7] hover:underline"
        >
          Create yours
        </Link>
      </p>
    </div>
  );
}