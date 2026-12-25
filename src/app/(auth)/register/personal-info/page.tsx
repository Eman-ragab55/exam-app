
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
    `h-11 w-full rounded-md border bg-white px-3 text-sm text-[#1F2937] outline-none transition placeholder:text-[#9CA3AF] focus:border-[#2049C7] ${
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
          Tell us more about you
        </p>
      </div>

      <form onSubmit={handleSubmit} noValidate className="space-y-5">
        {/* First Name and Last Name */}
        <div className="grid grid-cols-2 gap-3">
          <div className="min-w-0 space-y-2">
            <label
              htmlFor="firstName"
              className="block text-sm font-medium text-[#374151]"
            >
              First name <span className="text-[#C43D43]">*</span>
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
              <p className="text-xs text-[#C43D43]" role="alert">
                {errors.firstName}
              </p>
            )}
          </div>

          <div className="min-w-0 space-y-2">
            <label
              htmlFor="lastName"
              className="block text-sm font-medium text-[#374151]"
            >
              Last name <span className="text-[#C43D43]">*</span>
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
              <p className="text-xs text-[#C43D43]" role="alert">
                {errors.lastName}
              </p>
            )}
          </div>
        </div>

        {/* Username */}
        <div className="space-y-2">
          <label
            htmlFor="username"
            className="block text-sm font-medium text-[#374151]"
          >
            Username <span className="text-[#C43D43]">*</span>
          </label>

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
            className={inputClass("username")}
          />

          {errors.username && (
            <p className="text-xs text-[#C43D43]" role="alert">
              {errors.username}
            </p>
          )}
        </div>

        {/* Phone */}
        <div className="space-y-2">
          <label
            htmlFor="phone"
            className="block text-sm font-medium text-[#374151]"
          >
            Phone <span className="text-[#C43D43]">*</span>
          </label>

          <div className="flex w-full">
            <div className="flex h-11 shrink-0 items-center rounded-l-md border border-r-0 border-[#D1D5DB] bg-[#F9FAFB] px-3 text-sm font-medium text-[#374151]">
              <span className="mr-2" aria-hidden="true">
                🇪🇬
              </span>
              EG (+20)
            </div>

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
              className={`h-11 min-w-0 flex-1 rounded-r-md border px-3 text-sm text-[#1F2937] outline-none transition placeholder:text-[#9CA3AF] focus:border-[#2049C7] ${
                errors.phone
                  ? "border-[#C43D43] bg-[#FFF5F5]"
                  : "border-[#D1D5DB] bg-white"
              }`}
            />
          </div>

          {errors.phone && (
            <p className="text-xs text-[#C43D43]" role="alert">
              {errors.phone}
            </p>
          )}
        </div>

        {/* Next Button */}
        <button
          type="submit"
          className="h-11 w-full rounded-md bg-[#2049C7] text-sm font-semibold text-white transition hover:bg-[#193EAE] active:scale-[0.99]"
        >
          Next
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
