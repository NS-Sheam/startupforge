"use client";

import { useEffect, useState } from "react";
import api from "@/lib/api";
import { Payment } from "@/types";
import { DollarSign } from "lucide-react";

export default function AdminTransactionsPage() {
  const [payments, setPayments] = useState<Payment[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get("/api/payments")
      .then((r) => setPayments(r.data))
      .catch(() => setPayments([]))
      .finally(() => setLoading(false));
  }, []);

  const totalRevenue = payments.filter((p) => p.payment_status === "completed").reduce((s, p) => s + p.amount, 0);

  if (loading) return <div style={{ display: "flex", justifyContent: "center", padding: "60px" }}><div className="spinner" /></div>;

  return (
    <div>
      <div style={{ marginBottom: "32px" }}>
        <h1 style={{ fontSize: "1.6rem", fontWeight: 800, color: "var(--text-primary)" }}>Transactions</h1>
        <p style={{ color: "var(--text-muted)", fontSize: "0.875rem" }}>{payments.length} total transactions.</p>
      </div>

      {/* Revenue card */}
      <div className="stat-card" style={{ marginBottom: "28px", maxWidth: "300px" }}>
        <div style={{ width: 52, height: 52, borderRadius: "14px", background: "rgba(16,185,129,0.2)", display: "flex", alignItems: "center", justifyContent: "center", color: "#10b981" }}>
          <DollarSign size={24} />
        </div>
        <div>
          <p style={{ fontSize: "1.8rem", fontWeight: 900, color: "var(--text-primary)" }}>${totalRevenue.toFixed(2)}</p>
          <p style={{ color: "var(--text-muted)", fontSize: "0.8rem" }}>Total Revenue</p>
        </div>
      </div>

      <div className="glass-card" style={{ overflow: "hidden" }}>
        <div style={{ overflowX: "auto" }}>
          <table className="data-table">
            <thead>
              <tr>
                <th>User</th>
                <th>Amount</th>
                <th>Transaction ID</th>
                <th>Paid At</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {payments.map((p) => (
                <tr key={p._id}>
                  <td>{p.user_email}</td>
                  <td style={{ color: "#10b981", fontWeight: 700 }}>${p.amount.toFixed(2)}</td>
                  <td style={{ fontFamily: "monospace", fontSize: "0.75rem", maxWidth: "200px", overflow: "hidden", textOverflow: "ellipsis" }}>{p.transaction_id}</td>
                  <td>{p.paid_at ? new Date(p.paid_at).toLocaleDateString() : "—"}</td>
                  <td>
                    <span className={`badge ${p.payment_status === "completed" ? "badge-success" : p.payment_status === "failed" ? "badge-danger" : "badge-warning"}`}>
                      {p.payment_status}
                    </span>
                  </td>
                </tr>
              ))}
              {payments.length === 0 && (
                <tr><td colSpan={5} style={{ textAlign: "center", padding: "40px", color: "var(--text-muted)" }}>No transactions yet.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
