
"use client";

import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { apiRequest } from "@/src/lib/apis/api";

interface FormErrors {
  password?: string;
  confirmPassword?: string;
}

interface RegistrationData {
  email: string;
  firstName: string;
  lastName: string;
  username: string;
  phone: string;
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

function CreatePasswordContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [errors, setErrors] = useState<FormErrors>({});
  const [message, setMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const registrationData: RegistrationData = {
    email: searchParams.get("email") ?? "",
    firstName: searchParams.get("firstName") ?? "",
    lastName: searchParams.get("lastName") ?? "",
    username: searchParams.get("username") ?? "",
    phone: searchParams.get("phone") ?? "",
  };

  const validateForm = () => {
    const newErrors: FormErrors = {};

    if (!password) {
      newErrors.password = "Password is required";
    } else if (password.length < 8) {
      newErrors.password = "Password must be at least 8 characters";
    } else if (!/[A-Z]/.test(password)) {
      newErrors.password = "Password must contain an uppercase letter";
    } else if (!/[a-z]/.test(password)) {
      newErrors.password = "Password must contain a lowercase letter";
    } else if (!/[0-9]/.test(password)) {
      newErrors.password = "Password must contain a number";
    }

    if (!confirmPassword) {
      newErrors.confirmPassword = "Please confirm your password";
    } else if (password !== confirmPassword) {
      newErrors.confirmPassword = "Passwords do not match";
    }

    setErrors(newErrors);

    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (
    event: React.FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();
    setMessage("");

    if (!validateForm()) return;

    const {
      email,
      firstName,
      lastName,
      username,
      phone,
    } = registrationData;

    if (!email || !firstName || !lastName || !username || !phone) {
      setMessage(
        "Some registration information is missing. Please go back and complete your details."
      );
      return;
    }

    setIsLoading(true);

    try {
      await apiRequest("/api/auth/register", {
        method: "POST",
        body: {
          username,
          email,
          password,
          confirmPassword,
          firstName,
          lastName,
          phone,
        },
      });

      router.push("/login?registered=true");
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "Account creation failed. Please try again."
      );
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
      <div className="mb-7">
        <h1 className="text-2xl font-bold tracking-tight text-[#1F2937]">
          Create Account
        </h1>

        <p className="mt-2 text-sm text-[#6B7280]">
          Create a strong password
        </p>
      </div>

      <form onSubmit={handleSubmit} noValidate className="space-y-5">
        {/* Password */}
        <div className="space-y-2">
          <label
            htmlFor="password"
            className="block text-sm font-medium text-[#374151]"
          >
            Password <span className="text-[#C43D43]">*</span>
          </label>

          <div className="relative">
            <input
              id="password"
              name="password"
              type={showPassword ? "text" : "password"}
              value={password}
              disabled={isLoading}
              onChange={(event) => {
                setPassword(event.target.value);
                setErrors((prev) => ({
                  ...prev,
                  password: undefined,
                }));
                setMessage("");
              }}
              placeholder="Enter your password"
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
            Use at least 8 characters, including uppercase, lowercase, and a number.
          </p>
        </div>

        {/* Confirm Password */}
        <div className="space-y-2">
          <label
            htmlFor="confirmPassword"
            className="block text-sm font-medium text-[#374151]"
          >
            Confirm Password <span className="text-[#C43D43]">*</span>
          </label>

          <div className="relative">
            <input
              id="confirmPassword"
              name="confirmPassword"
              type={showConfirmPassword ? "text" : "password"}
              value={confirmPassword}
              disabled={isLoading}
              onChange={(event) => {
                setConfirmPassword(event.target.value);
                setErrors((prev) => ({
                  ...prev,
                  confirmPassword: undefined,
                }));
                setMessage("");
              }}
              placeholder="Confirm your password"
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

        {/* API Error */}
        {message && (
          <p
            className="rounded-md bg-[#FFF5F5] p-3 text-xs text-[#C43D43]"
            role="alert"
          >
            {message}
          </p>
        )}

        {/* Create Account Button */}
        <button
          type="submit"
          disabled={isLoading}
          className="h-11 w-full rounded-md bg-[#2049C7] text-sm font-semibold text-white transition hover:bg-[#193EAE] active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isLoading ? "Creating Account..." : "Create Account"}
        </button>
      </form>
    </div>
  );
}

export default function CreatePasswordPage() {
  return (
    <Suspense fallback={null}>
      <CreatePasswordContent />
    </Suspense>
  );
}
