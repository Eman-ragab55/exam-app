
import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";

const API_BASE_URL =
  "https://exam-app.elevate-bootcamp.cloud";

type RouteContext = {
  params: Promise<{
    examId: string;
  }>;
};

// GET Exam Details
export async function GET(
  request: NextRequest,
  context: RouteContext
) {
  try {
    const { examId } = await context.params;

    const cookieStore = await cookies();
    const token = cookieStore.get("exam_token")?.value;

    if (!token) {
      return NextResponse.json(
        { message: "Unauthorized. Please login first." },
        { status: 401 }
      );
    }

    const response = await fetch(
      `${API_BASE_URL}/api/exams/${encodeURIComponent(examId)}`,
      {
        method: "GET",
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
    console.error("Get exam details error:", error);

    return NextResponse.json(
      { message: "Failed to fetch exam details." },
      { status: 500 }
    );
  }
}

// PUT Update Exam
export async function PUT(
  request: NextRequest,
  context: RouteContext
) {
  try {
    const { examId } = await context.params;

    const cookieStore = await cookies();
    const token = cookieStore.get("exam_token")?.value;

    if (!token) {
      return NextResponse.json(
        { message: "Unauthorized. Please login first." },
        { status: 401 }
      );
    }

    const body = await request.json();

    const response = await fetch(
      `${API_BASE_URL}/api/exams/${encodeURIComponent(examId)}`,
      {
        method: "PUT",
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(body),
        cache: "no-store",
      }
    );

    const data = await response.json().catch(() => null);

    return NextResponse.json(data, {
      status: response.status,
    });
  } catch (error) {
    console.error("Update exam error:", error);

    return NextResponse.json(
      { message: "Failed to update exam." },
      { status: 500 }
    );
  }
}

// DELETE Exam
export async function DELETE(
  request: NextRequest,
  context: RouteContext
) {
  try {
    const { examId } = await context.params;

    const cookieStore = await cookies();
    const token = cookieStore.get("exam_token")?.value;

    if (!token) {
      return NextResponse.json(
        { message: "Unauthorized. Please login first." },
        { status: 401 }
      );
    }

    const response = await fetch(
      `${API_BASE_URL}/api/exams/${encodeURIComponent(examId)}`,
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
    console.error("Delete exam error:", error);

    return NextResponse.json(
      { message: "Failed to delete exam." },
      { status: 500 }
    );
  }
}
