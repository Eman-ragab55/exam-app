
import { Suspense } from "react";
import Sidebar from "@/src/features/dashboard/components/Sidebar";

interface DashboardLayoutProps {
  children: React.ReactNode;
}

export default function DashboardLayout({
  children,
}: DashboardLayoutProps) {
  return (
    <div className="flex min-h-screen bg-[#F7F8FC]">
      <Suspense
        fallback={
          <aside className="w-[260px] shrink-0 bg-white" />
        }
      >
        <Sidebar />
      </Suspense>

      <main className="min-w-0 flex-1 p-8">
        {children}
      </main>
    </div>
  );
}
