"use client";

import { useEffect, useState } from "react";
import api from "@/lib/api";
import { Application, Opportunity } from "@/types";
import { Clock, CheckCircle, XCircle, ExternalLink } from "lucide-react";

interface PopulatedApp extends Application {
  opportunity_id: Opportunity;
}

export default function MyApplicationsPage() {
  const [applications, setApplications] = useState<PopulatedApp[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get("/api/applications/mine")
      .then((r) => setApplications(r.data))
      .catch(() => setApplications([]))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div style={{ display: "flex", justifyContent: "center", padding: "60px" }}><div className="spinner" /></div>;

  const statusIcon = (s: string) => {
    if (s === "accepted") return <CheckCircle size={16} color="#10b981" />;
    if (s === "rejected") return <XCircle size={16} color="#ef4444" />;
    return <Clock size={16} color="#f59e0b" />;
  };

  const statusBadge = (s: string) => {
    if (s === "accepted") return <span className="badge badge-success">Accepted</span>;
    if (s === "rejected") return <span className="badge badge-danger">Rejected</span>;
    return <span className="badge badge-warning">Pending</span>;
  };

  return (
    <div>
      <div style={{ marginBottom: "32px" }}>
        <h1 style={{ fontSize: "1.6rem", fontWeight: 800, color: "var(--text-primary)" }}>My Applications</h1>
        <p style={{ color: "var(--text-muted)", fontSize: "0.875rem" }}>{applications.length} application(s) submitted.</p>
      </div>

      {applications.length === 0 ? (
        <div className="glass-card" style={{ padding: "60px", textAlign: "center", color: "var(--text-muted)" }}>
          <Clock size={48} style={{ opacity: 0.3, marginBottom: 16 }} />
          <p>You haven&apos;t applied to any opportunities yet.</p>
          <a href="/opportunities" style={{ color: "var(--primary-light)", marginTop: "12px", display: "inline-block" }}>Browse Opportunities →</a>
        </div>
      ) : (
        <div style={{ overflowX: "auto" }}>
          <table className="data-table" style={{ minWidth: "600px" }}>
            <thead>
              <tr>
                <th>Opportunity</th>
                <th>Startup</th>
                <th>Applied</th>
                <th>Portfolio</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {applications.map((app) => {
                const opp = app.opportunity_id as Opportunity;
                return (
                  <tr key={app._id}>
                    <td style={{ color: "var(--text-primary)", fontWeight: 600 }}>{opp?.role_title || "—"}</td>
                    <td>{opp?.startup_name || "—"}</td>
                    <td>{new Date(app.applied_at).toLocaleDateString()}</td>
                    <td>
                      {app.portfolio_link ? (
                        <a href={app.portfolio_link} target="_blank" rel="noopener noreferrer"
                          style={{ display: "inline-flex", alignItems: "center", gap: "4px", color: "var(--primary-light)", fontSize: "0.8rem" }}>
                          <ExternalLink size={12} /> View
                        </a>
                      ) : "—"}
                    </td>
                    <td>
                      <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                        {statusIcon(app.status)} {statusBadge(app.status)}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
