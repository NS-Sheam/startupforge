"use client";

import { useUser } from "@/context/UserContext";
import { useSession } from "@/lib/auth-client";
import { useState } from "react";
import api from "@/lib/api";
import toast from "react-hot-toast";
import { Save, User, Mail, Image as ImageIcon, Tag, FileText } from "lucide-react";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";

export default function ProfilePage() {
  const { data: session } = useSession();
  const { dbUser, refetchUser } = useUser();
  const [name, setName] = useState(dbUser?.name || "");
  const [image, setImage] = useState(dbUser?.image || "");
  const [bio, setBio] = useState(dbUser?.bio || "");
  const [skills, setSkills] = useState(dbUser?.skills?.join(", ") || "");
  const [saving, setSaving] = useState(false);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.patch("/api/users/profile", {
        name,
        image,
        bio,
        skills: skills.split(",").map((s) => s.trim()).filter(Boolean),
      });
      refetchUser();
      toast.success("Profile updated!");
    } catch { toast.error("Failed to update profile"); }
    finally { setSaving(false); }
  };

  if (!dbUser) return (
    <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center" }}>
      <div className="spinner" />
    </div>
  );

  return (
    <div style={{ display: "flex", flexDirection: "column", minHeight: "100vh" }}>
      <Navbar />
      <main style={{ flex: 1, padding: "60px 24px" }}>
        <div style={{ maxWidth: "700px", margin: "0 auto" }}>
          <div style={{ marginBottom: "32px" }}>
            <h1 style={{ fontSize: "1.8rem", fontWeight: 800, color: "var(--text-primary)" }}>My Profile</h1>
            <p style={{ color: "var(--text-muted)", fontSize: "0.875rem" }}>Update your personal information and skills.</p>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 2fr", gap: "24px", marginBottom: "32px", alignItems: "start" }} className="profile-grid">
            {/* Avatar */}
            <div className="glass-card" style={{ padding: "28px", textAlign: "center" }}>
              {image || session?.user?.image ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={image || session?.user?.image || ""} alt="avatar" style={{ width: 100, height: 100, borderRadius: "50%", objectFit: "cover", margin: "0 auto 16px" }} />
              ) : (
                <div style={{ width: 100, height: 100, borderRadius: "50%", background: "var(--gradient-primary)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "2.5rem", fontWeight: 900, color: "var(--text-primary)", margin: "0 auto 16px" }}>
                  {(name || dbUser.name)?.[0]?.toUpperCase()}
                </div>
              )}
              <p style={{ fontWeight: 700, color: "var(--text-primary)", marginBottom: "4px" }}>{dbUser.name}</p>
              <span className="badge badge-primary">{dbUser.role}</span>
              {dbUser.isPremium && <span className="badge badge-success" style={{ marginLeft: "6px" }}>⭐ Premium</span>}
            </div>

            {/* Form */}
            <div className="glass-card" style={{ padding: "28px" }}>
              <form onSubmit={handleSave} style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
                <div>
                  <label className="form-label"><User size={14} style={{ display: "inline", marginRight: 4 }} />Full Name</label>
                  <input className="input-field" value={name} onChange={(e) => setName(e.target.value)} />
                </div>
                <div>
                  <label className="form-label"><Mail size={14} style={{ display: "inline", marginRight: 4 }} />Email</label>
                  <input className="input-field" value={dbUser.email} disabled style={{ opacity: 0.5 }} />
                </div>
                <div>
                  <label className="form-label"><ImageIcon size={14} style={{ display: "inline", marginRight: 4 }} />Profile Image URL</label>
                  <input className="input-field" placeholder="https://..." value={image} onChange={(e) => setImage(e.target.value)} />
                </div>
                <div>
                  <label className="form-label"><Tag size={14} style={{ display: "inline", marginRight: 4 }} />Skills <span style={{ color: "var(--text-muted)", fontWeight: 400 }}>(comma-separated)</span></label>
                  <input className="input-field" placeholder="React, TypeScript, Design..." value={skills} onChange={(e) => setSkills(e.target.value)} />
                </div>
                <div>
                  <label className="form-label"><FileText size={14} style={{ display: "inline", marginRight: 4 }} />Bio</label>
                  <textarea className="input-field" rows={4} placeholder="Tell us about yourself..." value={bio} onChange={(e) => setBio(e.target.value)} style={{ resize: "vertical" }} />
                </div>
                <button type="submit" className="btn-primary" disabled={saving} style={{ justifyContent: "center", padding: "12px" }}>
                  {saving ? "Saving..." : <><Save size={16} /> Save Profile</>}
                </button>
              </form>
            </div>
          </div>
        </div>
      </main>
      <Footer />

      <style jsx global>{`
        @media (max-width: 640px) { .profile-grid { grid-template-columns: 1fr !important; } }
      `}</style>
    </div>
  );
}
