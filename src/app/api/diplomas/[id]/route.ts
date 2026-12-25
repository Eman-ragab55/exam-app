
import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";

const API_BASE_URL = "https://exam-app.elevate-bootcamp.cloud";

interface RouteContext {
  params: Promise<{
    id: string;
  }>;
}

async function getToken() {
  const cookieStore = await cookies();
  return cookieStore.get("exam_token")?.value;
}

// Get diploma by ID
export async function GET(
  request: NextRequest,
  context: RouteContext
) {
  try {
    const { id } = await context.params;
    const token = await getToken();

    if (!token) {
      return NextResponse.json(
        { message: "You must login first." },
        { status: 401 }
      );
    }

    const response = await fetch(
      `${API_BASE_URL}/api/diplomas/${encodeURIComponent(id)}`,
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
    console.error("Get diploma details error:", error);

    return NextResponse.json(
      { message: "Failed to fetch diploma details." },
      { status: 500 }
    );
  }
}

// Update diploma
export async function PUT(
  request: NextRequest,
  context: RouteContext
) {
  try {
    const { id } = await context.params;
    const token = await getToken();

    if (!token) {
      return NextResponse.json(
        { message: "You must login first." },
        { status: 401 }
      );
    }

    const body = await request.json();

    const response = await fetch(
      `${API_BASE_URL}/api/diplomas/${encodeURIComponent(id)}`,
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
    console.error("Update diploma error:", error);

    return NextResponse.json(
      { message: "Failed to update diploma." },
      { status: 500 }
    );
  }
}

// Delete diploma
export async function DELETE(
  request: NextRequest,
  context: RouteContext
) {
  try {
    const { id } = await context.params;
    const token = await getToken();

    if (!token) {
      return NextResponse.json(
        { message: "You must login first." },
        { status: 401 }
      );
    }

    const response = await fetch(
      `${API_BASE_URL}/api/diplomas/${encodeURIComponent(id)}`,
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
    console.error("Delete diploma error:", error);

    return NextResponse.json(
      { message: "Failed to delete diploma." },
      { status: 500 }
    );
  }
}
