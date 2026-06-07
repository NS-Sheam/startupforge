"use client";

import { useEffect, useState } from "react";
import api from "@/lib/api";
import { Opportunity } from "@/types";
import toast from "react-hot-toast";
import { Edit3, Trash2, Globe, Clock, Calendar, Save, X } from "lucide-react";

export default function ManageOpportunitiesPage() {
  const [opportunities, setOpportunities] = useState<Opportunity[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editData, setEditData] = useState<Partial<Opportunity>>({});

  const fetch = async () => {
    try {
      const res = await api.get("/api/opportunities/founder/mine");
      setOpportunities(res.data);
    } catch { setOpportunities([]); } finally { setLoading(false); }
  };

  useEffect(() => { fetch(); }, []);

  const startEdit = (o: Opportunity) => {
    setEditingId(o._id);
    setEditData({ role_title: o.role_title, work_type: o.work_type, commitment_level: o.commitment_level, deadline: o.deadline?.split("T")[0] as unknown as string });
  };

  const saveEdit = async (id: string) => {
    try {
      await api.patch(`/api/opportunities/${id}`, editData);
      toast.success("Opportunity updated!");
      setEditingId(null);
      fetch();
    } catch { toast.error("Failed to update"); }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this opportunity?")) return;
    try {
      await api.delete(`/api/opportunities/${id}`);
      toast.success("Deleted");
      fetch();
    } catch { toast.error("Failed to delete"); }
  };

  if (loading) return <div style={{ display: "flex", justifyContent: "center", padding: "60px" }}><div className="spinner" /></div>;

  return (
    <div>
      <div style={{ marginBottom: "32px" }}>
        <h1 style={{ fontSize: "1.6rem", fontWeight: 800, color: "var(--text-primary)" }}>Manage Opportunities</h1>
        <p style={{ color: "var(--text-muted)", fontSize: "0.875rem" }}>{opportunities.length} opportunity(s) posted.</p>
      </div>

      {opportunities.length === 0 ? (
        <div className="glass-card" style={{ padding: "60px", textAlign: "center", color: "var(--text-muted)" }}>
          <p>No opportunities yet. <a href="/dashboard/founder/add-opportunity" style={{ color: "var(--primary-light)" }}>Post one now.</a></p>
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
          {opportunities.map((o) => (
            <div key={o._id} className="glass-card" style={{ padding: "24px" }}>
              {editingId === o._id ? (
                <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                  <input className="input-field" value={editData.role_title || ""} onChange={(e) => setEditData({ ...editData, role_title: e.target.value })} placeholder="Role title" />
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "12px" }}>
                    <select className="input-field" value={editData.work_type || ""} onChange={(e) => setEditData({ ...editData, work_type: e.target.value as Opportunity["work_type"] })}>
                      <option value="remote">Remote</option>
                      <option value="onsite">Onsite</option>
                      <option value="hybrid">Hybrid</option>
                    </select>
                    <select className="input-field" value={editData.commitment_level || ""} onChange={(e) => setEditData({ ...editData, commitment_level: e.target.value as Opportunity["commitment_level"] })}>
                      <option value="full-time">Full-time</option>
                      <option value="part-time">Part-time</option>
                      <option value="contract">Contract</option>
                    </select>
                    <input className="input-field" type="date" value={String(editData.deadline || "").split("T")[0]} onChange={(e) => setEditData({ ...editData, deadline: e.target.value })} />
                  </div>
                  <div style={{ display: "flex", gap: "10px" }}>
                    <button className="btn-primary" onClick={() => saveEdit(o._id)} style={{ padding: "8px 20px" }}><Save size={15} /> Save</button>
                    <button className="btn-secondary" onClick={() => setEditingId(null)} style={{ padding: "8px 20px" }}><X size={15} /> Cancel</button>
                  </div>
                </div>
              ) : (
                <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: "12px", flexWrap: "wrap" }}>
                  <div style={{ flex: 1 }}>
                    <h3 style={{ fontWeight: 700, color: "var(--text-primary)", marginBottom: "8px", fontSize: "1rem" }}>{o.role_title}</h3>
                    <div style={{ display: "flex", gap: "8px", flexWrap: "wrap", marginBottom: "10px" }}>
                      {o.required_skills.map((s) => <span key={s} className="badge badge-primary" style={{ fontSize: "0.7rem" }}>{s}</span>)}
                    </div>
                    <div style={{ display: "flex", gap: "16px", fontSize: "0.8rem", color: "var(--text-muted)", flexWrap: "wrap" }}>
                      <span style={{ display: "flex", alignItems: "center", gap: "4px" }}><Globe size={12} />{o.work_type}</span>
                      <span style={{ display: "flex", alignItems: "center", gap: "4px" }}><Clock size={12} />{o.commitment_level}</span>
                      <span style={{ display: "flex", alignItems: "center", gap: "4px" }}><Calendar size={12} />Deadline: {new Date(o.deadline).toLocaleDateString()}</span>
                    </div>
                  </div>
                  <div style={{ display: "flex", gap: "8px" }}>
                    <button className="btn-secondary" onClick={() => startEdit(o)} style={{ padding: "8px 14px", fontSize: "0.8rem" }}><Edit3 size={14} /></button>
                    <button className="btn-danger" onClick={() => handleDelete(o._id)} style={{ padding: "8px 14px" }}><Trash2 size={14} /></button>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
