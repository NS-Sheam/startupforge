"use client";

import { useUser } from "@/context/UserContext";
import { useSession } from "@/lib/auth-client";
import Sidebar from "@/components/dashboard/Sidebar";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { data: session, isPending } = useSession();
  const { loading } = useUser();
  const router = useRouter();

  useEffect(() => {
    if (!isPending && !loading && !session?.user) {
      router.push("/login");
    }
  }, [isPending, loading, session, router]);

  if (isPending || loading) {
    return (
      <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", background: "var(--bg-dark)" }}>
        <div style={{ textAlign: "center" }}>
          <div className="spinner" style={{ margin: "0 auto 16px" }} />
          <p style={{ color: "var(--text-muted)", fontSize: "0.875rem" }}>Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div style={{ display: "flex", minHeight: "100vh", background: "var(--bg-dark)" }}>
      <Sidebar />
      <main style={{ flex: 1, padding: "32px", overflow: "auto" }} className="dashboard-main">
        {children}
      </main>
      <style jsx global>{`
        @media (max-width: 768px) {
          .dashboard-main { padding: 16px !important; }
        }
      `}</style>
    </div>
  );
}
