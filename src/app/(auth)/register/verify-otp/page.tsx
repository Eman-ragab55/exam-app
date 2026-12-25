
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
    <div className="w-full">
      <div className="mb-7">
        <h1 className="text-2xl font-bold tracking-tight text-[#1F2937]">
          Verify OTP
        </h1>

        <p className="mt-2 text-sm leading-6 text-[#6B7280]">
          Please enter the 6-digits code we have sent to:
        </p>

        <div className="mt-1 flex flex-wrap items-center gap-2 text-sm">
          <span className="font-semibold text-[#1F2937]">
            {email || "Loading email..."}
          </span>

          <Link
            href="/register"
            className="font-medium text-[#2049C7] underline underline-offset-2"
          >
            Edit
          </Link>
        </div>
      </div>

      <form onSubmit={handleVerify} className="space-y-5">
        <div className="flex justify-between gap-2">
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
              className={`h-12 min-w-0 flex-1 rounded-md border text-center text-lg font-semibold text-[#1F2937] outline-none transition focus:border-[#2049C7] ${
                error
                  ? "border-[#C43D43] bg-[#FFF5F5]"
                  : "border-[#D1D5DB] bg-white"
              }`}
            />
          ))}
        </div>

        {error && (
          <p className="text-center text-xs text-[#C43D43]" role="alert">
            {error}
          </p>
        )}

        <div className="text-center text-xs text-[#6B7280]">
          {timeLeft > 0 ? (
            <p>
              You can request another code in:{" "}
              <span className="font-semibold text-[#2049C7]">
                {timeLeft}s
              </span>
            </p>
          ) : (
            <button
              type="button"
              onClick={handleResend}
              disabled={isResending}
              className="font-semibold text-[#2049C7] underline disabled:opacity-60"
            >
              {isResending ? "Sending Code..." : "Resend Code"}
            </button>
          )}
        </div>

        <button
          type="submit"
          disabled={!isOTPComplete || isVerifying || !email}
          className="h-11 w-full rounded-md bg-[#2049C7] text-sm font-semibold text-white transition hover:bg-[#193EAE] disabled:cursor-not-allowed disabled:opacity-60"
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
