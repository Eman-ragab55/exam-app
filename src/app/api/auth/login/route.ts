
import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    const { username, password } = body;

    if (!username?.trim() || !password) {
      return NextResponse.json(
        { message: "Username and password are required" },
        { status: 400 }
      );
    }

    const response = await fetch(
      "https://exam-app.elevate-bootcamp.cloud/api/auth/login",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          username: username.trim(),
          password,
        }),
        cache: "no-store",
      }
    );

    const data = await response.json().catch(() => null);

    // Temporary debugging without exposing the token
    console.log("LOGIN RESPONSE:", {
      keys: data ? Object.keys(data) : [],
      payloadKeys: data?.payload
        ? Object.keys(data.payload)
        : [],
      hasToken: Boolean(data?.token),
      hasPayloadToken: Boolean(data?.payload?.token),
    });

    if (!response.ok) {
      return NextResponse.json(
        {
          message: data?.message || "Invalid username or password",
        },
        { status: response.status }
      );
    }

    const token = data?.token || data?.payload?.token;

    if (!token) {
      return NextResponse.json(
        { message: "Authentication token was not received" },
        { status: 500 }
      );
    }

    const result = NextResponse.json({
      message: "Login successful",
      user: data?.user || data?.payload?.user || null,
    });

    result.cookies.set("exam_token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });

    return result;
  } catch (error) {
    console.error("Login error:", error);

    return NextResponse.json(
      { message: "Something went wrong. Please try again." },
      { status: 500 }
    );
  }
}
