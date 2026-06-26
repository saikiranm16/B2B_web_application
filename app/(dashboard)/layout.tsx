"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { Sidebar } from "@/components/dashboard/sidebar";
import { TierLimitModal } from "@/components/dashboard/tier-limit-modal";
import { TopBar } from "@/components/dashboard/topbar";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      router.push("/signin");
    }
  }, [router]);

  return (
    <div className="flex min-h-screen flex-col bg-[#f5f7fb] text-slate-950 md:flex-row">
      {/* Desktop Sidebar */}
      <Sidebar />

      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Bar */}
        <TopBar />

        {/* Main Content */}
        <main className="flex-1 overflow-auto subtle-grid">
          {children}
        </main>
      </div>
      <TierLimitModal />
    </div>
  );
}
