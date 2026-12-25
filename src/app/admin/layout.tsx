
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import AdminSidebar from "@/src/features/admin/components/AdminSidebar";

export const instant = false;

interface AdminLayoutProps {
  children: React.ReactNode;
}

const API_BASE_URL = "https://exam-app.elevate-bootcamp.cloud";

export default async function AdminLayout({
  children,
}: AdminLayoutProps) {
  await connection();

  const cookieStore = await cookies();
  const token = cookieStore.get("exam_token")?.value;

  if (!token) {
    redirect("/login");
  }

  let data;

  try {
    const response = await fetch(
      `${API_BASE_URL}/api/users/profile`,
      {
        method: "GET",
        headers: {
          Accept: "application/json",
          Authorization: `Bearer ${token}`,
        },
        cache: "no-store",
      }
    );

    if (!response.ok) {
      redirect("/login");
    }

    data = await response.json();
  } catch (error) {
    if (
      error instanceof Error &&
      error.message === "NEXT_REDIRECT"
    ) {
      throw error;
    }

    redirect("/dashboard");
  }

  const role = data?.payload?.user?.role;

  if (role !== "ADMIN" && role !== "SUPER_ADMIN") {
    redirect("/dashboard");
  }

  return (
    <div className="flex min-h-screen bg-[#F7F8FC]">
      <AdminSidebar />
      <main className="min-w-0 flex-1 p-5 md:p-8">
        {children}
      </main>
    </div>
  );
}
