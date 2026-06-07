"use client";

export const dynamic = "force-dynamic";

import { useEffect, useState } from "react";
import api from "@/lib/api";
import { Startup } from "@/types";
import Link from "next/link";
import { Search, Rocket, Filter } from "lucide-react";
import { motion } from "framer-motion";

const INDUSTRIES = ["Technology", "FinTech", "HealthTech", "EdTech", "E-commerce", "SaaS", "AI/ML", "Green Tech", "Other"];
const STAGES = ["Idea", "Pre-Seed", "Seed", "Series A", "Series B", "Growth"];

export default function StartupsPage() {
  const [startups, setStartups] = useState<Startup[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [industry, setIndustry] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const fetchStartups = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ status: "approved", limit: "9", page: String(page) });
      if (search) params.append("search", search);
      if (industry) params.append("industry", industry);
      const res = await api.get(`/api/startups?${params}`);
      setStartups(res.data.startups || []);
      setTotalPages(res.data.totalPages || 1);
    } catch { setStartups([]); } finally { setLoading(false); }
  };

  useEffect(() => { fetchStartups(); }, [page, industry]);

  return (
    <div style={{ padding: "60px 0 100px" }}>
      <div className="container-xl">
        {/* Header */}
        <div style={{ textAlign: "center", marginBottom: "56px" }}>
          <h1 className="section-title">Browse <span className="gradient-text">Startups</span></h1>
          <p style={{ color: "var(--text-secondary)", marginTop: "12px" }}>Discover innovative startups looking for talented collaborators.</p>
        </div>

        {/* Filters */}
        <div style={{ display: "flex", gap: "12px", marginBottom: "36px", flexWrap: "wrap" }}>
          <div style={{ flex: 1, minWidth: "240px", position: "relative" }}>
            <Search size={16} style={{ position: "absolute", left: 14, top: "50%", transform: "translateY(-50%)", color: "var(--text-muted)" }} />
            <input className="input-field" placeholder="Search startups..." value={search}
              onChange={(e) => setSearch(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && fetchStartups()}
              style={{ paddingLeft: "40px" }}
            />
          </div>
          <select className="input-field" value={industry} onChange={(e) => { setIndustry(e.target.value); setPage(1); }} style={{ minWidth: "180px", flex: "none" }}>
            <option value="">All Industries</option>
            {INDUSTRIES.map((i) => <option key={i} value={i}>{i}</option>)}
          </select>
          <button className="btn-primary" onClick={() => { setPage(1); fetchStartups(); }} style={{ whiteSpace: "nowrap" }}>
            <Filter size={16} /> Filter
          </button>
        </div>

        {/* Grid */}
        {loading ? (
          <div style={{ display: "flex", justifyContent: "center", padding: "80px 0" }}>
            <div className="spinner" />
          </div>
        ) : startups.length > 0 ? (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))", gap: "20px" }}>
            {startups.map((s) => (
              <motion.div key={s._id} whileHover={{ y: -4 }}>
                <Link href={`/startups/${s._id}`} style={{ textDecoration: "none" }}>
                  <div className="glass-card" style={{ padding: "24px", height: "100%" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: "14px", marginBottom: "16px" }}>
                      {s.logo ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={s.logo} alt={s.startup_name} style={{ width: 52, height: 52, borderRadius: "12px", objectFit: "cover" }} />
                      ) : (
                        <div style={{ width: 52, height: 52, borderRadius: "12px", background: "var(--gradient-primary)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "1.4rem", fontWeight: 800, color: "var(--text-primary)" }}>
                          {s.startup_name[0]}
                        </div>
                      )}
                      <div>
                        <h2 style={{ fontWeight: 700, fontSize: "1rem", color: "var(--text-primary)", marginBottom: "2px" }}>{s.startup_name}</h2>
                        <p style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>{s.founder_email}</p>
                      </div>
                    </div>
                    <p style={{ color: "var(--text-secondary)", fontSize: "0.85rem", lineHeight: 1.6, marginBottom: "16px", display: "-webkit-box", WebkitLineClamp: 3, WebkitBoxOrient: "vertical", overflow: "hidden" }}>
                      {s.description}
                    </p>
                    <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
                      <span className="badge badge-primary">{s.industry}</span>
                      <span className="badge badge-gray">{s.funding_stage}</span>
                    </div>
                  </div>
                </Link>
              </motion.div>
            ))}
          </motion.div>
        ) : (
          <div style={{ textAlign: "center", padding: "80px 0", color: "var(--text-muted)" }}>
            <Rocket size={56} style={{ opacity: 0.3, marginBottom: 16 }} />
            <p style={{ fontSize: "1.1rem" }}>No startups found.</p>
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div style={{ display: "flex", justifyContent: "center", gap: "8px", marginTop: "48px" }}>
            <button className="btn-secondary" disabled={page <= 1} onClick={() => setPage((p) => p - 1)} style={{ padding: "8px 20px" }}>Prev</button>
            {Array.from({ length: totalPages }, (_, i) => (
              <button key={i} onClick={() => setPage(i + 1)}
                style={{ padding: "8px 16px", borderRadius: "8px", border: "1px solid", borderColor: page === i + 1 ? "var(--primary)" : "rgba(255,255,255,0.1)", background: page === i + 1 ? "var(--gradient-primary)" : "transparent", color: "var(--text-primary)", cursor: "pointer", fontWeight: page === i + 1 ? 700 : 400 }}>
                {i + 1}
              </button>
            ))}
            <button className="btn-secondary" disabled={page >= totalPages} onClick={() => setPage((p) => p + 1)} style={{ padding: "8px 20px" }}>Next</button>
          </div>
        )}
      </div>
    </div>
  );
}
