
"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";

interface Diploma {
  id: string;
  title: string;
  description: string;
  image: string;
  immutable: boolean;
  createdAt: string;
  updatedAt: string;
}

interface DiplomasApiResponse {
  message?: string;
  payload?: {
    data?: Diploma[];
  };
}

export default function DiplomasPage() {
  const [diplomas, setDiplomas] = useState<Diploma[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    let cancelled = false;

    async function loadDiplomas() {
      try {
        const response = await fetch("/api/diplomas?page=1&limit=12", {
          method: "GET",
          cache: "no-store",
        });

        const result: DiplomasApiResponse = await response.json();

        if (!response.ok) {
          throw new Error(
            result?.message || "Failed to load diplomas"
          );
        }

        const diplomasData = result?.payload?.data;

        if (!Array.isArray(diplomasData)) {
          throw new Error("Invalid diplomas response");
        }

        if (cancelled) return;

        setDiplomas(diplomasData);
        setError("");
      } catch (err) {
        if (cancelled) return;

        setError(
          err instanceof Error
            ? err.message
            : "Something went wrong"
        );
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    }

    void loadDiplomas();

    return () => {
      cancelled = true;
    };
  }, [retryCount]);

  function handleRetry() {
    setIsLoading(true);
    setError("");
    setRetryCount((current) => current + 1);
  }

  return (
    <div className="min-h-screen">
      <p className="mb-5 font-mono text-xs text-[#172033]">
        Diplomas
      </p>

      <div className="mb-6 flex min-h-[44px] items-center gap-3 border-2 border-[#172033] bg-[#2049C7] px-5 py-2 shadow-[4px_4px_0_#172033]">
        <span className="text-xl text-white">♧</span>

        <h1 className="text-xl font-bold text-white">
          Diplomas
        </h1>
      </div>

      {isLoading && (
        <div className="flex min-h-[250px] items-center justify-center">
          <p className="font-semibold text-[#2049C7]">
            Loading diplomas...
          </p>
        </div>
      )}

      {!isLoading && error && (
        <div className="border-2 border-red-500 bg-red-50 p-5 text-center">
          <p className="font-semibold text-red-600">{error}</p>

          <button
            onClick={handleRetry}
            className="mt-4 border-2 border-[#172033] bg-[#2049C7] px-5 py-2 text-sm font-bold text-white shadow-[3px_3px_0_#172033]"
          >
            Try Again
          </button>
        </div>
      )}

      {!isLoading && !error && diplomas.length > 0 && (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {diplomas.map((diploma) => (
            <Link
              key={diploma.id}
              href={`/diplomas/${diploma.id}`}
              className="group flex flex-col overflow-hidden border-2 border-[#172033] bg-white shadow-[4px_4px_0_#172033] transition-transform hover:-translate-y-1"
            >
              {/* Diploma Image */}
              <div className="relative h-[150px] w-full shrink-0 overflow-hidden border-b-2 border-[#172033] bg-[#DCE5FF]">
                {diploma.image ? (
                  <Image
                    src={diploma.image}
                    alt={diploma.title}
                    fill
                    unoptimized
                    sizes="(max-width: 640px) 100vw, (max-width: 1280px) 50vw, 33vw"
                    className="object-cover"
                  />
                ) : (
                  <div
                    className="h-full w-full"
                    style={{
                      backgroundImage:
                        "linear-gradient(rgba(32,73,199,0.12) 1px, transparent 1px), linear-gradient(90deg, rgba(32,73,199,0.12) 1px, transparent 1px)",
                      backgroundSize: "18px 18px",
                    }}
                  />
                )}

                <span className="absolute bottom-3 right-3 z-10 flex h-10 w-10 items-center justify-center border-2 border-[#172033] bg-white text-xl font-bold text-[#172033] shadow-[2px_2px_0_#172033] transition-transform group-hover:-translate-y-1">
                  ↗
                </span>
              </div>

              {/* Diploma Information */}
              <div className="min-h-[90px] bg-[#FFD84A] p-3">
                <h2 className="mb-1 text-lg font-extrabold leading-tight text-[#172033]">
                  {diploma.title}
                </h2>

                <p className="text-xs leading-relaxed text-[#172033]">
                  {diploma.description}
                </p>
              </div>
            </Link>
          ))}
        </div>
      )}

      {!isLoading && !error && diplomas.length === 0 && (
        <div className="border-2 border-dashed border-gray-400 p-10 text-center">
          <p className="font-semibold text-[#172033]">
            No diplomas available right now.
          </p>
        </div>
      )}

      {!isLoading && !error && diplomas.length > 0 && (
        <div className="flex flex-col items-center gap-2 py-8 text-xs text-[#172033]">
          <p className="font-mono">Scroll to view more</p>
          <span>⌄</span>
        </div>
      )}
    </div>
  );
}
