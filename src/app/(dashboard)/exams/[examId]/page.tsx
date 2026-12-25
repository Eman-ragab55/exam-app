
"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { Suspense, useCallback, useEffect, useState } from "react";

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
}

interface Answer {
  id: string;
  text: string;
  isCorrect?: boolean;
}

interface Question {
  id: string;
  text: string;
  answers: Answer[];
}

interface ExamResponse {
  status: boolean;
  code: number;
  message?: string;
  payload: {
    exam: Exam;
  };
}

interface QuestionsResponse {
  status: boolean;
  code: number;
  message?: string;
  payload: {
    questions: Question[];
  };
}

function ExamContent() {
  const params = useParams();
  const router = useRouter();
  const examId = params.examId as string;

  const [exam, setExam] = useState<Exam | null>(null);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [answers, setAnswers] = useState<Record<string, string>>({});

  const [currentIndex, setCurrentIndex] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState<number | null>(null);
  const [startedAt, setStartedAt] = useState("");

  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [submitError, setSubmitError] = useState("");

  // Fetch exam and questions
  useEffect(() => {
    async function fetchExamData() {
      try {
        setIsLoading(true);
        setError("");

        const startTime = new Date().toISOString();

        const [examResponse, questionsResponse] = await Promise.all([
          fetch(`/api/exams/${examId}`, {
            method: "GET",
            cache: "no-store",
          }),
          fetch(`/api/questions/exam/${examId}`, {
            method: "GET",
            cache: "no-store",
          }),
        ]);

        const examData: ExamResponse = await examResponse.json();
        const questionsData: QuestionsResponse =
          await questionsResponse.json();

        if (!examResponse.ok) {
          throw new Error(
            examData?.message || "Failed to load exam details."
          );
        }

        if (!questionsResponse.ok) {
          throw new Error(
            questionsData?.message || "Failed to load exam questions."
          );
        }

        if (!examData?.status || !examData?.payload?.exam) {
          throw new Error("Invalid exam response.");
        }

        if (
          !questionsData?.status ||
          !Array.isArray(questionsData?.payload?.questions)
        ) {
          throw new Error("Invalid questions response.");
        }

        if (questionsData.payload.questions.length === 0) {
          throw new Error("This exam has no questions available.");
        }

        setExam(examData.payload.exam);
        setQuestions(questionsData.payload.questions);
        setSecondsLeft(examData.payload.exam.duration * 60);
        setStartedAt(startTime);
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

    if (examId) {
      fetchExamData();
    }
  }, [examId]);

  // Timer
  useEffect(() => {
    if (secondsLeft === null || secondsLeft <= 0) {
      return;
    }

    const timer = setInterval(() => {
      setSecondsLeft((previous) =>
        previous !== null && previous > 0
          ? previous - 1
          : 0
      );
    }, 1000);

    return () => clearInterval(timer);
  }, [secondsLeft]);

  const formatTime = (totalSeconds: number) => {
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;

    return `${String(minutes).padStart(2, "0")}:${String(
      seconds
    ).padStart(2, "0")}`;
  };

  const handleSelectAnswer = (questionId: string, answerId: string) => {
    setAnswers((previous) => ({
      ...previous,
      [questionId]: answerId,
    }));

    setSubmitError("");
  };

  const answeredCount = questions.filter(
    (question) => answers[question.id]
  ).length;

  const progress =
    questions.length > 0
      ? (answeredCount / questions.length) * 100
      : 0;

  const currentQuestion = questions[currentIndex];

  const handleSubmit = useCallback(async () => {
    if (!exam) return;

    const unansweredQuestions = questions.filter(
      (question) => !answers[question.id]
    );

    if (unansweredQuestions.length > 0) {
      const firstUnansweredIndex = questions.findIndex(
        (question) => !answers[question.id]
      );

      setCurrentIndex(firstUnansweredIndex);

      setSubmitError(
        `Please answer all questions. ${unansweredQuestions.length} question(s) remaining.`
      );

      return;
    }

    try {
      setIsSubmitting(true);
      setSubmitError("");

      const submissionAnswers = questions.map((question) => ({
        questionId: question.id,
        answerId: answers[question.id],
      }));

      const response = await fetch("/api/submissions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          examId: exam.id,
          answers: submissionAnswers,
          startedAt,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data?.message || "Failed to submit exam."
        );
      }

      const submissionId = data?.payload?.submission?.id;

      if (!submissionId) {
        throw new Error(
          "Exam was submitted, but the result ID was not received."
        );
      }

      router.push(`/results/${submissionId}`);
    } catch (err) {
      setSubmitError(
        err instanceof Error
          ? err.message
          : "Something went wrong while submitting."
      );

      setIsSubmitting(false);
    }
  }, [exam, questions, answers, startedAt, router]);

  // Loading
  if (isLoading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <p className="font-semibold text-[#155DFC]">
          Loading exam questions...
        </p>
      </div>
    );
  }

  // Error
  if (error || !exam || questions.length === 0) {
    return (
      <div className="border-2 border-red-300 bg-red-50 p-8 text-center">
        <p className="font-semibold text-red-600">
          {error || "Unable to load exam."}
        </p>

        <Link
          href="/diplomas"
          className="mt-5 inline-flex border-2 border-[#155DFC] bg-[#155DFC] px-5 py-2 font-bold text-white shadow-[3px_3px_0_#D1D5DB] transition-colors hover:bg-[#124BD1]"
        >
          Back to Diplomas
        </Link>
      </div>
    );
  }

  const isLastQuestion = currentIndex === questions.length - 1;
  const isTimeExpired = secondsLeft === 0;

  return (
    <div className="min-h-screen">
      {/* Breadcrumb */}
      <p className="mb-5 font-mono text-xs text-[#6B7280]">
        <Link href="/diplomas" className="hover:text-[#155DFC]">
          Diplomas
        </Link>
        {" / "}
        <Link
          href={`/diplomas/${exam.diplomaId}`}
          className="hover:text-[#155DFC]"
        >
          {exam.diploma?.title || "Diploma"}
        </Link>
        {" / "}
        {exam.title}
      </p>

      {/* Exam Header */}
      <div className="mb-6 flex items-center gap-3">
        <Link
          href={`/diplomas/${exam.diplomaId}`}
          aria-label="Back to exams"
          className="flex h-10 w-12 shrink-0 items-center justify-center border-2 border-[#E5E7EB] bg-white text-2xl text-[#1F2937] shadow-[3px_3px_0_#D1D5DB] transition-colors hover:bg-[#EAF2FF]"
        >
          ‹
        </Link>

        <div className="flex min-h-[42px] flex-1 items-center gap-3 border-2 border-[#155DFC] bg-[#155DFC] px-4 py-2 shadow-[4px_4px_0_#D1D5DB]">
          <span className="text-lg text-white">◉</span>

          <h1 className="text-base font-extrabold text-white sm:text-xl">
            {exam.title}
          </h1>
        </div>
      </div>

      {/* Exam Information */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-4 border-2 border-[#E5E7EB] bg-white p-3 shadow-[3px_3px_0_#D1D5DB]">
        <div className="min-w-0 flex-1">
          <p className="mb-1 text-[10px] font-bold text-[#9CA3AF]">
            {exam.diploma?.title || "Exam"} - Quiz
          </p>

          <p className="text-xs font-extrabold text-[#1F2937]">
            Question {currentIndex + 1} of {questions.length}
          </p>

          {/* Progress Bar */}
          <div className="mt-2 h-2 overflow-hidden border border-[#D1D5DB] bg-[#EAF2FF]">
            <div
              className="h-full bg-[#155DFC] transition-all duration-300"
              style={{ width: `${progress}%` }}
            />
          </div>

          <p className="mt-1 text-[10px] text-[#9CA3AF]">
            {answeredCount} of {questions.length} answered
          </p>
        </div>

        {/* Timer */}
        <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full border-[4px] border-[#155DFC] bg-white">
          <span
            className={`font-mono text-[11px] font-extrabold ${
              isTimeExpired ? "text-red-600" : "text-[#1F2937]"
            }`}
          >
            {formatTime(secondsLeft ?? 0)}
          </span>
        </div>
      </div>

      {/* Time Warning */}
      {isTimeExpired && (
        <div className="mb-4 border-2 border-red-300 bg-red-50 p-3 text-center text-sm font-bold text-red-600">
          Time is up! Please complete any unanswered questions to submit your exam.
        </div>
      )}

      {/* Question */}
      <div className="border-2 border-[#E5E7EB] bg-white p-4 shadow-[4px_4px_0_#D1D5DB] sm:p-5">
        <h2 className="mb-4 text-base font-extrabold text-[#155DFC] sm:text-lg">
          {currentQuestion.text}
        </h2>

        {/* Answers */}
        <div className="flex flex-col gap-2">
          {currentQuestion.answers.map((answer, index) => {
            const isSelected =
              answers[currentQuestion.id] === answer.id;

            return (
              <button
                key={answer.id}
                type="button"
                onClick={() =>
                  handleSelectAnswer(
                    currentQuestion.id,
                    answer.id
                  )
                }
                className={`flex w-full items-center gap-3 border-2 border-[#E5E7EB] px-3 py-2.5 text-left transition-colors ${
                  isSelected
                    ? "bg-[#EAF2FF] border-[#155DFC]"
                    : "bg-white hover:bg-[#F7F8FC]"
                }`}
              >
                <span
                  className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full border border-[#9CA3AF] ${
                    isSelected ? "bg-[#155DFC] border-[#155DFC]" : "bg-white"
                  }`}
                >
                  {isSelected && (
                    <span className="h-1.5 w-1.5 rounded-full bg-white" />
                  )}
                </span>

                <span className="min-w-0 flex-1 text-xs font-semibold text-[#1F2937] sm:text-sm">
                  {answer.text}
                </span>

                <span className="text-[10px] text-[#9CA3AF]">
                  {String.fromCharCode(65 + index)}
                </span>
              </button>
            );
          })}
        </div>

        {/* Submission Error */}
        {submitError && (
          <div className="mt-4 border-2 border-red-300 bg-red-50 p-3 text-xs font-semibold text-red-600">
            {submitError}
          </div>
        )}

        {/* Navigation */}
        <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-between">
          <button
            type="button"
            disabled={currentIndex === 0 || isSubmitting}
            onClick={() => {
              setCurrentIndex((previous) => previous - 1);
              setSubmitError("");
            }}
            className="border-2 border-[#E5E7EB] bg-[#F7F8FC] px-6 py-3 text-xs font-extrabold text-[#1F2937] shadow-[3px_3px_0_#D1D5DB] transition-colors hover:bg-[#EAF2FF] disabled:cursor-not-allowed disabled:opacity-40"
          >
            ‹ Previous
          </button>

          {isLastQuestion ? (
            <button
              type="button"
              disabled={isSubmitting}
              onClick={handleSubmit}
              className="border-2 border-[#155DFC] bg-[#155DFC] px-8 py-3 text-xs font-extrabold text-white shadow-[3px_3px_0_#D1D5DB] transition-colors hover:bg-[#124BD1] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSubmitting ? "SUBMITTING..." : "SUBMIT EXAM"}
            </button>
          ) : (
            <button
              type="button"
              onClick={() => {
                setCurrentIndex((previous) => previous + 1);
                setSubmitError("");
              }}
              className="border-2 border-[#155DFC] bg-[#155DFC] px-8 py-3 text-xs font-extrabold text-white shadow-[3px_3px_0_#D1D5DB] transition-colors hover:bg-[#124BD1]"
            >
              Next ›
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export default function TakeExamPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[400px] items-center justify-center">
          <p className="font-semibold text-[#155DFC]">
            Loading exam...
          </p>
        </div>
      }
    >
      <ExamContent />
    </Suspense>
  );
}
