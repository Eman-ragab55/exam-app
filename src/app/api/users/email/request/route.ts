
import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";

const API_BASE_URL = "https://exam-app.elevate-bootcamp.cloud";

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

    if (!body.newEmail?.trim()) {
      return NextResponse.json(
        { message: "New email is required." },
        { status: 400 }
      );
    }

    const response = await fetch(
      `${API_BASE_URL}/api/users/email/request`,
      {
        method: "POST",
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          newEmail: body.newEmail.trim(),
        }),
        cache: "no-store",
      }
    );

    const data = await response.json().catch(() => null);

    return NextResponse.json(
      {
        message: data?.message || "Request completed.",
      },
      { status: response.status }
    );
  } catch (error) {
    console.error("Email change request error:", error);

    return NextResponse.json(
      { message: "Failed to request email change." },
      { status: 500 }
    );
  }
}
