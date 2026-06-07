"use client";

import { useEffect, useState } from "react";
import api from "@/lib/api";
import { User } from "@/types";
import toast from "react-hot-toast";
import { ShieldAlert, ShieldCheck, Search } from "lucide-react";
import Image from "next/image";

export default function AdminUsersPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  const fetch = async () => {
    try {
      const res = await api.get("/api/users");
      setUsers(res.data);
    } catch { setUsers([]); } finally { setLoading(false); }
  };

  useEffect(() => { fetch(); }, []);

  const toggleBlock = async (user: User) => {
    try {
      await api.patch(`/api/users/${user._id}/block`, { isBlocked: !user.isBlocked });
      toast.success(`User ${user.isBlocked ? "unblocked" : "blocked"}`);
      fetch();
    } catch { toast.error("Failed to update"); }
  };

  const filtered = users.filter((u) =>
    u.name.toLowerCase().includes(search.toLowerCase()) ||
    u.email.toLowerCase().includes(search.toLowerCase())
  );

  if (loading) return <div style={{ display: "flex", justifyContent: "center", padding: "60px" }}><div className="spinner" /></div>;

  return (
    <div>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "32px", flexWrap: "wrap", gap: "12px" }}>
        <div>
          <h1 style={{ fontSize: "1.6rem", fontWeight: 800, color: "var(--text-primary)" }}>Manage Users</h1>
          <p style={{ color: "var(--text-muted)", fontSize: "0.875rem" }}>{users.length} registered users.</p>
        </div>
        <div style={{ position: "relative" }}>
          <Search size={14} style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", color: "var(--text-muted)" }} />
          <input className="input-field" placeholder="Search users..." value={search} onChange={(e) => setSearch(e.target.value)} style={{ paddingLeft: "36px", width: "240px" }} />
        </div>
      </div>

      <div className="glass-card" style={{ overflow: "hidden" }}>
        <div style={{ overflowX: "auto" }}>
          <table className="data-table">
            <thead>
              <tr>
                <th>User</th>
                <th>Email</th>
                <th>Role</th>
                <th>Premium</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((user) => (
                <tr key={user._id}>
                  <td>
                    <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                      {user.image ? (
                        <Image src={user.image} alt={user.name} width={32} height={32} style={{ borderRadius: "50%", objectFit: "cover" }} />
                      ) : (
                        <div style={{ width: 32, height: 32, borderRadius: "50%", background: "var(--gradient-primary)", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700, color: "var(--text-primary)", fontSize: "0.8rem" }}>
                          {user.name[0]?.toUpperCase()}
                        </div>
                      )}
                      <span style={{ color: "var(--text-primary)", fontWeight: 500 }}>{user.name}</span>
                    </div>
                  </td>
                  <td>{user.email}</td>
                  <td><span className="badge badge-primary">{user.role}</span></td>
                  <td>{user.isPremium ? <span className="badge badge-success">⭐ Premium</span> : <span className="badge badge-gray">Free</span>}</td>
                  <td>{user.isBlocked ? <span className="badge badge-danger">Blocked</span> : <span className="badge badge-success">Active</span>}</td>
                  <td>
                    <button onClick={() => toggleBlock(user)}
                      style={{ display: "flex", alignItems: "center", gap: "6px", padding: "6px 14px", borderRadius: "8px", border: "1px solid", borderColor: user.isBlocked ? "rgba(16,185,129,0.3)" : "rgba(239,68,68,0.3)", background: user.isBlocked ? "rgba(16,185,129,0.1)" : "rgba(239,68,68,0.1)", color: user.isBlocked ? "#10b981" : "#ef4444", cursor: "pointer", fontSize: "0.8rem", fontWeight: 600 }}>
                      {user.isBlocked ? <><ShieldCheck size={13} /> Unblock</> : <><ShieldAlert size={13} /> Block</>}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
