"use client";

import Image from "next/image";
import Link from "next/link";
import { Suspense, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";

interface Diploma {
  id: string;
  title: string;
  description: string;
  image: string;
  immutable: boolean;
  createdAt: string;
  updatedAt: string;
}

interface DiplomaResponse {
  diploma?: Diploma;
  payload?: {
    diploma?: Diploma;
    data?: Diploma;
  } | Diploma;
  message?: string;
}

function getDiplomaFromResponse(data: DiplomaResponse): Diploma | null {
  const candidate =
    data?.diploma ??
    (data?.payload as { diploma?: Diploma; data?: Diploma } | undefined)
      ?.diploma ??
    (data?.payload as { data?: Diploma } | undefined)?.data ??
    data?.payload;

  if (
    candidate &&
    typeof candidate === "object" &&
    "id" in candidate &&
    "title" in candidate
  ) {
    return candidate as Diploma;
  }

  return null;
}

function DiplomaDetailsContent() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;

  const [diploma, setDiploma] = useState<Diploma | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isDeleting, setIsDeleting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function fetchDiploma() {
      try {
        setIsLoading(true);
        setError("");

        const response = await fetch(`/api/diplomas/${id}`, {
          method: "GET",
          cache: "no-store",
        });

        const data: DiplomaResponse = await response.json();

        if (!response.ok) {
          throw new Error(data?.message || "Failed to load diploma.");
        }

        const diplomaData = getDiplomaFromResponse(data);

        if (!diplomaData) {
          console.error("Unexpected diploma response:", data);
          throw new Error("Could not read diploma information.");
        }

        if (!cancelled) {
          setDiploma(diplomaData);
        }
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
      fetchDiploma();
    }

    return () => {
      cancelled = true;
    };
  }, [id]);

  const handleDelete = async () => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this diploma?"
    );

    if (!confirmed) return;

    try {
      setIsDeleting(true);
      setError("");

      const response = await fetch(`/api/diplomas/${id}`, {
        method: "DELETE",
      });

      const data = await response.json().catch(() => null);

      if (!response.ok) {
        throw new Error(
          data?.message || "Failed to delete diploma."
        );
      }

      router.push("/admin/diplomas");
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
        <p className="font-semibold text-[#155DFC]">
          Loading diploma...
        </p>
      </div>
    );
  }

  if (error && !diploma) {
    return (
      <div className="rounded-xl border border-[#FECACA] bg-[#FEF2F2] p-6 text-center">
        <p className="font-semibold text-[#DC2626]">{error}</p>

        <Link
          href="/admin/diplomas"
          className="mt-5 inline-block rounded-lg bg-[#155DFC] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#124BD1]"
        >
          Back to Diplomas
        </Link>
      </div>
    );
  }

  if (!diploma) return null;

  return (
    <div className="mx-auto min-h-screen w-full max-w-6xl text-[#1F2937]">
      <p className="mb-6 text-sm font-medium text-[#6B7280]">
        <Link
          href="/admin/diplomas"
          className="transition-colors hover:text-[#155DFC]"
        >
          Diplomas
        </Link>

        <span className="mx-2 text-[#9CA3AF]">/</span>

        <span className="text-[#155DFC]">{diploma.title}</span>
      </p>

      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-bold tracking-tight text-[#1F2937]">
          {diploma.title}
        </h1>

        <div className="flex flex-wrap items-center gap-3">
          <span
            className={`rounded-lg border px-4 py-2 text-xs font-semibold ${
              diploma.immutable
                ? "border-[#E5E7EB] bg-[#F3F4F6] text-[#4B5563]"
                : "border-[#BFDBFE] bg-[#EAF2FF] text-[#155DFC]"
            }`}
          >
            {diploma.immutable ? "Immutable" : "Not Immutable"}
          </span>

          <Link
            href={`/admin/diplomas/${id}/edit`}
            className="rounded-lg bg-[#155DFC] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#124BD1]"
          >
            Edit
          </Link>

          <button
            type="button"
            onClick={handleDelete}
            disabled={isDeleting}
            className="rounded-lg bg-[#E05260] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#C43D43] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isDeleting ? "Deleting..." : "Delete"}
          </button>
        </div>
      </div>

      <section className="overflow-hidden rounded-xl border border-[#E5E7EB] bg-white shadow-sm">
        <div className="border-b border-[#E5E7EB] p-6 md:p-8">
          <p className="mb-4 text-sm font-semibold text-[#6B7280]">
            Image
          </p>

          {diploma.image ? (
            <Image
              src={diploma.image}
              alt={diploma.title}
              width={224}
              height={192}
              unoptimized
              className="h-48 w-56 rounded-lg border border-[#E5E7EB] bg-[#F7F8FC] object-cover"
            />
          ) : (
            <div className="flex h-48 w-56 items-center justify-center rounded-lg border border-[#E5E7EB] bg-[#F7F8FC] text-sm text-[#9CA3AF]">
              No image available
            </div>
          )}
        </div>

        <div className="border-b border-[#E5E7EB] p-6 md:px-8">
          <p className="mb-2 text-sm font-semibold text-[#6B7280]">
            Title
          </p>

          <p className="text-sm font-semibold text-[#1F2937]">
            {diploma.title}
          </p>
        </div>

        <div className="p-6 md:px-8">
          <p className="mb-2 text-sm font-semibold text-[#6B7280]">
            Description
          </p>

          <p className="text-sm leading-7 text-[#374151]">
            {diploma.description || "—"}
          </p>
        </div>
      </section>

      {error && (
        <div className="mt-5 rounded-lg border border-[#FECACA] bg-[#FEF2F2] p-4 text-sm font-semibold text-[#DC2626]">
          {error}
        </div>
      )}
    </div>
  );
}

export default function AdminDiplomaDetailsPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[400px] items-center justify-center">
          <p className="font-semibold text-[#155DFC]">
            Loading diploma...
          </p>
        </div>
      }
    >
      <DiplomaDetailsContent />
    </Suspense>
  );
}