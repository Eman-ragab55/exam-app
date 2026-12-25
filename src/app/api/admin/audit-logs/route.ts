
import { NextRequest, NextResponse } from "next/server";

const API_BASE_URL = "https://exam-app.elevate-bootcamp.cloud";

export async function GET(request: NextRequest) {
  const token = request.cookies.get("exam_token")?.value;

  if (!token) {
    return NextResponse.json(
      { status: false, message: "Unauthorized" },
      { status: 401 }
    );
  }

  const query = request.nextUrl.searchParams.toString();

  try {
    const response = await fetch(
      `${API_BASE_URL}/api/admin/audit-logs${query ? `?${query}` : ""}`,
      {
        method: "GET",
        headers: {
          Accept: "application/json",
          Authorization: `Bearer ${token}`,
        },
        cache: "no-store",
      }
    );

    const data = await response.json();

    return NextResponse.json(data, {
      status: response.status,
    });
  } catch (error) {
    console.error("Admin audit logs API error:", error);

    return NextResponse.json(
      { status: false, message: "Something went wrong" },
      { status: 500 }
    );
  }
}
