"use client";

import { useEffect, useState, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import api from "@/lib/api";
import { CheckCircle, Zap } from "lucide-react";
import Link from "next/link";
import { motion } from "framer-motion";

function PaymentSuccessContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const sessionId = searchParams.get("session_id");
  const [status, setStatus] = useState<"loading" | "success" | "error">("loading");

  useEffect(() => {
    if (!sessionId) { setStatus("error"); return; }
    api.post("/api/payments/verify", { session_id: sessionId })
      .then(() => setStatus("success"))
      .catch(() => setStatus("error"));
  }, [sessionId]);

  if (status === "loading") return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "16px" }}>
      <div className="spinner" />
      <p style={{ color: "var(--text-muted)" }}>Verifying payment...</p>
    </div>
  );

  if (status === "error") return (
    <div style={{ textAlign: "center" }}>
      <p style={{ color: "#ef4444", fontSize: "1.1rem", marginBottom: "20px" }}>Payment verification failed. Please contact support.</p>
      <Link href="/dashboard" className="btn-secondary">Back to Dashboard</Link>
    </div>
  );

  return (
    <motion.div initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ duration: 0.5, type: "spring" }} style={{ textAlign: "center" }}>
      <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
        style={{ width: 100, height: 100, borderRadius: "50%", background: "rgba(16,185,129,0.15)", border: "2px solid #10b981", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 28px" }}>
        <CheckCircle size={48} color="#10b981" />
      </motion.div>
      <h1 style={{ fontSize: "2rem", fontWeight: 900, color: "var(--text-primary)", marginBottom: "12px" }}>Payment Successful! 🎉</h1>
      <p style={{ color: "var(--text-secondary)", marginBottom: "8px", fontSize: "1rem" }}>
        You&apos;re now a <span style={{ color: "#f59e0b", fontWeight: 700 }}>Premium Founder</span>!
      </p>
      <p style={{ color: "var(--text-muted)", fontSize: "0.875rem", marginBottom: "36px" }}>
        You can now post unlimited opportunities on StartupForge.
      </p>
      <Link href="/dashboard/founder/add-opportunity" className="btn-primary" style={{ fontSize: "1rem", padding: "14px 28px" }}>
        <Zap size={18} /> Post Unlimited Opportunities
      </Link>
    </motion.div>
  );
}

export default function PaymentSuccessPage() {
  return (
    <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", padding: "40px 20px", position: "relative" }}>
      <div className="blob" style={{ width: 400, height: 400, background: "#10b981", top: -100, right: -100, opacity: 0.08 }} />
      <div className="blob" style={{ width: 300, height: 300, background: "#6366f1", bottom: -100, left: -100, opacity: 0.08 }} />
      <div className="glass-card" style={{ padding: "60px", maxWidth: "480px", width: "100%" }}>
        <Suspense fallback={<div className="spinner" style={{ margin: "0 auto" }} />}>
          <PaymentSuccessContent />
        </Suspense>
      </div>
    </div>
  );
}
