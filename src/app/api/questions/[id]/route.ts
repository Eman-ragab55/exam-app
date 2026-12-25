
import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";

const API_BASE_URL = "https://exam-app.elevate-bootcamp.cloud";

type RouteContext = {
  params: Promise<{
    id: string;
  }>;
};

// PUT: Update question
export async function PUT(
  request: NextRequest,
  context: RouteContext
) {
  try {
    const { id } = await context.params;

    const cookieStore = await cookies();
    const token = cookieStore.get("exam_token")?.value;

    if (!token) {
      return NextResponse.json(
        { message: "Unauthorized. Please login first." },
        { status: 401 }
      );
    }

    const body = await request.json();
    const { text, answers } = body;

    if (
      typeof text !== "string" ||
      !text.trim() ||
      !Array.isArray(answers) ||
      answers.length < 2
    ) {
      return NextResponse.json(
        {
          message:
            "Question text and at least two answers are required.",
        },
        { status: 400 }
      );
    }

    const hasInvalidAnswer = answers.some(
      (answer) =>
        typeof answer.text !== "string" ||
        !answer.text.trim() ||
        typeof answer.isCorrect !== "boolean"
    );

    if (hasInvalidAnswer) {
      return NextResponse.json(
        {
          message:
            "Each answer must have text and an isCorrect value.",
        },
        { status: 400 }
      );
    }

    const correctAnswers = answers.filter(
      (answer) => answer.isCorrect === true
    );

    if (correctAnswers.length !== 1) {
      return NextResponse.json(
        {
          message:
            "A question must have exactly one correct answer.",
        },
        { status: 400 }
      );
    }

    const response = await fetch(
      `${API_BASE_URL}/api/questions/${encodeURIComponent(id)}`,
      {
        method: "PUT",
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          text: text.trim(),
          answers: answers.map((answer) => ({
            text: answer.text.trim(),
            isCorrect: answer.isCorrect,
          })),
        }),
        cache: "no-store",
      }
    );

    const data = await response.json().catch(() => null);

    return NextResponse.json(data, {
      status: response.status,
    });
  } catch (error) {
    console.error("Update question error:", error);

    return NextResponse.json(
      { message: "Failed to update question." },
      { status: 500 }
    );
  }
}

// DELETE: Delete question
export async function DELETE(
  request: NextRequest,
  context: RouteContext
) {
  try {
    const { id } = await context.params;

    const cookieStore = await cookies();
    const token = cookieStore.get("exam_token")?.value;

    if (!token) {
      return NextResponse.json(
        { message: "Unauthorized. Please login first." },
        { status: 401 }
      );
    }

    const response = await fetch(
      `${API_BASE_URL}/api/questions/${encodeURIComponent(id)}`,
      {
        method: "DELETE",
        headers: {
          Accept: "application/json",
          Authorization: `Bearer ${token}`,
        },
        cache: "no-store",
      }
    );

    const data = await response.json().catch(() => null);

    return NextResponse.json(data, {
      status: response.status,
    });
  } catch (error) {
    console.error("Delete question error:", error);

    return NextResponse.json(
      { message: "Failed to delete question." },
      { status: 500 }
    );
  }
}
