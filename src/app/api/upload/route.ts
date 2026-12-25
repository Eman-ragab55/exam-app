import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";

const API_BASE_URL = "https://exam-app.elevate-bootcamp.cloud";

export async function POST(request: NextRequest) {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get("exam_token")?.value;

    if (!token) {
      return NextResponse.json(
        { status: false, message: "You must login first." },
        { status: 401 }
      );
    }

    const formData = await request.formData();
    const image = formData.get("image");

    if (!(image instanceof File)) {
      return NextResponse.json(
        { status: false, message: "Please select an image." },
        { status: 400 }
      );
    }

    const uploadFormData = new FormData();
    uploadFormData.append("image", image, image.name);

    const response = await fetch(`${API_BASE_URL}/api/upload`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
      },
      body: uploadFormData,
      cache: "no-store",
    });

    const responseText = await response.text();

    let data: any;

    try {
      data = JSON.parse(responseText);
    } catch {
      data = {
        message: responseText || "Invalid upload response from server.",
      };
    }

    if (!response.ok) {
      console.error("Backend upload failed:", {
        status: response.status,
        response: data,
      });

      return NextResponse.json(
        {
          status: false,
          message:
            data?.message ||
            data?.error ||
            `Image upload failed (${response.status}).`,
          details: data,
        },
        { status: response.status }
      );
    }

    const imageUrl =
      data?.url ||
      data?.payload?.url ||
      data?.payload?.image ||
      data?.image;

    if (!imageUrl) {
      console.error("Upload response does not contain an image URL:", data);

      return NextResponse.json(
        {
          status: false,
          message: "Image uploaded, but the server did not return an image URL.",
          details: data,
        },
        { status: 502 }
      );
    }

    return NextResponse.json({
      status: true,
      url: imageUrl,
    });
  } catch (error) {
    console.error("Image upload error:", error);

    return NextResponse.json(
      {
        status: false,
        message:
          error instanceof Error
            ? error.message
            : "Failed to upload image.",
      },
      { status: 500 }
    );
  }
}