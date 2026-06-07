"use client";

import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import api from "@/lib/api";
import { useUser } from "@/context/UserContext";
import { Startup } from "@/types";
import toast from "react-hot-toast";
import { PlusCircle, AlertTriangle } from "lucide-react";
import Link from "next/link";

type OppForm = {
  role_title: string;
  required_skills: string;
  work_type: "remote" | "onsite" | "hybrid";
  commitment_level: "full-time" | "part-time" | "contract";
  deadline: string;
};

export default function AddOpportunityPage() {
  const { dbUser } = useUser();
  const [startup, setStartup] = useState<Startup | null>(null);
  const [oppCount, setOppCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const [checkingPremium, setCheckingPremium] = useState(true);
  const { register, handleSubmit, reset, formState: { errors } } = useForm<OppForm>();

  useEffect(() => {
    Promise.all([
      api.get("/api/startups/founder/mine"),
      api.get("/api/opportunities/founder/mine"),
    ]).then(([sr, or]) => {
      setStartup(sr.data);
      setOppCount((or.data as unknown[]).length);
    }).catch(() => {}).finally(() => setCheckingPremium(false));
  }, []);

  const needsPremium = oppCount >= 3 && !dbUser?.isPremium;

  const onSubmit = async (data: OppForm) => {
    if (!startup) return toast.error("Create a startup first");
    if (needsPremium) return;
    setLoading(true);
    try {
      await api.post("/api/opportunities", {
        startup_id: startup._id,
        startup_name: startup.startup_name,
        industry: startup.industry,
        role_title: data.role_title,
        required_skills: data.required_skills.split(",").map((s) => s.trim()).filter(Boolean),
        work_type: data.work_type,
        commitment_level: data.commitment_level,
        deadline: data.deadline,
      });
      toast.success("Opportunity posted!");
      reset();
      setOppCount((c) => c + 1);
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message;
      if (msg === "PREMIUM_REQUIRED") {
        toast.error("Upgrade to premium to post more opportunities");
      } else {
        toast.error(msg || "Failed to post");
      }
    } finally { setLoading(false); }
  };

  if (checkingPremium) return <div style={{ display: "flex", justifyContent: "center", padding: "60px" }}><div className="spinner" /></div>;

  return (
    <div style={{ maxWidth: "680px" }}>
      <div style={{ marginBottom: "32px" }}>
        <h1 style={{ fontSize: "1.6rem", fontWeight: 800, color: "var(--text-primary)" }}>Add Opportunity</h1>
        <p style={{ color: "var(--text-muted)", fontSize: "0.875rem" }}>
          Post a role for your startup. {!dbUser?.isPremium && <span style={{ color: "var(--warning)" }}>({oppCount}/3 free slots used)</span>}
        </p>
      </div>

      {!startup && (
        <div style={{ background: "rgba(239,68,68,0.08)", border: "1px solid rgba(239,68,68,0.3)", borderRadius: "12px", padding: "20px", marginBottom: "24px", display: "flex", gap: "12px" }}>
          <AlertTriangle size={20} color="#ef4444" style={{ flexShrink: 0 }} />
          <div>
            <p style={{ color: "#ef4444", fontWeight: 600 }}>No startup found</p>
            <p style={{ color: "var(--text-secondary)", fontSize: "0.875rem" }}>
              You need to <Link href="/dashboard/founder/my-startup" style={{ color: "var(--primary-light)" }}>create a startup</Link> before posting opportunities.
            </p>
          </div>
        </div>
      )}

      {needsPremium && (
        <div style={{ background: "rgba(245,158,11,0.1)", border: "1px solid rgba(245,158,11,0.3)", borderRadius: "12px", padding: "20px", marginBottom: "24px" }}>
          <p style={{ color: "#f59e0b", fontWeight: 700, marginBottom: "8px" }}>⚡ Premium Required</p>
          <p style={{ color: "var(--text-secondary)", fontSize: "0.875rem", marginBottom: "12px" }}>
            You&apos;ve used all 3 free opportunity slots. Upgrade to post unlimited opportunities.
          </p>
          <Link href="/payment" className="btn-primary" style={{ background: "linear-gradient(135deg,#f59e0b,#d97706)" }}>
            Upgrade — $29.99
          </Link>
        </div>
      )}

      <div className="glass-card" style={{ padding: "32px", opacity: needsPremium || !startup ? 0.5 : 1, pointerEvents: needsPremium || !startup ? "none" : "auto" }}>
        <form onSubmit={handleSubmit(onSubmit)} style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
          <div>
            <label className="form-label">Role Title *</label>
            <input className="input-field" placeholder="e.g. Senior React Developer" {...register("role_title", { required: "Required" })} />
            {errors.role_title && <p style={{ color: "#ef4444", fontSize: "0.8rem", marginTop: "4px" }}>{errors.role_title.message}</p>}
          </div>

          <div>
            <label className="form-label">Required Skills * <span style={{ color: "var(--text-muted)", fontWeight: 400 }}>(comma-separated)</span></label>
            <input className="input-field" placeholder="e.g. React, TypeScript, Node.js" {...register("required_skills", { required: "Required" })} />
            {errors.required_skills && <p style={{ color: "#ef4444", fontSize: "0.8rem", marginTop: "4px" }}>{errors.required_skills.message}</p>}
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px" }}>
            <div>
              <label className="form-label">Work Type *</label>
              <select className="input-field" {...register("work_type", { required: "Required" })}>
                <option value="">Select type</option>
                <option value="remote">Remote</option>
                <option value="onsite">On-site</option>
                <option value="hybrid">Hybrid</option>
              </select>
              {errors.work_type && <p style={{ color: "#ef4444", fontSize: "0.8rem", marginTop: "4px" }}>{errors.work_type.message}</p>}
            </div>
            <div>
              <label className="form-label">Commitment Level *</label>
              <select className="input-field" {...register("commitment_level", { required: "Required" })}>
                <option value="">Select level</option>
                <option value="full-time">Full-time</option>
                <option value="part-time">Part-time</option>
                <option value="contract">Contract</option>
              </select>
              {errors.commitment_level && <p style={{ color: "#ef4444", fontSize: "0.8rem", marginTop: "4px" }}>{errors.commitment_level.message}</p>}
            </div>
          </div>

          <div>
            <label className="form-label">Application Deadline *</label>
            <input className="input-field" type="date" {...register("deadline", { required: "Required" })} min={new Date().toISOString().split("T")[0]} />
            {errors.deadline && <p style={{ color: "#ef4444", fontSize: "0.8rem", marginTop: "4px" }}>{errors.deadline.message}</p>}
          </div>

          <button type="submit" className="btn-primary" disabled={loading} style={{ justifyContent: "center", padding: "13px", fontSize: "0.95rem" }}>
            {loading ? "Posting..." : <><PlusCircle size={18} /> Post Opportunity</>}
          </button>
        </form>
      </div>
    </div>
  );
}
