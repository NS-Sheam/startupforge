"use client";

export const dynamic = "force-dynamic";

import { useEffect, useState, useCallback } from "react";
import api from "@/lib/api";
import { Opportunity } from "@/types";
import { Search, SlidersHorizontal, Globe, Clock, Calendar, ChevronLeft, ChevronRight, X } from "lucide-react";
import { motion } from "framer-motion";
import Link from "next/link";
import { useUser } from "@/context/UserContext";
import { useSession } from "@/lib/auth-client";
import toast from "react-hot-toast";
import ApplyModal from "@/components/opportunity/ApplyModal";

const WORK_TYPES = ["remote", "onsite", "hybrid"];
const INDUSTRIES = ["Technology", "FinTech", "HealthTech", "EdTech", "E-commerce", "SaaS", "AI/ML", "Green Tech"];

export default function OpportunitiesPage() {
  const { data: session } = useSession();
  const { dbUser } = useUser();
  const [opportunities, setOpportunities] = useState<Opportunity[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [workTypes, setWorkTypes] = useState<string[]>([]);
  const [industries, setIndustries] = useState<string[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [applyOpp, setApplyOpp] = useState<Opportunity | null>(null);

  const fetchOpps = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ page: String(page), limit: "9" });
      if (search) params.set("search", search);
      if (workTypes.length) params.set("work_type", workTypes.join(","));
      if (industries.length) params.set("industry", industries.join(","));
      const res = await api.get(`/api/opportunities?${params}`);
      setOpportunities(res.data.opportunities || []);
      setTotalPages(res.data.totalPages || 1);
      setTotal(res.data.total || 0);
    } catch { setOpportunities([]); } finally { setLoading(false); }
  }, [page, search, workTypes, industries]);

  useEffect(() => { fetchOpps(); }, [fetchOpps]);

  const toggleFilter = (arr: string[], val: string, setter: (v: string[]) => void) => {
    setter(arr.includes(val) ? arr.filter((x) => x !== val) : [...arr, val]);
    setPage(1);
  };

  return (
    <div style={{ padding: "60px 0 100px" }}>
      <div className="container-xl">
        {/* Header */}
        <div style={{ marginBottom: "48px" }}>
          <h1 className="section-title">Browse <span className="gradient-text">Opportunities</span></h1>
          <p style={{ color: "var(--text-secondary)", marginTop: "8px" }}>
            {total} opportunities available · Find your perfect startup role
          </p>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "260px 1fr", gap: "32px", alignItems: "start" }} className="opp-grid">
          {/* Sidebar Filters */}
          <div className="glass-card" style={{ padding: "24px", position: "sticky", top: "80px" }}>
            <h3 style={{ fontWeight: 700, color: "var(--text-primary)", marginBottom: "20px", fontSize: "0.95rem" }}>Filters</h3>

            {/* Search */}
            <div style={{ position: "relative", marginBottom: "20px" }}>
              <Search size={14} style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", color: "var(--text-muted)" }} />
              <input className="input-field" placeholder="Search roles, skills..." value={search}
                onChange={(e) => { setSearch(e.target.value); setPage(1); }}
                style={{ paddingLeft: "36px", fontSize: "0.85rem", padding: "10px 12px 10px 36px" }}
              />
            </div>

            {/* Work Type */}
            <div style={{ marginBottom: "24px" }}>
              <p style={{ color: "var(--text-muted)", fontSize: "0.75rem", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: "10px" }}>Work Type</p>
              {WORK_TYPES.map((wt) => (
                <label key={wt} style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "8px", cursor: "pointer", color: workTypes.includes(wt) ? "white" : "var(--text-secondary)", fontSize: "0.875rem" }}>
                  <input type="checkbox" checked={workTypes.includes(wt)} onChange={() => toggleFilter(workTypes, wt, setWorkTypes)}
                    style={{ accentColor: "var(--primary)", width: 16, height: 16 }} />
                  {wt.charAt(0).toUpperCase() + wt.slice(1)}
                </label>
              ))}
            </div>

            {/* Industry */}
            <div>
              <p style={{ color: "var(--text-muted)", fontSize: "0.75rem", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: "10px" }}>Industry</p>
              {INDUSTRIES.map((ind) => (
                <label key={ind} style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "8px", cursor: "pointer", color: industries.includes(ind) ? "white" : "var(--text-secondary)", fontSize: "0.875rem" }}>
                  <input type="checkbox" checked={industries.includes(ind)} onChange={() => toggleFilter(industries, ind, setIndustries)}
                    style={{ accentColor: "var(--primary)", width: 16, height: 16 }} />
                  {ind}
                </label>
              ))}
            </div>

            {/* Clear filters */}
            {(workTypes.length > 0 || industries.length > 0 || search) && (
              <button className="btn-secondary" style={{ width: "100%", marginTop: "20px", justifyContent: "center", fontSize: "0.8rem", padding: "8px" }}
                onClick={() => { setWorkTypes([]); setIndustries([]); setSearch(""); setPage(1); }}>
                <X size={14} /> Clear Filters
              </button>
            )}
          </div>

          {/* Main Grid */}
          <div>
            {loading ? (
              <div style={{ display: "flex", justifyContent: "center", padding: "80px 0" }}><div className="spinner" /></div>
            ) : opportunities.length > 0 ? (
              <>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: "16px", marginBottom: "32px" }}>
                  {opportunities.map((o) => {
                    const daysLeft = Math.ceil((new Date(o.deadline).getTime() - Date.now()) / (1000 * 60 * 60 * 24));
                    return (
                      <motion.div key={o._id} whileHover={{ y: -4 }} className="glass-card" style={{ padding: "24px", display: "flex", flexDirection: "column", gap: "12px" }}>
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                          <h3 style={{ fontWeight: 700, color: "var(--text-primary)", fontSize: "0.95rem", flex: 1 }}>{o.role_title}</h3>
                          <span className={`badge ${daysLeft < 7 ? "badge-danger" : "badge-warning"}`} style={{ fontSize: "0.68rem", flexShrink: 0, marginLeft: "8px" }}>
                            {daysLeft > 0 ? `${daysLeft}d` : "Exp"}
                          </span>
                        </div>
                        <p style={{ color: "var(--primary-light)", fontSize: "0.8rem", fontWeight: 500 }}>{o.startup_name}</p>
                        <div style={{ display: "flex", gap: "6px", flexWrap: "wrap" }}>
                          {o.required_skills.slice(0, 4).map((s) => (
                            <span key={s} className="badge badge-primary" style={{ fontSize: "0.68rem" }}>{s}</span>
                          ))}
                        </div>
                        <div style={{ display: "flex", gap: "12px", fontSize: "0.78rem", color: "var(--text-muted)" }}>
                          <span style={{ display: "flex", alignItems: "center", gap: "4px" }}><Globe size={11} /> {o.work_type}</span>
                          <span style={{ display: "flex", alignItems: "center", gap: "4px" }}><Clock size={11} /> {o.commitment_level}</span>
                          <span style={{ display: "flex", alignItems: "center", gap: "4px" }}><Calendar size={11} /> {new Date(o.deadline).toLocaleDateString()}</span>
                        </div>
                        <div style={{ marginTop: "auto" }}>
                          {session?.user ? (
                            dbUser?.role === "collaborator" ? (
                              <button onClick={() => setApplyOpp(o)} className="btn-primary" style={{ width: "100%", justifyContent: "center", fontSize: "0.8rem", padding: "9px" }}>
                                Apply Now
                              </button>
                            ) : (
                              <p style={{ color: "var(--text-muted)", fontSize: "0.75rem", textAlign: "center" }}>Only collaborators can apply</p>
                            )
                          ) : (
                            <Link href="/login" className="btn-secondary" style={{ display: "flex", justifyContent: "center", fontSize: "0.8rem", padding: "9px" }}>Login to Apply</Link>
                          )}
                        </div>
                      </motion.div>
                    );
                  })}
                </div>

                {/* Pagination */}
                {totalPages > 1 && (
                  <div style={{ display: "flex", justifyContent: "center", alignItems: "center", gap: "8px" }}>
                    <button className="btn-secondary" disabled={page <= 1} onClick={() => setPage((p) => p - 1)} style={{ padding: "8px 12px" }}>
                      <ChevronLeft size={16} />
                    </button>
                    <span style={{ color: "var(--text-secondary)", fontSize: "0.875rem" }}>Page {page} of {totalPages}</span>
                    <button className="btn-secondary" disabled={page >= totalPages} onClick={() => setPage((p) => p + 1)} style={{ padding: "8px 12px" }}>
                      <ChevronRight size={16} />
                    </button>
                  </div>
                )}
              </>
            ) : (
              <div style={{ textAlign: "center", padding: "80px 0", color: "var(--text-muted)" }}>
                <SlidersHorizontal size={48} style={{ opacity: 0.3, marginBottom: 16 }} />
                <p style={{ fontSize: "1rem" }}>No opportunities match your filters.</p>
                <button className="btn-secondary" style={{ marginTop: "16px" }} onClick={() => { setWorkTypes([]); setIndustries([]); setSearch(""); }}>Clear Filters</button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Apply Modal */}
      {applyOpp && <ApplyModal opportunity={applyOpp} onClose={() => setApplyOpp(null)} onSuccess={() => { setApplyOpp(null); toast.success("Application submitted!"); }} />}

      <style>{`
        @media (max-width: 768px) {
          .opp-grid { grid-template-columns: 1fr !important; }
        }
      `}</style>
    </div>
  );
}
