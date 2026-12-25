
import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";

const API_BASE_URL = "https://exam-app.elevate-bootcamp.cloud";

// GET: Get all submissions
export async function GET(request: NextRequest) {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get("exam_token")?.value;

    if (!token) {
      return NextResponse.json(
        { message: "Unauthorized. Please login first." },
        { status: 401 }
      );
    }

    const searchParams = new URLSearchParams();

    const allowedParams = [
      "examId",
      "page",
      "limit",
      "search",
    ];

    allowedParams.forEach((param) => {
      const value = request.nextUrl.searchParams.get(param);

      if (value !== null) {
        searchParams.set(param, value);
      }
    });

    const queryString = searchParams.toString();

    const response = await fetch(
      `${API_BASE_URL}/api/submissions${queryString ? `?${queryString}` : ""}`,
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
    console.error("Get submissions error:", error);

    return NextResponse.json(
      { message: "Failed to fetch submissions." },
      { status: 500 }
    );
  }
}

// POST: Submit exam answers
export async function POST(request: NextRequest) {
  try {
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
      `${API_BASE_URL}/api/submissions`,
      {
        method: "POST",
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
    console.error("Submit exam error:", error);

    return NextResponse.json(
      { message: "Failed to submit exam answers." },
      { status: 500 }
    );
  }
}
