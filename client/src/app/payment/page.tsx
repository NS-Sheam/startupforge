"use client";

import { useState } from "react";
import api from "@/lib/api";
import { Zap, Check } from "lucide-react";
import { loadStripe } from "@stripe/stripe-js";
import toast from "react-hot-toast";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";

const stripePromise = loadStripe(process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY!);

const features = [
  "Unlimited opportunity postings",
  "Priority listing in search",
  "Premium badge on your startup",
  "Analytics dashboard access",
  "Advanced applicant filtering",
  "Email notifications for applications",
];

export default function PaymentPage() {
  const [loading, setLoading] = useState(false);

  const handleCheckout = async () => {
    setLoading(true);
    try {
      const res = await api.post("/api/payments/create-checkout");
      window.location.href = res.data.url;
    } catch (err: unknown) {
      toast.error((err as { response?: { data?: { message?: string } } })?.response?.data?.message || "Failed to initiate payment");
    } finally { setLoading(false); }
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", minHeight: "100vh" }}>
      <Navbar />
      <main style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", padding: "80px 24px" }}>
        <div style={{ maxWidth: "440px", width: "100%", textAlign: "center" }}>
          <div style={{ marginBottom: "32px" }}>
            <span className="badge badge-warning" style={{ fontSize: "0.8rem", display: "inline-flex", marginBottom: "16px" }}>⭐ Premium Plan</span>
            <h1 style={{ fontSize: "2.2rem", fontWeight: 900, color: "var(--text-primary)", marginBottom: "8px" }}>
              Unlock <span className="gradient-text">Premium</span>
            </h1>
            <p style={{ color: "var(--text-secondary)" }}>Post unlimited opportunities and build your dream team.</p>
          </div>

          <div className="glass-card" style={{ padding: "36px", marginBottom: "24px" }}>
            <div style={{ marginBottom: "28px" }}>
              <span style={{ fontSize: "3.5rem", fontWeight: 900, color: "var(--text-primary)" }}>$29</span>
              <span style={{ fontSize: "1.2rem", color: "var(--text-muted)" }}>.99</span>
              <p style={{ color: "var(--text-muted)", fontSize: "0.875rem", marginTop: "4px" }}>One-time payment · Lifetime access</p>
            </div>

            <ul style={{ listStyle: "none", marginBottom: "28px", display: "flex", flexDirection: "column", gap: "10px" }}>
              {features.map((f) => (
                <li key={f} style={{ display: "flex", alignItems: "center", gap: "10px", color: "var(--text-secondary)", fontSize: "0.9rem", textAlign: "left" }}>
                  <Check size={16} color="#10b981" style={{ flexShrink: 0 }} /> {f}
                </li>
              ))}
            </ul>

            <button onClick={handleCheckout} disabled={loading} className="btn-primary"
              style={{ width: "100%", justifyContent: "center", padding: "14px", fontSize: "1rem", background: "linear-gradient(135deg,#f59e0b,#d97706)" }}>
              {loading ? "Redirecting..." : <><Zap size={18} /> Upgrade to Premium</>}
            </button>
          </div>

          <p style={{ color: "var(--text-muted)", fontSize: "0.8rem" }}>
            🔒 Secured by Stripe · Cancel anytime
          </p>
        </div>
      </main>
      <Footer />
    </div>
  );
}
