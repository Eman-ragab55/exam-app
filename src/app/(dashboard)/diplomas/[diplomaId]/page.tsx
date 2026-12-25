
"use client";

import Image from "next/image";
import Link from "next/link";
import { useParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";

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

interface ExamsResponse {
  status: boolean;
  code: number;
  message?: string;
  payload: {
    data: Exam[];
    metadata: {
      page: number;
      limit: number;
      total: number;
      totalPages: number;
    };
  };
}

function DiplomaExamsContent() {
  const params = useParams();
  const diplomaId = params.diplomaId as string;

  const [exams, setExams] = useState<Exam[]>([]);
  const [diplomaName, setDiplomaName] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function fetchExams() {
      try {
        setIsLoading(true);
        setError("");

        const queryParams = new URLSearchParams({
          diplomaId,
          page: "1",
          limit: "100",
        });

        const response = await fetch(
          `/api/exams?${queryParams.toString()}`,
          {
            method: "GET",
            cache: "no-store",
          }
        );

        const result: ExamsResponse = await response.json();

        if (!response.ok) {
          throw new Error(result?.message || "Failed to load exams");
        }

        const examsData = result?.payload?.data;

        if (!Array.isArray(examsData)) {
          throw new Error("Invalid exams response");
        }

        setExams(examsData);

        if (examsData.length > 0 && examsData[0].diploma?.title) {
          setDiplomaName(examsData[0].diploma.title);
        }
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Something went wrong"
        );
      } finally {
        setIsLoading(false);
      }
    }

    if (diplomaId) {
      fetchExams();
    }
  }, [diplomaId]);

  const formattedDiplomaName =
    diplomaName ||
    diplomaId
      .split("-")
      .map(
        (word) =>
          word.charAt(0).toUpperCase() + word.slice(1)
      )
      .join(" ");

  return (
    <div className="min-h-screen">
      {/* Breadcrumb */}
      <p className="mb-5 font-mono text-xs text-[#6B7280]">
        <Link href="/diplomas" className="transition-colors hover:text-[#155DFC]">
          Diplomas
        </Link>
        {" / "}
        {formattedDiplomaName}
        {" / Exams"}
      </p>

      {/* Page Title */}
      <div className="mb-5 flex items-center gap-3">
        <Link
          href="/diplomas"
          aria-label="Back to diplomas"
          className="flex h-10 w-12 items-center justify-center border-2 border-[#E5E7EB] bg-white text-2xl text-[#1F2937] shadow-[3px_3px_0_#D1D5DB] transition-colors hover:bg-[#EAF2FF]"
        >
          ‹
        </Link>

        <div className="flex min-h-[42px] flex-1 items-center gap-3 border-2 border-[#155DFC] bg-[#155DFC] px-4 py-2 shadow-[4px_4px_0_#D1D5DB]">
          <span className="text-xl text-white">▣</span>

          <h1 className="text-lg font-extrabold text-white sm:text-xl">
            {formattedDiplomaName} Exams
          </h1>
        </div>
      </div>

      {/* Loading */}
      {isLoading && (
        <div className="flex min-h-[250px] items-center justify-center">
          <p className="font-semibold text-[#155DFC]">
            Loading exams...
          </p>
        </div>
      )}

      {/* Error */}
      {!isLoading && error && (
        <div className="border-2 border-red-300 bg-red-50 p-5 text-center">
          <p className="font-semibold text-red-600">{error}</p>

          <button
            onClick={() => window.location.reload()}
            className="mt-4 border-2 border-[#155DFC] bg-[#155DFC] px-5 py-2 text-sm font-bold text-white shadow-[3px_3px_0_#D1D5DB] transition-colors hover:bg-[#124BD1]"
          >
            Try Again
          </button>
        </div>
      )}

      {/* Exams List */}
      {!isLoading && !error && exams.length > 0 && (
        <div className="flex flex-col gap-3">
          {exams.map((exam) => (
            <div
              key={exam.id}
              className="group relative flex flex-col gap-4 border-2 border-[#E5E7EB] bg-white p-3 shadow-[4px_4px_0_#D1D5DB] transition-colors hover:bg-[#F3F7FF] sm:flex-row sm:items-start"
            >
              {/* Exam Image */}
              <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden border-2 border-[#E5E7EB] bg-[#EAF2FF] text-sm font-extrabold text-[#1F2937] shadow-[2px_2px_0_#D1D5DB]">
                {exam.image ? (
                  <Image
                    src={exam.image}
                    alt={exam.title}
                    width={56}
                    height={56}
                    unoptimized
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <span>EX</span>
                )}
              </div>

              {/* Exam Information */}
              <div className="min-w-0 flex-1">
                <div className="mb-2 flex flex-wrap items-center justify-between gap-3">
                  <h2 className="text-lg font-extrabold text-[#155DFC]">
                    {exam.title}
                  </h2>

                  <div className="flex items-center gap-4 text-[11px] font-semibold text-[#6B7280]">
                    <span>
                      ◉ {exam.questionsCount} Questions
                    </span>

                    <span>
                      ◷ {exam.duration} minutes
                    </span>
                  </div>
                </div>

                <p className="text-xs leading-relaxed text-[#6B7280]">
                  {exam.description}
                </p>

                <div className="mt-4 flex justify-end">
                  <Link
                    href={`/exams/${exam.id}`}
                    className="flex items-center gap-3 border-2 border-[#155DFC] bg-[#155DFC] px-5 py-2 text-xs font-extrabold text-white shadow-[3px_3px_0_#D1D5DB] transition-colors hover:bg-[#124BD1]"
                  >
                    START <span>→</span>
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Empty State */}
      {!isLoading && !error && exams.length === 0 && (
        <div className="border-2 border-dashed border-[#D1D5DB] p-10 text-center">
          <p className="font-semibold text-[#1F2937]">
            No exams available for this diploma.
          </p>
        </div>
      )}

      {/* End of List */}
      {!isLoading && !error && exams.length > 0 && (
        <div className="mt-6 border-t-2 border-dashed border-[#E5E7EB] py-5 text-center">
          <p className="font-mono text-xs text-[#6B7280]">
            End of list
          </p>
        </div>
      )}
    </div>
  );
}

export default function DiplomaExamsPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[250px] items-center justify-center">
          <p className="font-semibold text-[#155DFC]">
            Loading exams...
          </p>
        </div>
      }
    >
      <DiplomaExamsContent />
    </Suspense>
  );
}
