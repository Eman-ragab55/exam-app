
"use client";

import Image from "next/image";
import Link from "next/link";
import { Suspense, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";

interface Exam {
  id: string;
  title: string;
  description: string;
  image: string;
  duration: number;
  questionsCount: number;
  diplomaId: string;
  diploma: {
    id: string;
    title: string;
  };
  immutable: boolean;
  createdAt: string;
  updatedAt: string;
}

interface ExamResponse {
  message?: string;
  exam?: Exam;
}

interface ApiMessageResponse {
  message?: string;
}

function ExamDetailsContent() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;

  const [exam, setExam] = useState<Exam | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isDeleting, setIsDeleting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!id) return;

    let cancelled = false;

    async function loadExam() {
      try {
        const response = await fetch(`/api/exams/${encodeURIComponent(id)}`, {
          method: "GET",
          cache: "no-store",
        });

        const data: ExamResponse = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Failed to load exam.");
        }

        if (!data.exam) {
          throw new Error("Invalid exam response.");
        }

        if (cancelled) return;

        setExam(data.exam);
        setError("");
      } catch (err) {
        if (cancelled) return;

        setError(
          err instanceof Error
            ? err.message
            : "Something went wrong."
        );
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    }

    void loadExam();

    return () => {
      cancelled = true;
    };
  }, [id]);

  const handleDelete = async () => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this exam?"
    );

    if (!confirmed) return;

    try {
      setIsDeleting(true);
      setError("");

      const response = await fetch(`/api/exams/${encodeURIComponent(id)}`, {
        method: "DELETE",
      });

      const data: ApiMessageResponse | null = await response
        .json()
        .catch(() => null);

      if (!response.ok) {
        throw new Error(
          data?.message || "Failed to delete exam."
        );
      }

      router.push("/admin/exams");
      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong."
      );
      setIsDeleting(false);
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

  if (error && !exam) {
    return (
      <div className="border-2 border-red-500 bg-red-50 p-6 text-center">
        <p className="font-semibold text-red-600">{error}</p>

        <Link
          href="/admin/exams"
          className="mt-5 inline-block border-2 border-[#172033] bg-[#2049C7] px-5 py-2 font-bold text-white"
        >
          Back to Exams
        </Link>
      </div>
    );
  }

  if (!exam) return null;

  return (
    <div className="min-h-screen text-[#172033]">
      {/* Breadcrumb */}
      <p className="mb-5 font-mono text-xs text-[#172033]">
        <Link
          href="/admin/exams"
          className="hover:text-[#2049C7]"
        >
          Exams
        </Link>

        {" / "}

        <span className="text-[#2049C7]">
          {exam.title}
        </span>
      </p>

      {/* Page Header */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-xl font-extrabold">
          {exam.title}
        </h1>

        <div className="flex flex-wrap items-center gap-2">
          <span
            className={`border border-gray-300 px-4 py-2 text-xs font-semibold ${
              exam.immutable
                ? "bg-gray-200 text-gray-700"
                : "bg-white text-gray-500"
            }`}
          >
            {exam.immutable ? "Immutable" : "Not Immutable"}
          </span>

          <Link
            href={`/admin/exams/${id}/questions`}
            className="border-2 border-[#172033] bg-[#172033] px-5 py-2 text-xs font-bold text-white shadow-[2px_2px_0_#172033] hover:bg-gray-700"
          >
            Manage Questions
          </Link>

          <Link
            href={`/admin/exams/${id}/edit`}
            className="border-2 border-[#172033] bg-[#2049C7] px-5 py-2 text-xs font-bold text-white shadow-[2px_2px_0_#172033] hover:bg-[#173BAA]"
          >
            Edit
          </Link>

          <button
            type="button"
            onClick={handleDelete}
            disabled={isDeleting}
            className="border-2 border-[#172033] bg-[#C43D43] px-5 py-2 text-xs font-bold text-white shadow-[2px_2px_0_#172033] hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isDeleting ? "Deleting..." : "Delete"}
          </button>
        </div>
      </div>

      {/* Exam Information */}
      <section className="border-2 border-[#172033] bg-white p-5 shadow-[4px_4px_0_#172033]">
        {/* Image */}
        <div className="border-b border-dashed border-gray-300 pb-5">
          <p className="mb-2 font-mono text-xs text-gray-500">
            Image
          </p>

          {exam.image ? (
            <Image
              src={exam.image}
              alt={exam.title}
              width={224}
              height={192}
              unoptimized
              className="h-48 w-56 border-2 border-[#172033] object-cover"
            />
          ) : (
            <div className="flex h-48 w-56 items-center justify-center border-2 border-[#172033] bg-[#EFF4FF] text-sm text-gray-500">
              No image available
            </div>
          )}
        </div>

        {/* Title */}
        <div className="border-b border-dashed border-gray-300 py-4">
          <p className="mb-2 font-mono text-xs text-gray-500">
            Title
          </p>

          <p className="text-sm font-bold">
            {exam.title}
          </p>
        </div>

        {/* Description */}
        <div className="border-b border-dashed border-gray-300 py-4">
          <p className="mb-2 font-mono text-xs text-gray-500">
            Description
          </p>

          <p className="text-sm leading-6 text-[#172033]">
            {exam.description}
          </p>
        </div>

        {/* Diploma */}
        <div className="border-b border-dashed border-gray-300 py-4">
          <p className="mb-2 font-mono text-xs text-gray-500">
            Diploma
          </p>

          <p className="text-sm font-bold">
            {exam.diploma?.title || "Not available"}
          </p>
        </div>

        {/* Duration */}
        <div className="border-b border-dashed border-gray-300 py-4">
          <p className="mb-2 font-mono text-xs text-gray-500">
            Duration
          </p>

          <p className="text-sm font-bold">
            {exam.duration} minutes
          </p>
        </div>

        {/* Questions Count */}
        <div className="py-4">
          <p className="mb-2 font-mono text-xs text-gray-500">
            Questions Count
          </p>

          <p className="text-sm font-bold">
            {exam.questionsCount}
          </p>
        </div>
      </section>

      {/* Error */}
      {error && (
        <div className="mt-5 border-2 border-red-500 bg-red-50 p-4 text-sm font-semibold text-red-600">
          {error}
        </div>
      )}
    </div>
  );
}

export default function AdminExamDetailsPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[400px] items-center justify-center">
          <p className="font-semibold text-[#2049C7]">
            Loading exam...
          </p>
        </div>
      }
    >
      <ExamDetailsContent />
    </Suspense>
  );
}
