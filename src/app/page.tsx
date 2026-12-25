import { cookies } from "next/headers";
import { redirect } from "next/navigation";

export const instant = false;

const API_BASE_URL = "https://exam-app.elevate-bootcamp.cloud";

export default async function Home() {
  const cookieStore = await cookies();
  const token = cookieStore.get("exam_token")?.value;

  if (!token) {
    redirect("/login");
  }

  let data;

  try {
    const response = await fetch(`${API_BASE_URL}/api/users/profile`, {
      method: "GET",
      headers: {
        Accept: "application/json",
        Authorization: `Bearer ${token}`,
      },
      cache: "no-store",
    });

    if (!response.ok) {
      redirect("/login");
    }

    data = await response.json();
  } catch (error) {
    if (error instanceof Error && error.message === "NEXT_REDIRECT") {
      throw error;
    }

    redirect("/login");
  }

  const role = data?.payload?.user?.role?.toUpperCase();

  if (role === "ADMIN" || role === "SUPER_ADMIN") {
    redirect("/admin");
  }

  if (role) {
    redirect("/dashboard");
  }

  redirect("/login");
}