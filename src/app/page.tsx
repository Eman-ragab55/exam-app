
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

export const instant = false;

export default async function Home() {
  const cookieStore = await cookies();
  const token = cookieStore.get("exam_token")?.value;

  if (token) {
    redirect("/dashboard");
  }

  redirect("/login");
}
