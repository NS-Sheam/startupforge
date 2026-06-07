"use client";

import { useEffect, useState } from "react";
import api from "@/lib/api";
import { Application, Opportunity } from "@/types";
import toast from "react-hot-toast";
import { CheckCircle, XCircle, Clock, ExternalLink, Mail } from "lucide-react";

interface PopulatedApplication extends Application {
  opportunity_id: Opportunity;
}

export default function FounderApplicationsPage() {
  const [applications, setApplications] = useState<PopulatedApplication[]>([]);
  const [loading, setLoading] = useState(true);

  const fetch = async () => {
    try {
      const res = await api.get("/api/applications/founder");
      setApplications(res.data);
    } catch { setApplications([]); } finally { setLoading(false); }
  };

  useEffect(() => { fetch(); }, []);

  const updateStatus = async (id: string, status: "accepted" | "rejected") => {
    try {
      await api.patch(`/api/applications/${id}/status`, { status });
      toast.success(`Application ${status}!`);
      fetch();
    } catch { toast.error("Failed to update"); }
  };

  if (loading) return <div style={{ display: "flex", justifyContent: "center", padding: "60px" }}><div className="spinner" /></div>;

  const statusBadge = (s: string) => {
    if (s === "accepted") return <span className="badge badge-success">Accepted</span>;
    if (s === "rejected") return <span className="badge badge-danger">Rejected</span>;
    return <span className="badge badge-warning">Pending</span>;
  };

  return (
    <div>
      <div style={{ marginBottom: "32px" }}>
        <h1 style={{ fontSize: "1.6rem", fontWeight: 800, color: "var(--text-primary)" }}>Applications</h1>
        <p style={{ color: "var(--text-muted)", fontSize: "0.875rem" }}>{applications.length} application(s) received.</p>
      </div>

      {applications.length === 0 ? (
        <div className="glass-card" style={{ padding: "60px", textAlign: "center", color: "var(--text-muted)" }}>
          <Clock size={48} style={{ opacity: 0.3, marginBottom: 16 }} />
          <p>No applications yet.</p>
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
          {applications.map((app) => (
            <div key={app._id} className="glass-card" style={{ padding: "24px" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: "12px" }}>
                <div style={{ flex: 1 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "8px" }}>
                    <h3 style={{ fontWeight: 700, color: "var(--text-primary)", fontSize: "1rem" }}>
                      {typeof app.opportunity_id === "object" ? (app.opportunity_id as Opportunity).role_title : "Opportunity"}
                    </h3>
                    {statusBadge(app.status)}
                  </div>
                  <div style={{ display: "flex", gap: "16px", flexWrap: "wrap", marginBottom: "12px" }}>
                    <span style={{ display: "flex", alignItems: "center", gap: "6px", color: "var(--text-muted)", fontSize: "0.8rem" }}>
                      <Mail size={13} /> {app.applicant_email}
                    </span>
                    <span style={{ color: "var(--text-muted)", fontSize: "0.8rem" }}>
                      Applied: {new Date(app.applied_at).toLocaleDateString()}
                    </span>
                  </div>
                  {app.portfolio_link && (
                    <a href={app.portfolio_link} target="_blank" rel="noopener noreferrer"
                      style={{ display: "inline-flex", alignItems: "center", gap: "6px", color: "var(--primary-light)", fontSize: "0.8rem", textDecoration: "none", marginBottom: "12px" }}>
                      <ExternalLink size={12} /> View Portfolio
                    </a>
                  )}
                  <div style={{ background: "rgba(255,255,255,0.03)", borderRadius: "8px", padding: "12px", marginTop: "4px" }}>
                    <p style={{ color: "var(--text-muted)", fontSize: "0.75rem", marginBottom: "4px", textTransform: "uppercase", letterSpacing: "0.05em" }}>Motivation</p>
                    <p style={{ color: "var(--text-secondary)", fontSize: "0.875rem", lineHeight: 1.6 }}>{app.motivation}</p>
                  </div>
                </div>

                {app.status === "pending" && (
                  <div style={{ display: "flex", flexDirection: "column", gap: "8px", flexShrink: 0 }}>
                    <button className="btn-success" onClick={() => updateStatus(app._id, "accepted")} style={{ display: "flex", alignItems: "center", gap: "6px", justifyContent: "center" }}>
                      <CheckCircle size={15} /> Accept
                    </button>
                    <button className="btn-danger" onClick={() => updateStatus(app._id, "rejected")} style={{ display: "flex", alignItems: "center", gap: "6px", justifyContent: "center" }}>
                      <XCircle size={15} /> Reject
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
