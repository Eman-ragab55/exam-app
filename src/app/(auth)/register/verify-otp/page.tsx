
"use client";

import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { apiRequest } from "@/src/lib/apis/api";

function VerifyOTPContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const email = searchParams.get("email") ?? "";

  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const [timeLeft, setTimeLeft] = useState(60);
  const [error, setError] = useState("");
  const [isVerifying, setIsVerifying] = useState(false);
  const [isResending, setIsResending] = useState(false);

  useEffect(() => {
    if (timeLeft <= 0) return;

    const timer = setInterval(() => {
      setTimeLeft((prev) => Math.max(prev - 1, 0));
    }, 1000);

    return () => clearInterval(timer);
  }, [timeLeft]);

  const handleChange = (value: string, index: number) => {
    if (!/^\d?$/.test(value)) return;

    const updatedOTP = [...otp];
    updatedOTP[index] = value;

    setOtp(updatedOTP);
    setError("");

    if (value && index < 5) {
      document.getElementById(`otp-${index + 1}`)?.focus();
    }
  };

  const handleKeyDown = (
    event: React.KeyboardEvent<HTMLInputElement>,
    index: number
  ) => {
    if (event.key === "Backspace" && !otp[index] && index > 0) {
      document.getElementById(`otp-${index - 1}`)?.focus();
    }
  };

  const handleResend = async () => {
    if (!email || isResending) return;

    setIsResending(true);
    setError("");

    try {
      await apiRequest("/api/auth/send-email-verification", {
        method: "POST",
        body: { email },
      });

      setOtp(["", "", "", "", "", ""]);
      setTimeLeft(60);
      document.getElementById("otp-0")?.focus();
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Failed to resend the code. Please try again."
      );
    } finally {
      setIsResending(false);
    }
  };

  const handleVerify = async (
    event: React.FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    if (!email) {
      setError("Email is missing. Please go back and enter your email.");
      return;
    }

    if (otp.some((digit) => digit === "")) {
      setError("Please enter the complete 6-digit code");
      return;
    }

    setIsVerifying(true);
    setError("");

    try {
      await apiRequest("/api/auth/confirm-email-verification", {
        method: "POST",
        body: {
          email,
          code: otp.join(""),
        },
      });

      const params = new URLSearchParams({ email });

      router.push(`/register/personal-info?${params.toString()}`);
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Invalid verification code. Please try again."
      );
    } finally {
      setIsVerifying(false);
    }
  };

  const isOTPComplete = otp.every((digit) => digit !== "");

  return (
    <div className="relative w-full">
      {/* Top Right Icon */}
      <div className="absolute -right-[43px] -top-[37px] z-10 flex size-[54px] rotate-[7deg] items-center justify-center border-2 border-[#172033] bg-[#75D8AA] shadow-[4px_4px_0px_#172033]">
        <svg
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="none"
          stroke="#172033"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M6 3h9l4 4v14H6z" />
          <path d="M14 3v5h5" />
          <path d="M9 12h7M9 16h7" />
        </svg>
      </div>

      {/* Progress Steps */}
      <div className="mb-5 flex items-center justify-between px-1">
        {[0, 1, 2, 3].map((step, index) => (
          <div key={step} className="flex flex-1 items-center">
            <div
              className={`size-[13px] shrink-0 rotate-45 border-2 ${
                index === 0
                  ? "border-[#172033] bg-[#2049C7]"
                  : index === 1
                    ? "border-[#172033] bg-[#FFD84A]"
                    : "border-[#AEB3C0] bg-white"
              }`}
            />

            {index < 3 && (
              <div
                className={`mx-2 h-px flex-1 ${
                  index === 0
                    ? "border-t border-[#172033]"
                    : "border-t border-dashed border-[#AEB3C0]"
                }`}
              />
            )}
          </div>
        ))}
      </div>

      {/* Main Heading */}
      <div>
        <h1 className="text-[30px] font-bold leading-tight tracking-tight text-[#172033]">
          Create Account
        </h1>

        <div className="mt-2 h-[4px] w-[105px] -rotate-[3deg] rounded-full bg-[#FF8068]" />
      </div>

      {/* OTP Heading */}
      <div className="mt-5">
        <h2 className="text-base font-bold text-[#2049C7]">
          Verify OTP
        </h2>

        <p className="mt-1 text-[11px] leading-5 text-[#374151]">
          Please enter the 6-digits code we have sent to:
        </p>

        <div className="mt-1 flex flex-wrap items-center gap-1 text-[11px]">
          <span className="font-bold text-[#172033]">
            {email || "Loading email..."}.
          </span>

          <Link
            href="/register"
            className="font-semibold text-[#2049C7] underline"
          >
            Edit
          </Link>
        </div>
      </div>

      {/* OTP Form */}
      <form onSubmit={handleVerify} className="mt-5">
        {/* OTP Inputs */}
        <div className="flex justify-between gap-1.5 sm:gap-2">
          {otp.map((digit, index) => (
            <input
              key={index}
              id={`otp-${index}`}
              type="text"
              inputMode="numeric"
              maxLength={1}
              value={digit}
              disabled={isVerifying}
              onChange={(event) =>
                handleChange(event.target.value, index)
              }
              onKeyDown={(event) => handleKeyDown(event, index)}
              aria-label={`OTP digit ${index + 1}`}
              className={`h-[48px] min-w-0 flex-1 border-2 text-center text-lg font-bold text-[#172033] outline-none transition ${
                error
                  ? "border-[#C43D43] bg-[#FFF5F5]"
                  : digit
                    ? "border-[#172033] bg-[#FFD84A]"
                    : "border-dashed border-[#AEB3C0] bg-white focus:border-solid focus:border-[#2049C7]"
              }`}
            />
          ))}
        </div>

        {error && (
          <p
            className="mt-2 text-center text-[10px] text-[#C43D43]"
            role="alert"
          >
            {error}
          </p>
        )}

        {/* Countdown */}
        <div className="mt-4 text-center text-[10px] text-[#374151]">
          {timeLeft > 0 ? (
            <p>
              You can request another code in:{" "}
              <span className="bg-[#FFF0A6] px-1 font-bold text-[#172033]">
                {timeLeft}s
              </span>
            </p>
          ) : (
            <button
              type="button"
              onClick={handleResend}
              disabled={isResending}
              className="font-bold text-[#2049C7] underline disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isResending ? "Sending Code..." : "Resend Code"}
            </button>
          )}
        </div>

        {/* Verify Button */}
        <button
          type="submit"
          disabled={!isOTPComplete || isVerifying || !email}
          className="mt-5 h-[43px] w-full border border-[#172033] bg-[#2049C7] text-xs font-bold text-white shadow-[3px_4px_0px_#172033] transition hover:bg-[#193EAE] active:translate-y-[2px] active:shadow-none disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isVerifying ? "Verifying..." : "Verify Code"}
        </button>
      </form>
    </div>
  );
}

export default function VerifyOTPPage() {
  return (
    <Suspense fallback={null}>
      <VerifyOTPContent />
    </Suspense>
  );
}
