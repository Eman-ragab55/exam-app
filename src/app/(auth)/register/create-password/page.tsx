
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

function LockIcon() {
  return (
    <svg
      width="15"
      height="15"
      viewBox="0 0 24 24"
      fill="none"
      stroke="#172033"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="4" y="10" width="16" height="11" rx="1" />
      <path d="M8 10V7a4 4 0 0 1 8 0v3" />
    </svg>
  );
}

function EyeIcon({ visible }: { visible: boolean }) {
  return (
    <svg
      width="17"
      height="17"
      viewBox="0 0 24 24"
      fill="none"
      stroke="#172033"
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
    `h-[42px] w-full border bg-white pl-9 pr-10 text-[12px] text-[#172033] outline-none transition placeholder:text-[#AEB3C0] ${
      errors[field]
        ? "border-[#C43D43] bg-[#FFF5F5]"
        : "border-[#172033] focus:border-[#2049C7]"
    }`;

  return (
    <div className="relative w-full">
      {/* Security Icon */}
      <div className="absolute -right-[42px] -top-[78px] z-10 flex size-[53px] rotate-[8deg] items-center justify-center border-2 border-[#172033] bg-[#DCE5FF] shadow-[4px_4px_0px_#172033]">
        <svg
          width="26"
          height="26"
          viewBox="0 0 24 24"
          fill="none"
          stroke="#172033"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M12 3 19 6v5c0 5-3 8-7 10-4-2-7-5-7-10V6l7-3Z" />
          <path d="m9 12 2 2 4-4" />
        </svg>
      </div>

      {/* Progress Steps */}
      <div className="mb-5 flex items-center justify-between px-1">
        {[0, 1, 2, 3].map((step, index) => (
          <div key={step} className="flex flex-1 items-center">
            <div
              className={`size-[13px] shrink-0 rotate-45 border-2 ${
                index < 3
                  ? "border-[#172033] bg-[#2049C7]"
                  : "border-[#172033] bg-[#FFD84A]"
              }`}
            />

            {index < 3 && (
              <div className="mx-2 h-px flex-1 border-t border-[#172033]" />
            )}
          </div>
        ))}
      </div>

      {/* Heading */}
      <div>
        <h1 className="text-[30px] font-bold leading-tight tracking-tight text-[#172033]">
          Create Account
        </h1>

        <div className="mt-2 h-[4px] w-[105px] -rotate-[3deg] rounded-full bg-[#FF8068]" />
      </div>

      {/* Subtitle */}
      <h2 className="mb-5 mt-5 text-base font-bold text-[#2049C7]">
        Create a strong password
      </h2>

      <form onSubmit={handleSubmit} noValidate className="space-y-5">
        {/* Password */}
        <div className="space-y-2">
          <label
            htmlFor="password"
            className="block font-mono text-[11px] font-semibold text-[#172033]"
          >
            Password<span className="text-[#FF8068]">*</span>
          </label>

          <div className="relative">
            <div className="absolute left-3 top-1/2 -translate-y-1/2">
              <LockIcon />
            </div>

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
              placeholder="********"
              aria-invalid={Boolean(errors.password)}
              className={inputClass("password")}
            />

            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              className="absolute right-3 top-1/2 -translate-y-1/2"
              aria-label={showPassword ? "Hide password" : "Show password"}
            >
              <EyeIcon visible={showPassword} />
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
            className="block font-mono text-[11px] font-semibold text-[#172033]"
          >
            Confirm Password<span className="text-[#FF8068]">*</span>
          </label>

          <div className="relative">
            <div className="absolute left-3 top-1/2 -translate-y-1/2">
              <LockIcon />
            </div>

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
              placeholder="********"
              aria-invalid={Boolean(errors.confirmPassword)}
              className={inputClass("confirmPassword")}
            />

            <button
              type="button"
              onClick={() =>
                setShowConfirmPassword((prev) => !prev)
              }
              className="absolute right-3 top-1/2 -translate-y-1/2"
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
            <p className="text-[10px] text-[#C43D43]" role="alert">
              {errors.confirmPassword}
            </p>
          )}
        </div>

        {/* API Message */}
        {message && (
          <p
            className="text-center text-[10px] text-[#C43D43]"
            role="alert"
          >
            {message}
          </p>
        )}

        {/* Create Account Button */}
        <button
          type="submit"
          disabled={isLoading}
          className="mt-2 h-[44px] w-full border border-[#172033] bg-[#2049C7] text-[12px] font-bold text-white shadow-[4px_4px_0px_#172033] transition hover:bg-[#193EAE] active:translate-y-[2px] active:shadow-none disabled:cursor-not-allowed disabled:opacity-60"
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
