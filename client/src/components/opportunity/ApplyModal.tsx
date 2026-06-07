"use client";

import { useState } from "react";
import { Opportunity } from "@/types";
import api from "@/lib/api";
import { useUser } from "@/context/UserContext";
import { X, Send, Link as LinkIcon } from "lucide-react";
import toast from "react-hot-toast";

interface Props {
  opportunity: Opportunity;
  onClose: () => void;
  onSuccess: () => void;
}

export default function ApplyModal({ opportunity, onClose, onSuccess }: Props) {
  const { dbUser } = useUser();
  const [portfolio_link, setPortfolio] = useState("");
  const [motivation, setMotivation] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!motivation.trim()) return toast.error("Motivation message is required");
    setLoading(true);
    try {
      await api.post("/api/applications", {
        opportunity_id: opportunity._id,
        portfolio_link,
        motivation,
      });
      onSuccess();
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message || "Failed to apply";
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.7)", backdropFilter: "blur(8px)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000, padding: "20px" }}>
      <div className="glass-card" style={{ width: "100%", maxWidth: "520px", padding: "32px", position: "relative" }}>
        <button onClick={onClose} style={{ position: "absolute", top: 20, right: 20, background: "none", border: "none", color: "var(--text-muted)", cursor: "pointer" }}>
          <X size={20} />
        </button>

        <h2 style={{ fontWeight: 800, fontSize: "1.3rem", color: "var(--text-primary)", marginBottom: "4px" }}>Apply for Role</h2>
        <p style={{ color: "var(--primary-light)", fontSize: "0.9rem", marginBottom: "24px" }}>{opportunity.role_title} · {opportunity.startup_name}</p>

        <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
          <div>
            <label className="form-label">Applicant Email</label>
            <input className="input-field" value={dbUser?.email || ""} disabled style={{ opacity: 0.6 }} />
          </div>
          <div>
            <label className="form-label" htmlFor="portfolio">
              <span style={{ display: "flex", alignItems: "center", gap: "6px" }}><LinkIcon size={14} /> Portfolio / GitHub Link</span>
            </label>
            <input id="portfolio" className="input-field" placeholder="https://github.com/..." value={portfolio_link} onChange={(e) => setPortfolio(e.target.value)} />
          </div>
          <div>
            <label className="form-label" htmlFor="motivation">Motivation Message <span style={{ color: "#ef4444" }}>*</span></label>
            <textarea id="motivation" className="input-field" placeholder="Why are you a great fit for this role?" value={motivation} onChange={(e) => setMotivation(e.target.value)}
              rows={5} style={{ resize: "vertical" }} required />
          </div>
          <div style={{ display: "flex", gap: "12px", marginTop: "8px" }}>
            <button type="button" onClick={onClose} className="btn-secondary" style={{ flex: 1, justifyContent: "center" }}>Cancel</button>
            <button type="submit" className="btn-primary" disabled={loading} style={{ flex: 1, justifyContent: "center" }}>
              {loading ? "Submitting..." : <><Send size={16} /> Submit Application</>}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
