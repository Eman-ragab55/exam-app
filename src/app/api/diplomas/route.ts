
import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";

const API_BASE_URL = "https://exam-app.elevate-bootcamp.cloud";

async function getToken() {
  const cookieStore = await cookies();
  return cookieStore.get("exam_token")?.value;
}

// Get all diplomas
export async function GET(request: NextRequest) {
  try {
    const token = await getToken();

    if (!token) {
      return NextResponse.json(
        { message: "You must login first" },
        { status: 401 }
      );
    }

    const searchParams = request.nextUrl.searchParams;
    const queryParams = new URLSearchParams();

    const allowedParams = [
      "page",
      "limit",
      "sortBy",
      "sortOrder",
      "immutable",
      "search",
    ];

    allowedParams.forEach((param) => {
      const value = searchParams.get(param);

      if (value !== null && value.trim() !== "") {
        queryParams.set(param, value);
      }
    });

    const queryString = queryParams.toString();

    const response = await fetch(
      `${API_BASE_URL}/api/diplomas${queryString ? `?${queryString}` : ""}`,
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
    console.error("Get diplomas error:", error);

    return NextResponse.json(
      { message: "Failed to fetch diplomas." },
      { status: 500 }
    );
  }
}

// Create a new diploma
export async function POST(request: NextRequest) {
  try {
    const token = await getToken();

    if (!token) {
      return NextResponse.json(
        { message: "You must login first" },
        { status: 401 }
      );
    }

    const body = await request.json();

    const response = await fetch(`${API_BASE_URL}/api/diplomas`, {
      method: "POST",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(body),
      cache: "no-store",
    });

    const data = await response.json().catch(() => null);

    return NextResponse.json(data, {
      status: response.status,
    });
  } catch (error) {
    console.error("Create diploma error:", error);

    return NextResponse.json(
      { message: "Failed to create diploma." },
      { status: 500 }
    );
  }
}
