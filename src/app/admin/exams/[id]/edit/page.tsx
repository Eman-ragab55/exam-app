"use client";

import Image from "next/image";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

interface Diploma {
  id: string;
  title: string;
}

interface Exam {
  id: string;
  title: string;
  description: string;
  image: string;
  duration: number;
  diplomaId: string;
  immutable: boolean;
}

interface ExamResponse {
  exam?: Exam;
  message?: string;
  payload?: {
    exam?: Exam;
    data?: Exam;
  };
}

interface DiplomasResponse {
  payload?: {
    data?: Diploma[];
  };
  message?: string;
}

function getExamFromResponse(data: ExamResponse): Exam | null {
  const possibleExam =
    data?.exam ||
    data?.payload?.exam ||
    data?.payload?.data ||
    data?.payload;

  if (
    possibleExam &&
    typeof possibleExam === "object" &&
    "id" in possibleExam &&
    "title" in possibleExam
  ) {
    return possibleExam as Exam;
  }

  return null;
}

export default function EditExamPage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [duration, setDuration] = useState("");
  const [diplomaId, setDiplomaId] = useState("");
  const [diplomas, setDiplomas] = useState<Diploma[]>([]);

  const [currentImage, setCurrentImage] = useState("");
  const [image, setImage] = useState<File | null>(null);
  const [preview, setPreview] = useState("");

  const [isDragging, setIsDragging] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function fetchData() {
      try {
        const [examResponse, diplomasResponse] = await Promise.all([
          fetch(`/api/exams/${encodeURIComponent(id)}`, {
            method: "GET",
            cache: "no-store",
          }),
          fetch("/api/diplomas?page=1&limit=100", {
            method: "GET",
            cache: "no-store",
          }),
        ]);

        const examData: ExamResponse = await examResponse.json();
        const diplomasData: DiplomasResponse =
          await diplomasResponse.json();

        if (!examResponse.ok) {
          throw new Error(
            examData.message || "Failed to load exam."
          );
        }

        const exam = getExamFromResponse(examData);

        if (!exam) {
          throw new Error("Invalid exam response.");
        }

        if (!diplomasResponse.ok) {
          throw new Error(
            diplomasData.message || "Failed to load diplomas."
          );
        }

        if (cancelled) return;

        setTitle(exam.title || "");
        setDescription(exam.description || "");
        setDuration(String(exam.duration ?? ""));
        setDiplomaId(exam.diplomaId || "");
        setCurrentImage(exam.image || "");
        setDiplomas(diplomasData.payload?.data || []);
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error
              ? err.message
              : "Something went wrong."
          );
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    }

    if (id) {
      void fetchData();
    }

    return () => {
      cancelled = true;
    };
  }, [id]);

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

    if (!duration || Number(duration) <= 0) {
      setError("Please enter a valid exam duration.");
      return;
    }

    if (!diplomaId) {
      setError("Please select a diploma.");
      return;
    }

    try {
      setIsSaving(true);

      let imageUrl = currentImage;

      if (image) {
        const formData = new FormData();
        formData.append("image", image);

        const uploadResponse = await fetch("/api/upload", {
          method: "POST",
          body: formData,
        });

        const uploadData = await uploadResponse
          .json()
          .catch(() => null);

        if (!uploadResponse.ok || !uploadData?.url) {
          throw new Error(
            uploadData?.message || "Failed to upload image."
          );
        }

        imageUrl = uploadData.url;
      }

      const response = await fetch(
        `/api/exams/${encodeURIComponent(id)}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            title: title.trim(),
            description: description.trim(),
            image: imageUrl,
            duration: Number(duration),
            diplomaId,
          }),
        }
      );

      const data: { message?: string } | null = await response
        .json()
        .catch(() => null);

      if (!response.ok) {
        throw new Error(
          data?.message || "Failed to update exam."
        );
      }

      router.push(`/admin/exams/${id}`);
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

  const inputClass =
    "w-full rounded-md border border-[#D1D5DB] bg-white px-4 py-3 text-sm text-[#172033] outline-none transition placeholder:text-gray-400 focus:border-[#2049C7] focus:ring-2 focus:ring-[#2049C7]/10";

  if (isLoading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <p className="text-sm font-semibold text-[#2049C7]">
          Loading exam...
        </p>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-6xl text-[#172033]">
      {/* Breadcrumb */}
      <p className="mb-6 flex flex-wrap items-center gap-2 text-xs font-medium">
        <Link
          href="/admin/exams"
          className="text-gray-500 transition hover:text-[#2049C7]"
        >
          Exams
        </Link>

        <span className="text-gray-400">/</span>

        <Link
          href={`/admin/exams/${id}`}
          className="text-gray-500 transition hover:text-[#2049C7]"
        >
          {title || "Exam"}
        </Link>

        <span className="text-gray-400">/</span>
        <span className="text-[#2049C7]">Edit</span>
      </p>

      {/* Header */}
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#172033]">
            Edit Exam
          </h1>

          <p className="mt-1 text-sm text-gray-500">
            Update the exam information.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Link
            href={`/admin/exams/${id}`}
            className="inline-flex h-11 items-center justify-center rounded-md border-2 border-[#172033] bg-white px-5 text-sm font-semibold text-[#172033] transition hover:bg-gray-50"
          >
            Cancel
          </Link>

          <button
            type="button"
            onClick={handleSave}
            disabled={isSaving}
            className="inline-flex h-11 items-center justify-center rounded-md border-2 border-[#172033] bg-[#75D8AA] px-6 text-sm font-bold text-[#172033] shadow-[2px_2px_0_#172033] transition hover:bg-[#62C995] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSaving ? "Saving..." : "Save Changes"}
          </button>
        </div>
      </div>

      {/* Error */}
      {error && (
        <div className="mb-6 rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-[#C43D43]">
          {error}
        </div>
      )}

      {/* Form */}
      <section className="overflow-hidden rounded-lg border border-[#E5E7EB] bg-white shadow-sm">
        <div className="border-b border-[#E5E7EB] bg-[#F7F8FC] px-6 py-5">
          <h2 className="text-base font-bold text-[#172033]">
            Exam Information
          </h2>

          <p className="mt-1 text-xs text-gray-500">
            Edit the details below to update this exam.
          </p>
        </div>

        <div className="p-6 md:p-8">
          {/* Image */}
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
              className={`flex min-h-52 cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed p-6 text-center transition ${
                isDragging
                  ? "border-[#2049C7] bg-[#EFF4FF]"
                  : "border-[#D1D5DB] bg-[#FAFBFF] hover:border-[#2049C7] hover:bg-[#F5F7FF]"
              }`}
            >
              {preview || currentImage ? (
                <div className="flex flex-col items-center gap-3">
                  <Image
                    src={preview || currentImage}
                    alt="Exam preview"
                    width={400}
                    height={160}
                    unoptimized
                    className="max-h-40 max-w-full rounded-md object-contain"
                  />

                  <p className="text-sm font-semibold text-[#2049C7]">
                    {image?.name || "Current exam image"}
                  </p>

                  <p className="text-xs text-gray-500">
                    Click to change image
                  </p>
                </div>
              ) : (
                <>
                  <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-[#EFF4FF] text-[#2049C7]">
                    <svg
                      width="22"
                      height="22"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M12 16V4" />
                      <path d="m7 9 5-5 5 5" />
                      <path d="M20 16.5v2A1.5 1.5 0 0 1 18.5 20h-13A1.5 1.5 0 0 1 4 18.5v-2" />
                    </svg>
                  </div>

                  <p className="text-sm font-semibold text-[#172033]">
                    Drop an image here or select from your computer
                  </p>

                  <p className="mt-2 text-xs text-gray-500">
                    JPEG, PNG, GIF or WEBP. Maximum size 5MB.
                  </p>

                  <span className="mt-4 rounded-md border border-[#2049C7] px-4 py-2 text-xs font-semibold text-[#2049C7]">
                    Browse Files
                  </span>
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
              className={inputClass}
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
              className={`${inputClass} resize-y`}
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
              placeholder="Enter duration in minutes"
              className={inputClass}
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
              className={inputClass}
            >
              <option value="">Select a diploma</option>

              {diplomas.map((diploma) => (
                <option key={diploma.id} value={diploma.id}>
                  {diploma.title}
                </option>
              ))}
            </select>
          </div>
        </div>
      </section>
    </div>
  );
}