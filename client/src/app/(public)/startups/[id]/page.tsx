"use client";

export const dynamic = "force-dynamic";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import api from "@/lib/api";
import { Startup, Opportunity } from "@/types";
import Link from "next/link";
import { ArrowLeft, Building2, Users, TrendingUp, Mail, Calendar, Globe, Clock } from "lucide-react";

export default function StartupDetailPage() {
  const { id } = useParams();
  const [startup, setStartup] = useState<Startup | null>(null);
  const [opportunities, setOpportunities] = useState<Opportunity[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.get(`/api/startups/${id}`),
      api.get(`/api/opportunities?startup_id=${id}&limit=50`),
    ]).then(([sr, or]) => {
      setStartup(sr.data);
      setOpportunities(or.data.opportunities || []);
    }).catch(() => {}).finally(() => setLoading(false));
  }, [id]);

  if (loading) return <div style={{ display: "flex", justifyContent: "center", padding: "120px 0" }}><div className="spinner" /></div>;
  if (!startup) return <div style={{ textAlign: "center", padding: "120px 0", color: "var(--text-muted)" }}>Startup not found.</div>;

  return (
    <div style={{ padding: "60px 0 100px" }}>
      <div className="container-xl">
        <Link href="/startups" style={{ display: "inline-flex", alignItems: "center", gap: "8px", color: "var(--text-muted)", textDecoration: "none", marginBottom: "32px", fontSize: "0.875rem" }}>
          <ArrowLeft size={16} /> Back to Startups
        </Link>

        {/* Hero card */}
        <div className="glass-card" style={{ padding: "48px", marginBottom: "32px" }}>
          <div style={{ display: "flex", alignItems: "flex-start", gap: "24px", flexWrap: "wrap" }}>
            {startup.logo ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={startup.logo} alt={startup.startup_name} style={{ width: 80, height: 80, borderRadius: "16px", objectFit: "cover" }} />
            ) : (
              <div style={{ width: 80, height: 80, borderRadius: "16px", background: "var(--gradient-primary)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "2rem", fontWeight: 900, color: "var(--text-primary)", flexShrink: 0 }}>
                {startup.startup_name[0]}
              </div>
            )}
            <div style={{ flex: 1 }}>
              <div style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "8px", flexWrap: "wrap" }}>
                <h1 style={{ fontSize: "clamp(1.5rem, 4vw, 2rem)", fontWeight: 900, color: "var(--text-primary)" }}>{startup.startup_name}</h1>
                <span className={`badge ${startup.status === "approved" ? "badge-success" : startup.status === "pending" ? "badge-warning" : "badge-danger"}`}>
                  {startup.status}
                </span>
              </div>
              <div style={{ display: "flex", gap: "16px", flexWrap: "wrap", marginBottom: "16px" }}>
                <span style={{ display: "flex", alignItems: "center", gap: "6px", color: "var(--text-muted)", fontSize: "0.875rem" }}>
                  <Building2 size={14} /> {startup.industry}
                </span>
                <span style={{ display: "flex", alignItems: "center", gap: "6px", color: "var(--text-muted)", fontSize: "0.875rem" }}>
                  <TrendingUp size={14} /> {startup.funding_stage}
                </span>
                <span style={{ display: "flex", alignItems: "center", gap: "6px", color: "var(--text-muted)", fontSize: "0.875rem" }}>
                  <Mail size={14} /> {startup.founder_email}
                </span>
                <span style={{ display: "flex", alignItems: "center", gap: "6px", color: "var(--text-muted)", fontSize: "0.875rem" }}>
                  <Calendar size={14} /> {new Date(startup.createdAt).toLocaleDateString()}
                </span>
              </div>
              <p style={{ color: "var(--text-secondary)", lineHeight: 1.7, fontSize: "0.95rem" }}>{startup.description}</p>
            </div>
          </div>
        </div>

        {/* Open Roles */}
        <div>
          <h2 style={{ fontSize: "1.4rem", fontWeight: 800, color: "var(--text-primary)", marginBottom: "24px" }}>
            Open Roles <span className="badge badge-primary" style={{ fontSize: "0.8rem", marginLeft: "8px" }}>{opportunities.length}</span>
          </h2>
          {opportunities.length > 0 ? (
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))", gap: "16px" }}>
              {opportunities.map((o) => (
                <div key={o._id} className="glass-card" style={{ padding: "24px" }}>
                  <h3 style={{ fontWeight: 700, color: "var(--text-primary)", marginBottom: "8px" }}>{o.role_title}</h3>
                  <div style={{ display: "flex", gap: "8px", flexWrap: "wrap", marginBottom: "12px" }}>
                    {o.required_skills.map((s) => (
                      <span key={s} className="badge badge-primary" style={{ fontSize: "0.7rem" }}>{s}</span>
                    ))}
                  </div>
                  <div style={{ display: "flex", gap: "12px", fontSize: "0.8rem", color: "var(--text-muted)", marginBottom: "16px" }}>
                    <span style={{ display: "flex", alignItems: "center", gap: "4px" }}><Globe size={12} /> {o.work_type}</span>
                    <span style={{ display: "flex", alignItems: "center", gap: "4px" }}><Clock size={12} /> {o.commitment_level}</span>
                  </div>
                  <Link href="/opportunities" className="btn-primary" style={{ fontSize: "0.8rem", padding: "8px 16px" }}>Apply Now</Link>
                </div>
              ))}
            </div>
          ) : (
            <div className="glass-card" style={{ padding: "48px", textAlign: "center", color: "var(--text-muted)" }}>
              <Users size={40} style={{ opacity: 0.3, marginBottom: 12 }} />
              <p>No open roles at this time.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
