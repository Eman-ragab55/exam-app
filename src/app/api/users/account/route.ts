
import { NextResponse } from "next/server";
import { cookies } from "next/headers";

const API_BASE_URL = "https://exam-app.elevate-bootcamp.cloud";

export async function DELETE() {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get("exam_token")?.value;

    if (!token) {
      return NextResponse.json(
        { message: "Unauthorized. Please login first." },
        { status: 401 }
      );
    }

    const response = await fetch(
      `${API_BASE_URL}/api/users/account`,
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

    if (!response.ok) {
      return NextResponse.json(data, {
        status: response.status,
      });
    }

    const result = NextResponse.json(data, {
      status: response.status,
    });

    result.cookies.delete("exam_token");

    return result;
  } catch (error) {
    console.error("Delete account error:", error);

    return NextResponse.json(
      { message: "Failed to delete account." },
      { status: 500 }
    );
  }
}
