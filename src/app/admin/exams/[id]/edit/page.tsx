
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
}

interface DiplomasResponse {
  payload?: {
    data?: Diploma[];
  };
  message?: string;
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
          fetch(`/api/exams/${id}`, {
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

        if (!examResponse.ok || !examData.exam) {
          throw new Error(
            examData.message || "Failed to load exam."
          );
        }

        if (!diplomasResponse.ok) {
          throw new Error(
            diplomasData.message || "Failed to load diplomas."
          );
        }

        if (cancelled) return;

        const exam = examData.exam;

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
      fetchData();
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

        const uploadData = await uploadResponse.json();

        if (!uploadResponse.ok || !uploadData?.url) {
          throw new Error(
            uploadData?.message || "Failed to upload image."
          );
        }

        imageUrl = uploadData.url;
      }

      const response = await fetch(`/api/exams/${id}`, {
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
      });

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

  if (isLoading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <p className="font-semibold text-[#2049C7]">
          Loading exam...
        </p>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-6xl text-[#172033]">
      <p className="mb-6 text-sm font-medium">
        <Link
          href="/admin/exams"
          className="hover:text-[#2049C7]"
        >
          Exams
        </Link>

        <span className="mx-2 text-gray-400">/</span>

        <Link
          href={`/admin/exams/${id}`}
          className="hover:text-[#2049C7]"
        >
          {title || "Exam"}
        </Link>

        <span className="mx-2 text-gray-400">/</span>
        <span className="text-gray-500">Edit</span>
      </p>

      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-bold">
          Edit Exam
        </h1>

        <div className="flex items-center gap-3">
          <Link
            href={`/admin/exams/${id}`}
            className="rounded-lg border border-gray-300 bg-white px-5 py-2.5 text-sm font-semibold hover:bg-gray-50"
          >
            Cancel
          </Link>

          <button
            type="button"
            onClick={handleSave}
            disabled={isSaving}
            className="rounded-lg bg-[#2049C7] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#173BAA] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSaving ? "Saving..." : "Save Changes"}
          </button>
        </div>
      </div>

      {error && (
        <div className="mb-6 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-600">
          {error}
        </div>
      )}

      <section className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm md:p-8">
        <h2 className="mb-8 text-lg font-bold">
          Exam Information
        </h2>

        <div className="mb-8">
          <label className="mb-3 block text-sm font-semibold">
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
                ? "border-[#2049C7] bg-[#EFF4FF]"
                : "border-gray-300 bg-[#FAFBFF] hover:border-[#2049C7] hover:bg-[#F5F7FF]"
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
                  className="max-h-40 max-w-full rounded-lg object-contain"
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
                <p className="text-sm font-semibold">
                  Drop an image here or select from your computer
                </p>

                <p className="mt-2 text-xs text-gray-500">
                  JPEG, PNG, GIF or WEBP. Maximum size 5MB.
                </p>
              </>
            )}
          </div>
        </div>

        <div className="mb-6">
          <label
            htmlFor="exam-title"
            className="mb-2 block text-sm font-semibold"
          >
            Title
          </label>

          <input
            id="exam-title"
            type="text"
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            className="w-full rounded-lg border border-gray-300 px-4 py-3 text-sm outline-none focus:border-[#2049C7]"
          />
        </div>

        <div className="mb-6">
          <label
            htmlFor="exam-description"
            className="mb-2 block text-sm font-semibold"
          >
            Description
          </label>

          <textarea
            id="exam-description"
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            rows={5}
            className="w-full resize-y rounded-lg border border-gray-300 px-4 py-3 text-sm outline-none focus:border-[#2049C7]"
          />
        </div>

        <div className="mb-6">
          <label
            htmlFor="exam-duration"
            className="mb-2 block text-sm font-semibold"
          >
            Duration (Minutes)
          </label>

          <input
            id="exam-duration"
            type="number"
            min="1"
            value={duration}
            onChange={(event) => setDuration(event.target.value)}
            className="w-full rounded-lg border border-gray-300 px-4 py-3 text-sm outline-none focus:border-[#2049C7]"
          />
        </div>

        <div>
          <label
            htmlFor="exam-diploma"
            className="mb-2 block text-sm font-semibold"
          >
            Diploma
          </label>

          <select
            id="exam-diploma"
            value={diplomaId}
            onChange={(event) => setDiplomaId(event.target.value)}
            className="w-full rounded-lg border border-gray-300 bg-white px-4 py-3 text-sm outline-none focus:border-[#2049C7]"
          >
            <option value="">Select a diploma</option>

            {diplomas.map((diploma) => (
              <option key={diploma.id} value={diploma.id}>
                {diploma.title}
              </option>
            ))}
          </select>
        </div>
      </section>
    </div>
  );
}
