"use client";

import { useEffect, useState } from "react";
import api from "@/lib/api";
import { Startup } from "@/types";
import toast from "react-hot-toast";
import { CheckCircle, XCircle, Rocket } from "lucide-react";

export default function AdminStartupsPage() {
  const [startups, setStartups] = useState<Startup[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("pending");

  const fetch = async () => {
    setLoading(true);
    try {
      const res = await api.get(`/api/startups?status=${filter}&limit=50`);
      setStartups(res.data.startups || []);
    } catch { setStartups([]); } finally { setLoading(false); }
  };

  useEffect(() => { fetch(); }, [filter]);

  const updateStatus = async (id: string, status: string) => {
    try {
      await api.patch(`/api/startups/${id}/status`, { status });
      toast.success(`Startup ${status}!`);
      fetch();
    } catch { toast.error("Failed to update"); }
  };

  return (
    <div>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "32px", flexWrap: "wrap", gap: "12px" }}>
        <div>
          <h1 style={{ fontSize: "1.6rem", fontWeight: 800, color: "var(--text-primary)" }}>Manage Startups</h1>
          <p style={{ color: "var(--text-muted)", fontSize: "0.875rem" }}>{startups.length} startup(s) found.</p>
        </div>
        <div style={{ display: "flex", gap: "8px" }}>
          {["pending", "approved", "rejected"].map((s) => (
            <button key={s} onClick={() => setFilter(s)}
              style={{ padding: "8px 16px", borderRadius: "8px", border: "1px solid", borderColor: filter === s ? "var(--primary)" : "rgba(255,255,255,0.1)", background: filter === s ? "rgba(99,102,241,0.15)" : "transparent", color: filter === s ? "white" : "var(--text-muted)", cursor: "pointer", fontSize: "0.8rem", fontWeight: 600, textTransform: "capitalize" }}>
              {s}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div style={{ display: "flex", justifyContent: "center", padding: "60px" }}><div className="spinner" /></div>
      ) : startups.length === 0 ? (
        <div className="glass-card" style={{ padding: "60px", textAlign: "center", color: "var(--text-muted)" }}>
          <Rocket size={48} style={{ opacity: 0.3, marginBottom: 16 }} />
          <p>No {filter} startups.</p>
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
          {startups.map((s) => (
            <div key={s._id} className="glass-card" style={{ padding: "24px", display: "flex", alignItems: "center", justifyContent: "space-between", gap: "16px", flexWrap: "wrap" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "16px", flex: 1 }}>
                {s.logo ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={s.logo} alt={s.startup_name} style={{ width: 52, height: 52, borderRadius: "12px", objectFit: "cover" }} />
                ) : (
                  <div style={{ width: 52, height: 52, borderRadius: "12px", background: "var(--gradient-primary)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "1.3rem", fontWeight: 900, color: "var(--text-primary)" }}>
                    {s.startup_name[0]}
                  </div>
                )}
                <div>
                  <h3 style={{ fontWeight: 700, color: "var(--text-primary)", marginBottom: "4px" }}>{s.startup_name}</h3>
                  <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
                    <span className="badge badge-primary">{s.industry}</span>
                    <span className="badge badge-gray">{s.funding_stage}</span>
                    <span style={{ color: "var(--text-muted)", fontSize: "0.8rem" }}>{s.founder_email}</span>
                  </div>
                </div>
              </div>
              <div style={{ display: "flex", gap: "10px" }}>
                {s.status !== "approved" && (
                  <button className="btn-success" onClick={() => updateStatus(s._id, "approved")} style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                    <CheckCircle size={15} /> Approve
                  </button>
                )}
                {s.status !== "rejected" && (
                  <button className="btn-danger" onClick={() => updateStatus(s._id, "rejected")} style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                    <XCircle size={15} /> Reject
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
