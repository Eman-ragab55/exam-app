
"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";

interface Submission {
  id: string;
  examId: string;
  examTitle: string;
  score: number;
  totalQuestions: number;
  correctAnswers: number;
  wrongAnswers: number;
  startedAt: string;
  submittedAt: string;
}

interface AnswerInfo {
  id?: string;
  text?: string;
}

interface Analytics {
  questionId: string;
  questionText: string;
  selectedAnswer: string | AnswerInfo | null;
  isCorrect: boolean;
  correctAnswer: string | AnswerInfo | null;
}

interface SubmissionDetailsResponse {
  status: boolean;
  code: number;
  message?: string;
  payload: {
    submission: Submission;
    analytics: Analytics[];
  };
}

function getAnswerText(
  answer: string | AnswerInfo | null
): string {
  if (!answer) return "No answer";

  if (typeof answer === "string") {
    return answer;
  }

  return answer.text || "Answer unavailable";
}

function ResultContent() {
  const params = useParams();
  const submissionId = params.submissionId as string;

  const [submission, setSubmission] =
    useState<Submission | null>(null);

  const [analytics, setAnalytics] = useState<Analytics[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function fetchResult() {
      try {
        setIsLoading(true);
        setError("");

        const response = await fetch(
          `/api/submissions/${submissionId}`,
          {
            method: "GET",
            cache: "no-store",
          }
        );

        const data: SubmissionDetailsResponse =
          await response.json();

        if (!response.ok) {
          throw new Error(
            data?.message || "Failed to load result details."
          );
        }

        const result = data?.payload?.submission;
        const questions = data?.payload?.analytics;

        if (!result) {
          throw new Error("Invalid submission response.");
        }

        if (!Array.isArray(questions)) {
          throw new Error("Invalid analytics response.");
        }

        setSubmission(result);
        setAnalytics(questions);
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Something went wrong."
        );
      } finally {
        setIsLoading(false);
      }
    }

    if (submissionId) {
      fetchResult();
    }
  }, [submissionId]);

  if (isLoading) {
    return (
      <div className="flex min-h-[350px] items-center justify-center">
        <p className="font-semibold text-[#155DFC]">
          Loading results...
        </p>
      </div>
    );
  }

  if (error || !submission) {
    return (
      <div className="border border-red-200 bg-red-50 p-8 text-center">
        <p className="font-semibold text-red-600">
          {error || "Result not found."}
        </p>

        <Link
          href="/results"
          className="mt-5 inline-flex rounded-lg bg-[#155DFC] px-5 py-2 font-bold text-white transition-colors hover:bg-[#124BD1]"
        >
          Back to Results
        </Link>
      </div>
    );
  }

  const totalQuestions = submission.totalQuestions || 0;
  const correctAnswers = submission.correctAnswers || 0;
  const wrongAnswers = submission.wrongAnswers || 0;

  const correctPercentage =
    totalQuestions > 0
      ? (correctAnswers / totalQuestions) * 100
      : 0;

  return (
    <div className="min-h-screen">
      {/* Breadcrumb */}
      <p className="mb-5 font-mono text-xs text-[#6B7280]">
        <Link href="/results" className="transition-colors hover:text-[#155DFC]">
          My Results
        </Link>
        {" / "}
        {submission.examTitle || "Exam"} / Results
      </p>

      {/* Header */}
      <div className="mb-6 flex items-center gap-3">
        <div className="flex h-11 w-12 shrink-0 items-center justify-center rounded-lg border border-[#E5E7EB] bg-[#EAF2FF] text-xl font-extrabold text-[#155DFC]">
          ✓
        </div>

        <div className="flex min-h-11 flex-1 items-center rounded-lg border border-[#E5E7EB] bg-white px-4 py-2">
          <h1 className="text-lg font-extrabold text-[#155DFC] sm:text-xl">
            Results: {submission.examTitle || "Exam"}
          </h1>
        </div>
      </div>

      {/* Results Summary */}
      <div className="mb-6 rounded-xl border border-[#E5E7EB] bg-white p-4 shadow-sm">
        <h2 className="mb-4 text-base font-extrabold text-[#1F2937]">
          Results:
        </h2>

        <div className="flex flex-col items-center gap-6 sm:flex-row sm:items-center">
          {/* Donut Chart */}
          <div className="flex min-h-[190px] w-full items-center justify-center rounded-lg bg-[#F7F8FC] p-4 sm:w-[190px]">
            <div
              className="relative flex h-32 w-32 items-center justify-center rounded-full"
              style={{
                background: `conic-gradient(#16A36A 0% ${correctPercentage}%, #E05260 ${correctPercentage}% 100%)`,
              }}
            >
              <div className="flex h-[78px] w-[78px] flex-col items-center justify-center rounded-full bg-white">
                <span className="text-xl font-extrabold text-[#1F2937]">
                  {Math.round(correctPercentage)}%
                </span>
                <span className="text-[9px] font-semibold text-[#6B7280]">
                  Score
                </span>
              </div>
            </div>
          </div>

          {/* Statistics */}
          <div className="flex flex-1 flex-col gap-3">
            <div className="flex items-center gap-2 text-xs font-bold text-[#1F2937]">
              <span className="h-3 w-3 rounded-sm bg-[#16A36A]" />
              Correct: {correctAnswers}
            </div>

            <div className="flex items-center gap-2 text-xs font-bold text-[#1F2937]">
              <span className="h-3 w-3 rounded-sm bg-[#E05260]" />
              Incorrect: {wrongAnswers}
            </div>

            <div className="mt-2 border-t border-dashed border-[#E5E7EB] pt-3">
              <p className="text-xs font-semibold text-[#6B7280]">
                Total Questions
              </p>

              <p className="mt-1 text-lg font-extrabold text-[#1F2937]">
                {totalQuestions}
              </p>
            </div>

            <div>
              <p className="text-xs font-semibold text-[#6B7280]">
                Score
              </p>

              <p className="mt-1 text-lg font-extrabold text-[#155DFC]">
                {submission.score}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Questions Review */}
      <div className="mb-5">
        <h2 className="mb-4 rounded-lg border border-[#E5E7EB] bg-[#EAF2FF] px-4 py-3 text-sm font-extrabold text-[#155DFC]">
          Questions Review
        </h2>

        <div className="flex flex-col gap-5">
          {analytics.map((item, index) => {
            const selectedText = getAnswerText(
              item.selectedAnswer
            );

            const correctText = getAnswerText(
              item.correctAnswer
            );

            return (
              <div
                key={item.questionId}
                className="rounded-xl border border-[#E5E7EB] bg-white p-4 shadow-sm"
              >
                <h3 className="mb-3 text-sm font-extrabold text-[#1F2937]">
                  {index + 1}. {item.questionText}
                </h3>

                {/* Selected Answer */}
                <div
                  className={`mb-2 flex items-start gap-2 rounded-lg border p-3 text-xs font-semibold ${
                    item.isCorrect
                      ? "border-[#A7E3C5] bg-[#ECFDF3] text-[#1F2937]"
                      : "border-[#F3B8BE] bg-[#FEF2F2] text-[#1F2937]"
                  }`}
                >
                  <span className="font-extrabold">
                    {item.isCorrect ? "✓" : "✕"}
                  </span>

                  <div className="min-w-0">
                    <p className="mb-1 text-[10px] font-bold text-[#6B7280]">
                      Your Answer
                    </p>

                    <p className="break-words">
                      {selectedText}
                    </p>
                  </div>
                </div>

                {/* Correct Answer */}
                {!item.isCorrect && (
                  <div className="flex items-start gap-2 rounded-lg border border-[#A7E3C5] bg-[#ECFDF3] p-3 text-xs font-semibold text-[#1F2937]">
                    <span className="font-extrabold text-[#16A36A]">
                      ✓
                    </span>

                    <div className="min-w-0">
                      <p className="mb-1 text-[10px] font-bold text-[#6B7280]">
                        Correct Answer
                      </p>

                      <p className="break-words">
                        {correctText}
                      </p>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Actions */}
      <div className="mt-6 flex flex-col gap-3 sm:flex-row">
        <Link
          href={`/exams/${submission.examId}`}
          className="flex flex-1 items-center justify-center gap-2 rounded-lg border border-[#E5E7EB] bg-white px-5 py-3 text-xs font-extrabold text-[#1F2937] transition-colors hover:bg-[#F7F8FC]"
        >
          ↻ Restart
        </Link>

        <Link
          href="/diplomas"
          className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-[#155DFC] px-5 py-3 text-xs font-extrabold text-white transition-colors hover:bg-[#124BD1]"
        >
          Explore →
        </Link>
      </div>
    </div>
  );
}

export default function SubmissionResultPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[350px] items-center justify-center">
          <p className="font-semibold text-[#155DFC]">
            Loading result...
          </p>
        </div>
      }
    >
      <ResultContent />
    </Suspense>
  );
}
