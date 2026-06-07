"use client";

import Link from "next/link";
import { Home, ArrowLeft } from "lucide-react";

export default function NotFound() {
  return (
    <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", background: "var(--bg-dark)", position: "relative", overflow: "hidden" }}>
      <div className="blob" style={{ width: 500, height: 500, background: "#6366f1", top: -200, left: -200, opacity: 0.08 }} />
      <div className="blob" style={{ width: 400, height: 400, background: "#7c3aed", bottom: -100, right: -100, opacity: 0.08 }} />

      <div style={{ textAlign: "center", padding: "40px 20px", animation: "fadeInUp 0.6s ease forwards" }}>
        <div style={{ fontSize: "clamp(6rem, 15vw, 10rem)", fontWeight: 900, lineHeight: 1, marginBottom: "16px", background: "linear-gradient(135deg,#6366f1,#7c3aed)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", animation: "float 3s ease-in-out infinite" }}>
          404
        </div>
        <h1 style={{ fontSize: "clamp(1.4rem, 4vw, 2rem)", fontWeight: 800, color: "var(--text-primary)", marginBottom: "16px" }}>
          Page Not Found
        </h1>
        <p style={{ color: "var(--text-muted)", fontSize: "1rem", marginBottom: "36px", maxWidth: "400px", margin: "0 auto 36px" }}>
          Looks like this page went to find a startup and never came back. Let&apos;s get you home.
        </p>
        <div style={{ display: "flex", gap: "16px", justifyContent: "center", flexWrap: "wrap" }}>
          <Link href="/" className="btn-primary" style={{ padding: "12px 28px" }}>
            <Home size={18} /> Back Home
          </Link>
          <button onClick={() => window.history.back()} className="btn-secondary" style={{ padding: "12px 28px" }}>
            <ArrowLeft size={18} /> Go Back
          </button>
        </div>
      </div>

      <style>{`
        @keyframes float {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-15px); }
        }
        @keyframes fadeInUp {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </div>
  );
}

