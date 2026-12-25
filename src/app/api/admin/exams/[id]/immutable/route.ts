
import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";

const API_BASE_URL = "https://exam-app.elevate-bootcamp.cloud";

interface RouteContext {
  params: Promise<{
    id: string;
  }>;
}

export async function PATCH(
  request: NextRequest,
  { params }: RouteContext
) {
  try {
    const { id } = await params;

    if (!id) {
      return NextResponse.json(
        { message: "Question ID is required." },
        { status: 400 }
      );
    }

    const cookieStore = await cookies();
    const token = cookieStore.get("exam_token")?.value;

    if (!token) {
      return NextResponse.json(
        { message: "Authentication token is missing." },
        { status: 401 }
      );
    }

    const body = await request.json();

    if (typeof body.immutable !== "boolean") {
      return NextResponse.json(
        { message: "Immutable must be a boolean." },
        { status: 400 }
      );
    }

    const response = await fetch(
      `${API_BASE_URL}/api/admin/questions/${encodeURIComponent(id)}/immutable`,
      {
        method: "PATCH",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          immutable: body.immutable,
        }),
        cache: "no-store",
      }
    );

    const data = await response.json().catch(() => null);

    return NextResponse.json(data ?? {}, {
      status: response.status,
    });
  } catch (error) {
    console.error("Update question immutable error:", error);

    return NextResponse.json(
      { message: "Something went wrong while updating the question." },
      { status: 500 }
    );
  }
}
