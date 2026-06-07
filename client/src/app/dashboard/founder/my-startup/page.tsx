"use client";

import { useEffect, useState } from "react";
import api from "@/lib/api";
import { useUser } from "@/context/UserContext";
import { Startup } from "@/types";
import { useForm } from "react-hook-form";
import toast from "react-hot-toast";
import { Rocket, Save, Trash2, Edit3, Plus } from "lucide-react";

type StartupForm = {
  startup_name: string;
  logo: string;
  industry: string;
  description: string;
  funding_stage: string;
};

const INDUSTRIES = ["Technology", "FinTech", "HealthTech", "EdTech", "E-commerce", "SaaS", "AI/ML", "Green Tech", "Other"];
const STAGES = ["Idea", "Pre-Seed", "Seed", "Series A", "Series B", "Growth"];

export default function MyStartupPage() {
  const { dbUser } = useUser();
  const [startup, setStartup] = useState<Startup | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editing, setEditing] = useState(false);
  const { register, handleSubmit, reset, formState: { errors } } = useForm<StartupForm>();

  const fetchStartup = async () => {
    try {
      const res = await api.get("/api/startups/founder/mine");
      setStartup(res.data);
      if (res.data) reset(res.data);
    } catch { setStartup(null); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchStartup(); }, []);

  const onSubmit = async (data: StartupForm) => {
    setSaving(true);
    try {
      if (startup) {
        await api.patch(`/api/startups/${startup._id}`, data);
        toast.success("Startup updated!");
        setEditing(false);
      } else {
        await api.post("/api/startups", { ...data, founder_email: dbUser?.email });
        toast.success("Startup created! Pending admin approval.");
      }
      fetchStartup();
    } catch (err: unknown) {
      toast.error((err as { response?: { data?: { message?: string } } })?.response?.data?.message || "Failed to save");
    } finally { setSaving(false); }
  };

  const handleDelete = async () => {
    if (!startup || !confirm("Delete your startup? This cannot be undone.")) return;
    try {
      await api.delete(`/api/startups/${startup._id}`);
      setStartup(null);
      toast.success("Startup deleted");
      reset({});
    } catch { toast.error("Failed to delete"); }
  };

  if (loading) return <div style={{ display: "flex", justifyContent: "center", padding: "60px" }}><div className="spinner" /></div>;

  const isCreating = !startup;
  const showForm = isCreating || editing;

  return (
    <div style={{ maxWidth: "700px" }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "32px", flexWrap: "wrap", gap: "12px" }}>
        <div>
          <h1 style={{ fontSize: "1.6rem", fontWeight: 800, color: "var(--text-primary)" }}>My Startup</h1>
          <p style={{ color: "var(--text-muted)", fontSize: "0.875rem" }}>Create and manage your startup profile.</p>
        </div>
        {startup && !editing && (
          <div style={{ display: "flex", gap: "10px" }}>
            <button className="btn-secondary" onClick={() => setEditing(true)}><Edit3 size={16} /> Edit</button>
            <button className="btn-danger" onClick={handleDelete}><Trash2 size={16} /> Delete</button>
          </div>
        )}
      </div>

      {/* View mode */}
      {startup && !editing && (
        <div className="glass-card" style={{ padding: "32px" }}>
          <div style={{ display: "flex", alignItems: "flex-start", gap: "20px", marginBottom: "24px" }}>
            {startup.logo ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={startup.logo} alt={startup.startup_name} style={{ width: 72, height: 72, borderRadius: "16px", objectFit: "cover" }} />
            ) : (
              <div style={{ width: 72, height: 72, borderRadius: "16px", background: "var(--gradient-primary)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "1.8rem", fontWeight: 900, color: "var(--text-primary)", flexShrink: 0 }}>
                {startup.startup_name[0]}
              </div>
            )}
            <div>
              <h2 style={{ fontWeight: 800, fontSize: "1.4rem", color: "var(--text-primary)", marginBottom: "4px" }}>{startup.startup_name}</h2>
              <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
                <span className="badge badge-primary">{startup.industry}</span>
                <span className="badge badge-gray">{startup.funding_stage}</span>
                <span className={`badge ${startup.status === "approved" ? "badge-success" : startup.status === "pending" ? "badge-warning" : "badge-danger"}`}>
                  {startup.status}
                </span>
              </div>
            </div>
          </div>
          <p style={{ color: "var(--text-secondary)", lineHeight: 1.7, fontSize: "0.9rem" }}>{startup.description}</p>
          {startup.status === "pending" && (
            <div style={{ marginTop: "16px", background: "rgba(245,158,11,0.1)", border: "1px solid rgba(245,158,11,0.3)", borderRadius: "10px", padding: "12px 16px" }}>
              <p style={{ color: "#f59e0b", fontSize: "0.875rem" }}>⏳ Your startup is pending admin approval before it appears publicly.</p>
            </div>
          )}
        </div>
      )}

      {/* Create/Edit Form */}
      {showForm && (
        <div className="glass-card" style={{ padding: "32px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "24px" }}>
            {isCreating ? <Plus size={20} color="var(--primary-light)" /> : <Edit3 size={20} color="var(--primary-light)" />}
            <h2 style={{ fontWeight: 700, color: "var(--text-primary)" }}>{isCreating ? "Create Startup" : "Edit Startup"}</h2>
          </div>
          <form onSubmit={handleSubmit(onSubmit)} style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
            <div>
              <label className="form-label">Startup Name *</label>
              <input className="input-field" placeholder="e.g. TechNova" {...register("startup_name", { required: "Required" })} />
              {errors.startup_name && <p style={{ color: "#ef4444", fontSize: "0.8rem", marginTop: "4px" }}>{errors.startup_name.message}</p>}
            </div>
            <div>
              <label className="form-label">Logo URL</label>
              <input className="input-field" placeholder="https://..." {...register("logo")} />
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px" }}>
              <div>
                <label className="form-label">Industry *</label>
                <select className="input-field" {...register("industry", { required: "Required" })}>
                  <option value="">Select industry</option>
                  {INDUSTRIES.map((i) => <option key={i} value={i}>{i}</option>)}
                </select>
                {errors.industry && <p style={{ color: "#ef4444", fontSize: "0.8rem", marginTop: "4px" }}>{errors.industry.message}</p>}
              </div>
              <div>
                <label className="form-label">Funding Stage *</label>
                <select className="input-field" {...register("funding_stage", { required: "Required" })}>
                  <option value="">Select stage</option>
                  {STAGES.map((s) => <option key={s} value={s}>{s}</option>)}
                </select>
                {errors.funding_stage && <p style={{ color: "#ef4444", fontSize: "0.8rem", marginTop: "4px" }}>{errors.funding_stage.message}</p>}
              </div>
            </div>
            <div>
              <label className="form-label">Description *</label>
              <textarea className="input-field" rows={5} placeholder="Describe your startup, mission, and what you're building..." {...register("description", { required: "Required" })} style={{ resize: "vertical" }} />
              {errors.description && <p style={{ color: "#ef4444", fontSize: "0.8rem", marginTop: "4px" }}>{errors.description.message}</p>}
            </div>
            <div style={{ display: "flex", gap: "12px" }}>
              {editing && <button type="button" className="btn-secondary" onClick={() => setEditing(false)}>Cancel</button>}
              <button type="submit" className="btn-primary" disabled={saving} style={{ flex: 1, justifyContent: "center" }}>
                {saving ? "Saving..." : <><Save size={16} /> {isCreating ? "Create Startup" : "Save Changes"}</>}
              </button>
            </div>
          </form>
        </div>
      )}

      {!startup && !isCreating && (
        <div className="glass-card" style={{ padding: "60px", textAlign: "center" }}>
          <Rocket size={48} style={{ color: "var(--text-muted)", opacity: 0.4, marginBottom: "16px" }} />
          <p style={{ color: "var(--text-muted)" }}>No startup yet. Create one above!</p>
        </div>
      )}
    </div>
  );
}
