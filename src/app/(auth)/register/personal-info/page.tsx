
"use client";

import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";

interface FormData {
  firstName: string;
  lastName: string;
  username: string;
  phone: string;
}

type FormErrors = Partial<Record<keyof FormData, string>>;

function PersonalInfoContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const email = searchParams.get("email") ?? "";

  const [formData, setFormData] = useState<FormData>({
    firstName: "",
    lastName: "",
    username: "",
    phone: "",
  });

  const [errors, setErrors] = useState<FormErrors>({});

  const validateForm = () => {
    const newErrors: FormErrors = {};

    if (!formData.firstName.trim()) {
      newErrors.firstName = "First name is required";
    }

    if (!formData.lastName.trim()) {
      newErrors.lastName = "Last name is required";
    }

    if (!formData.username.trim()) {
      newErrors.username = "Username is required";
    } else if (!/^[a-zA-Z0-9_]{3,20}$/.test(formData.username.trim())) {
      newErrors.username =
        "Username must be 3-20 characters (letters, numbers, _)";
    }

    const phone = formData.phone.trim();

    if (!phone) {
      newErrors.phone = "Phone number is required";
    } else if (
      !/^1[0125][0-9]{8}$/.test(phone) &&
      !/^01[0125][0-9]{8}$/.test(phone)
    ) {
      newErrors.phone = "Please enter a valid Egyptian phone number";
    }

    setErrors(newErrors);

    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (field: keyof FormData, value: string) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));

    setErrors((prev) => ({
      ...prev,
      [field]: undefined,
    }));
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!email) {
      setErrors({});
      alert("Email is missing. Please go back and verify your email.");
      return;
    }

    if (!validateForm()) return;

    const phoneNumber = formData.phone.trim().replace(/^0/, "");

    const params = new URLSearchParams({
      email,
      firstName: formData.firstName.trim(),
      lastName: formData.lastName.trim(),
      username: formData.username.trim(),
      phone: `+20${phoneNumber}`,
    });

    router.push(`/register/create-password?${params.toString()}`);
  };

  const inputClass = (field: keyof FormData) =>
    `h-[39px] w-full border bg-white px-3 text-[11px] text-[#172033] outline-none transition placeholder:text-[#9CA3AF] ${
      errors[field]
        ? "border-[#C43D43] bg-[#FFF5F5]"
        : "border-[#172033] focus:border-[#2049C7]"
    }`;

  return (
    <div className="relative w-full">
      {/* Top Right Icon */}
      <div className="absolute -right-[43px] -top-[37px] z-10 flex size-[54px] rotate-[7deg] items-center justify-center border-2 border-[#172033] bg-[#FF8068] shadow-[4px_4px_0px_#172033]">
        <svg
          width="25"
          height="25"
          viewBox="0 0 24 24"
          fill="none"
          stroke="#172033"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <rect x="3" y="4" width="18" height="16" rx="1" />
          <circle cx="9" cy="10" r="2.5" />
          <path d="M5.5 17c.7-2 2-3 3.5-3s2.8 1 3.5 3" />
          <path d="M15 9h3M15 13h3" />
        </svg>
      </div>

      {/* Progress Steps */}
      <div className="mb-5 flex items-center justify-between px-1">
        {[0, 1, 2, 3].map((step, index) => (
          <div key={step} className="flex flex-1 items-center">
            <div
              className={`size-[13px] shrink-0 rotate-45 border-2 ${
                index < 2
                  ? "border-[#172033] bg-[#2049C7]"
                  : index === 2
                    ? "border-[#172033] bg-[#FFD84A]"
                    : "border-[#AEB3C0] bg-white"
              }`}
            />

            {index < 3 && (
              <div
                className={`mx-2 h-px flex-1 ${
                  index < 2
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

      {/* Section Heading */}
      <div className="mb-5 mt-5">
        <h2 className="text-base font-bold text-[#2049C7]">
          Tell us more about you
        </h2>
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        {/* First Name & Last Name */}
        <div className="grid grid-cols-2 gap-3">
          {/* First Name */}
          <div className="min-w-0 space-y-2">
            <label
              htmlFor="firstName"
              className="block text-[10px] font-semibold text-[#172033]"
            >
              First name<span className="text-[#FF8068]">*</span>
            </label>

            <input
              id="firstName"
              name="firstName"
              type="text"
              value={formData.firstName}
              onChange={(event) =>
                handleChange("firstName", event.target.value)
              }
              placeholder="Ahmed"
              aria-invalid={Boolean(errors.firstName)}
              className={inputClass("firstName")}
            />

            {errors.firstName && (
              <p className="text-[9px] text-[#C43D43]" role="alert">
                {errors.firstName}
              </p>
            )}
          </div>

          {/* Last Name */}
          <div className="min-w-0 space-y-2">
            <label
              htmlFor="lastName"
              className="block text-[10px] font-semibold text-[#172033]"
            >
              Last name<span className="text-[#FF8068]">*</span>
            </label>

            <input
              id="lastName"
              name="lastName"
              type="text"
              value={formData.lastName}
              onChange={(event) =>
                handleChange("lastName", event.target.value)
              }
              placeholder="Abdullah"
              aria-invalid={Boolean(errors.lastName)}
              className={inputClass("lastName")}
            />

            {errors.lastName && (
              <p className="text-[9px] text-[#C43D43]" role="alert">
                {errors.lastName}
              </p>
            )}
          </div>
        </div>

        {/* Username */}
        <div className="space-y-2">
          <label
            htmlFor="username"
            className="block text-[10px] font-semibold text-[#172033]"
          >
            Username<span className="text-[#FF8068]">*</span>
          </label>

          <div className="relative">
            <svg
              className="absolute left-3 top-1/2 -translate-y-1/2"
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#172033"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <circle cx="12" cy="8" r="4" />
              <path d="M5 21v-2a7 7 0 0 1 14 0v2" />
            </svg>

            <input
              id="username"
              name="username"
              type="text"
              value={formData.username}
              onChange={(event) =>
                handleChange("username", event.target.value)
              }
              placeholder="user123"
              aria-invalid={Boolean(errors.username)}
              className={`${inputClass("username")} pl-9`}
            />
          </div>

          {errors.username && (
            <p className="text-[9px] text-[#C43D43]" role="alert">
              {errors.username}
            </p>
          )}
        </div>

        {/* Phone */}
        <div className="space-y-2">
          <label
            htmlFor="phone"
            className="block text-[10px] font-semibold text-[#172033]"
          >
            Phone
          </label>

          <div className="flex w-full">
            {/* Country Code */}
            <div className="flex h-[39px] shrink-0 items-center gap-1 border border-r-0 border-[#172033] bg-[#F5F6FC] px-2 text-[10px] font-semibold text-[#172033]">
              <span aria-hidden="true">🇪🇬</span>
              <span>EG (+20)</span>

              <svg
                width="10"
                height="10"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                aria-hidden="true"
              >
                <path d="m6 9 6 6 6-6" />
              </svg>
            </div>

            {/* Phone Input */}
            <input
              id="phone"
              name="phone"
              type="tel"
              inputMode="numeric"
              value={formData.phone}
              onChange={(event) =>
                handleChange("phone", event.target.value)
              }
              placeholder="1012345678"
              aria-invalid={Boolean(errors.phone)}
              className={`h-[39px] min-w-0 flex-1 border px-3 text-[11px] text-[#172033] outline-none transition placeholder:text-[#9CA3AF] ${
                errors.phone
                  ? "border-[#C43D43] bg-[#FFF5F5]"
                  : "border-[#172033] focus:border-[#2049C7]"
              }`}
            />
          </div>

          {errors.phone && (
            <p className="text-[9px] text-[#C43D43]" role="alert">
              {errors.phone}
            </p>
          )}
        </div>

        {/* Next Button */}
        <button
          type="submit"
          className="flex h-[43px] w-full items-center justify-center gap-2 border border-[#172033] bg-[#2049C7] text-xs font-bold text-white shadow-[3px_4px_0px_#172033] transition hover:bg-[#193EAE] active:translate-y-[2px] active:shadow-none"
        >
          Next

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
            <path d="m9 18 6-6-6-6" />
          </svg>
        </button>
      </form>
    </div>
  );
}

export default function PersonalInfoPage() {
  return (
    <Suspense fallback={null}>
      <PersonalInfoContent />
    </Suspense>
  );
}
