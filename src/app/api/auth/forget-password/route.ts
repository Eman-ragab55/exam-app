
import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { email } = body;

    if (!email?.trim()) {
      return NextResponse.json(
        { message: "Email is required" },
        { status: 400 }
      );
    }

    const redirectUrl = new URL(
      "/reset-password",
      request.url
    ).toString();

    const response = await fetch(
      "https://exam-app.elevate-bootcamp.cloud/api/auth/forgot-password",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          email: email.trim(),
          redirectUrl,
        }),
        cache: "no-store",
      }
    );

    const data = await response.json().catch(() => null);

    if (!response.ok) {
      return NextResponse.json(
        {
          message: data?.message || "Unable to send password reset instructions",
        },
        { status: response.status }
      );
    }

    return NextResponse.json({
      message: data?.message || "Password reset instructions sent successfully",
    });
  } catch {
    return NextResponse.json(
      { message: "Something went wrong. Please try again." },
      { status: 500 }
    );
  }
}
