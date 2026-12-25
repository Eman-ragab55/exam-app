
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
  message?: string;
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
        const response = await fetch(`/api/diplomas/${id}`, {
          method: "GET",
          cache: "no-store",
        });

        const data: DiplomaResponse = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Failed to load diploma.");
        }

        if (!data.diploma) {
          throw new Error("Invalid diploma response.");
        }

        if (!cancelled) {
          setDiploma(data.diploma);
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

      const data: { message?: string } | null = await response
        .json()
        .catch(() => null);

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
        <p className="font-semibold text-[#2049C7]">
          Loading diploma...
        </p>
      </div>
    );
  }

  if (error && !diploma) {
    return (
      <div className="border-2 border-red-500 bg-red-50 p-6 text-center">
        <p className="font-semibold text-red-600">{error}</p>

        <Link
          href="/admin/diplomas"
          className="mt-5 inline-block border-2 border-[#172033] bg-[#2049C7] px-5 py-2 font-bold text-white"
        >
          Back to Diplomas
        </Link>
      </div>
    );
  }

  if (!diploma) return null;

  return (
    <div className="min-h-screen text-[#172033]">
      <p className="mb-5 font-mono text-xs text-[#172033]">
        <Link
          href="/admin/diplomas"
          className="hover:text-[#2049C7]"
        >
          Diplomas
        </Link>

        {" / "}

        <span className="text-[#2049C7]">
          {diploma.title}
        </span>
      </p>

      <div className="mb-5 flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-xl font-extrabold">
          {diploma.title}
        </h1>

        <div className="flex flex-wrap items-center gap-2">
          <span
            className={`border border-gray-300 px-4 py-2 text-xs font-semibold ${
              diploma.immutable
                ? "bg-gray-200 text-gray-700"
                : "bg-white text-gray-500"
            }`}
          >
            {diploma.immutable ? "Immutable" : "Not Immutable"}
          </span>

          <Link
            href={`/admin/diplomas/${id}/edit`}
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

      <section className="border-2 border-[#172033] bg-white p-5 shadow-[4px_4px_0_#172033]">
        <div className="border-b border-dashed border-gray-300 pb-5">
          <p className="mb-2 font-mono text-xs text-gray-500">
            Image
          </p>

          {diploma.image ? (
            <Image
              src={diploma.image}
              alt={diploma.title}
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

        <div className="border-b border-dashed border-gray-300 py-4">
          <p className="mb-2 font-mono text-xs text-gray-500">
            Title
          </p>

          <p className="text-sm font-bold">
            {diploma.title}
          </p>
        </div>

        <div className="py-4">
          <p className="mb-2 font-mono text-xs text-gray-500">
            Description
          </p>

          <p className="text-sm leading-6 text-[#172033]">
            {diploma.description}
          </p>
        </div>
      </section>

      {error && (
        <div className="mt-5 border-2 border-red-500 bg-red-50 p-4 text-sm font-semibold text-red-600">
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
          <p className="font-semibold text-[#2049C7]">
            Loading diploma...
          </p>
        </div>
      }
    >
      <DiplomaDetailsContent />
    </Suspense>
  );
}
