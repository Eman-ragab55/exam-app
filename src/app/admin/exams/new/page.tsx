"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";

interface Diploma {
  id: string;
  title: string;
}

export default function AddExamPage() {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [duration, setDuration] = useState("");
  const [diplomaId, setDiplomaId] = useState("");

  const [image, setImage] = useState<File | null>(null);
  const [preview, setPreview] = useState("");

  const [diplomas, setDiplomas] = useState<Diploma[]>([]);
  const [isLoadingDiplomas, setIsLoadingDiplomas] = useState(true);
  const [isDragging, setIsDragging] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchDiplomas = async () => {
      try {
        setIsLoadingDiplomas(true);

        const response = await fetch(
          "/api/diplomas?page=1&limit=100",
          { cache: "no-store" }
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data?.message || "Failed to load diplomas.");
        }

        const diplomasList = data?.payload?.data;

        if (!Array.isArray(diplomasList)) {
          throw new Error("Invalid diplomas response.");
        }

        setDiplomas(diplomasList);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Failed to load diplomas."
        );
      } finally {
        setIsLoadingDiplomas(false);
      }
    };

    fetchDiplomas();
  }, []);

  useEffect(() => {
    return () => {
      if (preview) {
        URL.revokeObjectURL(preview);
      }
    };
  }, [preview]);

  const handleImageChange = (file?: File) => {
    if (!file) return;

    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/gif",
      "image/webp",
    ];

    if (!allowedTypes.includes(file.type)) {
      setError("Please select a JPEG, PNG, GIF, or WEBP image.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("Image size must not exceed 5MB.");
      return;
    }

    setError("");
    setImage(file);
    setPreview(URL.createObjectURL(file));
  };

  const handleSave = async () => {
    setError("");

    if (!title.trim()) {
      setError("Please enter the exam title.");
      return;
    }

    if (!description.trim()) {
      setError("Please enter the exam description.");
      return;
    }

    if (
      !duration ||
      !Number.isFinite(Number(duration)) ||
      Number(duration) <= 0
    ) {
      setError("Please enter a valid exam duration.");
      return;
    }

    if (!diplomaId) {
      setError("Please select a diploma.");
      return;
    }

    if (!image) {
      setError("Please upload an exam image.");
      return;
    }

    try {
      setIsSaving(true);

      const formData = new FormData();
      formData.append("image", image);

      const uploadResponse = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });

      const uploadData = await uploadResponse.json().catch(() => null);

      if (!uploadResponse.ok || !uploadData?.url) {
        throw new Error(
          uploadData?.message || "Failed to upload image."
        );
      }

      const response = await fetch("/api/exams", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          title: title.trim(),
          description: description.trim(),
          image: uploadData.url,
          duration: Number(duration),
          diplomaId,
        }),
      });

      const data = await response.json().catch(() => null);

      if (!response.ok) {
        throw new Error(data?.message || "Failed to create exam.");
      }

      router.push("/admin/exams");
      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong. Please try again."
      );
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="mx-auto w-full max-w-6xl">
      {/* Breadcrumb */}
      <p className="mb-6 text-sm font-medium text-[#172033]">
        <Link
          href="/admin/exams"
          className="transition hover:text-[#2049C7]"
        >
          Exams
        </Link>

        <span className="mx-2 text-gray-400">/</span>

        <span className="text-gray-500">Add New Exam</span>
      </p>

      {/* Page Header */}
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-bold text-[#172033]">
          Add New Exam
        </h1>

        <div className="flex items-center gap-3">
          <Link
            href="/admin/exams"
            className="inline-flex h-11 items-center justify-center rounded-md border-2 border-[#172033] bg-white px-5 text-sm font-semibold text-[#172033] transition hover:bg-[#F7F8FC]"
          >
            Cancel
          </Link>

          <button
            type="button"
            onClick={handleSave}
            disabled={isSaving || isLoadingDiplomas}
            className="inline-flex h-11 items-center justify-center rounded-md border-2 border-[#172033] bg-[#75D8AA] px-6 text-sm font-semibold text-[#172033] shadow-[2px_2px_0_#172033] transition hover:bg-[#62C995] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSaving ? "Saving..." : "Save"}
          </button>
        </div>
      </div>

      {/* Form */}
      <section className="rounded-xl border border-[#E5E7EB] bg-white p-6 shadow-sm md:p-8">
        <h2 className="mb-8 text-lg font-bold text-[#172033]">
          Exam Information
        </h2>

        {/* Image Upload */}
        <div className="mb-8">
          <label className="mb-3 block text-sm font-semibold text-[#172033]">
            Image
          </label>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/gif,image/webp"
            className="hidden"
            onChange={(event) =>
              handleImageChange(event.target.files?.[0])
            }
          />

          <div
            onDragOver={(event) => {
              event.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={(event) => {
              event.preventDefault();
              setIsDragging(false);
              handleImageChange(event.dataTransfer.files?.[0]);
            }}
            onClick={() => fileInputRef.current?.click()}
            className={`flex min-h-52 cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed p-6 text-center transition ${
              isDragging
                ? "border-[#2049C7] bg-[#DCE5FF]/40"
                : "border-[#D1D5DB] bg-[#FAFBFF] hover:border-[#2049C7] hover:bg-[#F5F7FF]"
            }`}
          >
            {preview ? (
              <div className="flex flex-col items-center gap-3">
                <img
                  src={preview}
                  alt="Exam preview"
                  className="max-h-40 max-w-full rounded-lg object-contain"
                />

                <p className="text-sm font-semibold text-[#2049C7]">
                  {image?.name}
                </p>

                <p className="text-xs text-[#6B7280]">
                  Click to change image
                </p>
              </div>
            ) : (
              <>
                <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-[#DCE5FF] text-2xl font-semibold text-[#2049C7]">
                  ↑
                </div>

                <p className="text-sm font-semibold text-[#172033]">
                  Drop an image here or{" "}
                  <span className="text-[#2049C7] underline">
                    select from your computer
                  </span>
                </p>

                <p className="mt-2 text-xs text-[#6B7280]">
                  JPEG, PNG, GIF or WEBP. Maximum size 5MB.
                </p>
              </>
            )}
          </div>
        </div>

        {/* Title */}
        <div className="mb-6">
          <label
            htmlFor="exam-title"
            className="mb-2 block text-sm font-semibold text-[#172033]"
          >
            Title
          </label>

          <input
            id="exam-title"
            type="text"
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            placeholder="Enter exam title"
            className="w-full rounded-lg border border-[#D1D5DB] bg-white px-4 py-3 text-sm text-[#172033] outline-none transition placeholder:text-[#9CA3AF] focus:border-[#2049C7] focus:ring-2 focus:ring-[#2049C7]/10"
          />
        </div>

        {/* Description */}
        <div className="mb-6">
          <label
            htmlFor="exam-description"
            className="mb-2 block text-sm font-semibold text-[#172033]"
          >
            Description
          </label>

          <textarea
            id="exam-description"
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            placeholder="Enter exam description"
            rows={5}
            className="w-full resize-y rounded-lg border border-[#D1D5DB] bg-white px-4 py-3 text-sm text-[#172033] outline-none transition placeholder:text-[#9CA3AF] focus:border-[#2049C7] focus:ring-2 focus:ring-[#2049C7]/10"
          />
        </div>

        {/* Duration */}
        <div className="mb-6">
          <label
            htmlFor="exam-duration"
            className="mb-2 block text-sm font-semibold text-[#172033]"
          >
            Duration (Minutes)
          </label>

          <input
            id="exam-duration"
            type="number"
            min="1"
            value={duration}
            onChange={(event) => setDuration(event.target.value)}
            placeholder="Enter exam duration in minutes"
            className="w-full rounded-lg border border-[#D1D5DB] bg-white px-4 py-3 text-sm text-[#172033] outline-none transition placeholder:text-[#9CA3AF] focus:border-[#2049C7] focus:ring-2 focus:ring-[#2049C7]/10"
          />
        </div>

        {/* Diploma */}
        <div>
          <label
            htmlFor="exam-diploma"
            className="mb-2 block text-sm font-semibold text-[#172033]"
          >
            Diploma
          </label>

          <select
            id="exam-diploma"
            value={diplomaId}
            onChange={(event) => setDiplomaId(event.target.value)}
            disabled={isLoadingDiplomas}
            className="w-full rounded-lg border border-[#D1D5DB] bg-white px-4 py-3 text-sm text-[#172033] outline-none transition focus:border-[#2049C7] focus:ring-2 focus:ring-[#2049C7]/10 disabled:cursor-not-allowed disabled:bg-gray-100"
          >
            <option value="">
              {isLoadingDiplomas
                ? "Loading diplomas..."
                : "Select a diploma"}
            </option>

            {diplomas.map((diploma) => (
              <option key={diploma.id} value={diploma.id}>
                {diploma.title}
              </option>
            ))}
          </select>

          {!isLoadingDiplomas && diplomas.length === 0 && (
            <p className="mt-2 text-xs text-[#C43D43]">
              No diplomas found. Please create a diploma first.
            </p>
          )}
        </div>

        {/* Error */}
        {error && (
          <div className="mt-6 rounded-lg border border-[#C43D43]/20 bg-[#C43D43]/5 px-4 py-3 text-sm font-medium text-[#C43D43]">
            {error}
          </div>
        )}
      </section>
    </div>
  );
}