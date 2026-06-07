"use client";

import { useUser } from "@/context/UserContext";
import { useEffect, useState } from "react";
import api from "@/lib/api";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";
import { Rocket, Users, CheckCircle, TrendingUp, DollarSign, BriefcaseBusiness } from "lucide-react";
import Link from "next/link";

interface FounderStats { totalOpportunities: number; totalApplications: number; acceptedMembers: number; }
interface AdminStats { totalUsers: number; totalStartups: number; totalOpportunities: number; totalRevenue: number; }

export default function DashboardPage() {
  const { dbUser } = useUser();
  const [founderStats, setFounderStats] = useState<FounderStats | null>(null);
  const [adminStats, setAdminStats] = useState<AdminStats | null>(null);

  useEffect(() => {
    if (dbUser?.role === "founder") {
      api.get("/api/founder/stats").then((r) => setFounderStats(r.data)).catch(() => {});
    }
    if (dbUser?.role === "admin") {
      api.get("/api/admin/stats").then((r) => setAdminStats(r.data)).catch(() => {});
    }
  }, [dbUser]);

  if (!dbUser) return <div style={{ display: "flex", justifyContent: "center", padding: "60px" }}><div className="spinner" /></div>;

  // ── Founder Dashboard ──
  if (dbUser.role === "founder") {
    const statsCards = [
      { label: "Total Opportunities", value: founderStats?.totalOpportunities ?? "–", icon: <BriefcaseBusiness size={24} />, color: "#6366f1" },
      { label: "Total Applications", value: founderStats?.totalApplications ?? "–", icon: <Users size={24} />, color: "#7c3aed" },
      { label: "Accepted Members", value: founderStats?.acceptedMembers ?? "–", icon: <CheckCircle size={24} />, color: "#10b981" },
    ];
    const chartData = [
      { name: "Opportunities", value: founderStats?.totalOpportunities || 0 },
      { name: "Applications", value: founderStats?.totalApplications || 0 },
      { name: "Accepted", value: founderStats?.acceptedMembers || 0 },
    ];
    return (
      <div>
        <div style={{ marginBottom: "32px" }}>
          <h1 style={{ fontSize: "1.8rem", fontWeight: 800, color: "var(--text-primary)", marginBottom: "4px" }}>Welcome back, {dbUser.name?.split(" ")[0]} 👋</h1>
          <p style={{ color: "var(--text-muted)" }}>Here&apos;s an overview of your startup activity.</p>
        </div>

        {!dbUser.isPremium && (founderStats?.totalOpportunities ?? 0) >= 3 && (
          <div style={{ background: "rgba(245,158,11,0.1)", border: "1px solid rgba(245,158,11,0.3)", borderRadius: "12px", padding: "16px 20px", marginBottom: "24px", display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: "12px" }}>
            <div>
              <p style={{ color: "#f59e0b", fontWeight: 700 }}>⚡ Upgrade to Premium</p>
              <p style={{ color: "var(--text-secondary)", fontSize: "0.875rem" }}>You&apos;ve used all 3 free opportunity slots. Go premium to post unlimited.</p>
            </div>
            <Link href="/payment" className="btn-primary" style={{ background: "linear-gradient(135deg,#f59e0b,#d97706)" }}>Go Premium — $29.99</Link>
          </div>
        )}

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "16px", marginBottom: "32px" }}>
          {statsCards.map((s, i) => (
            <div key={i} className="stat-card">
              <div style={{ width: 52, height: 52, borderRadius: "14px", background: `${s.color}22`, display: "flex", alignItems: "center", justifyContent: "center", color: s.color, flexShrink: 0 }}>
                {s.icon}
              </div>
              <div>
                <p style={{ fontSize: "1.8rem", fontWeight: 900, color: "var(--text-primary)" }}>{s.value}</p>
                <p style={{ color: "var(--text-muted)", fontSize: "0.8rem" }}>{s.label}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="glass-card" style={{ padding: "24px" }}>
          <h3 style={{ fontWeight: 700, color: "var(--text-primary)", marginBottom: "20px" }}>Activity Overview</h3>
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={chartData}>
              <XAxis dataKey="name" stroke="var(--text-muted)" tick={{ fontSize: 12 }} />
              <YAxis stroke="var(--text-muted)" tick={{ fontSize: 12 }} />
              <Tooltip contentStyle={{ background: "#1a1730", border: "1px solid rgba(99,102,241,0.3)", borderRadius: "8px", color: "var(--text-primary)" }} />
              <Bar dataKey="value" fill="url(#gradient)" radius={[6, 6, 0, 0]} />
              <defs>
                <linearGradient id="gradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#6366f1" />
                  <stop offset="100%" stopColor="#7c3aed" />
                </linearGradient>
              </defs>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    );
  }

  // ── Admin Dashboard ──
  if (dbUser.role === "admin") {
    const statsCards = [
      { label: "Total Users", value: adminStats?.totalUsers ?? "–", icon: <Users size={24} />, color: "#6366f1" },
      { label: "Total Startups", value: adminStats?.totalStartups ?? "–", icon: <Rocket size={24} />, color: "#7c3aed" },
      { label: "Opportunities", value: adminStats?.totalOpportunities ?? "–", icon: <BriefcaseBusiness size={24} />, color: "#10b981" },
      { label: "Total Revenue", value: adminStats ? `$${adminStats.totalRevenue.toFixed(2)}` : "–", icon: <DollarSign size={24} />, color: "#f59e0b" },
    ];
    const pieData = [
      { name: "Users", value: adminStats?.totalUsers || 1 },
      { name: "Startups", value: adminStats?.totalStartups || 0 },
      { name: "Opps", value: adminStats?.totalOpportunities || 0 },
    ];
    const COLORS = ["#6366f1", "#7c3aed", "#10b981"];
    return (
      <div>
        <div style={{ marginBottom: "32px" }}>
          <h1 style={{ fontSize: "1.8rem", fontWeight: 800, color: "var(--text-primary)", marginBottom: "4px" }}>Admin Dashboard 🛡️</h1>
          <p style={{ color: "var(--text-muted)" }}>Platform overview and management.</p>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "16px", marginBottom: "32px" }}>
          {statsCards.map((s, i) => (
            <div key={i} className="stat-card">
              <div style={{ width: 52, height: 52, borderRadius: "14px", background: `${s.color}22`, display: "flex", alignItems: "center", justifyContent: "center", color: s.color, flexShrink: 0 }}>
                {s.icon}
              </div>
              <div>
                <p style={{ fontSize: "1.8rem", fontWeight: 900, color: "var(--text-primary)" }}>{s.value}</p>
                <p style={{ color: "var(--text-muted)", fontSize: "0.8rem" }}>{s.label}</p>
              </div>
            </div>
          ))}
        </div>
        <div className="glass-card" style={{ padding: "24px" }}>
          <h3 style={{ fontWeight: 700, color: "var(--text-primary)", marginBottom: "20px" }}>Platform Distribution</h3>
          <ResponsiveContainer width="100%" height={240}>
            <PieChart>
              <Pie data={pieData} cx="50%" cy="50%" outerRadius={90} dataKey="value" label={({ name, value }) => `${name}: ${value}`} labelLine={{ stroke: "var(--text-muted)" }}>
                {pieData.map((_, i) => <Cell key={i} fill={COLORS[i]} />)}
              </Pie>
              <Tooltip contentStyle={{ background: "#1a1730", border: "1px solid rgba(99,102,241,0.3)", borderRadius: "8px", color: "var(--text-primary)" }} />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>
    );
  }

  // ── Collaborator Dashboard ──
  return (
    <div>
      <div style={{ marginBottom: "32px" }}>
        <h1 style={{ fontSize: "1.8rem", fontWeight: 800, color: "var(--text-primary)", marginBottom: "4px" }}>Welcome, {dbUser.name?.split(" ")[0]} 👋</h1>
        <p style={{ color: "var(--text-muted)" }}>Discover opportunities and track your applications.</p>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: "16px" }}>
        <Link href="/opportunities" style={{ textDecoration: "none" }}>
          <div className="glass-card" style={{ padding: "32px", textAlign: "center" }}>
            <BriefcaseBusiness size={40} style={{ color: "var(--primary-light)", marginBottom: "16px" }} />
            <h3 style={{ fontWeight: 700, color: "var(--text-primary)", marginBottom: "8px" }}>Browse Opportunities</h3>
            <p style={{ color: "var(--text-muted)", fontSize: "0.875rem" }}>Find your perfect startup role</p>
          </div>
        </Link>
        <Link href="/dashboard/collaborator/my-applications" style={{ textDecoration: "none" }}>
          <div className="glass-card" style={{ padding: "32px", textAlign: "center" }}>
            <TrendingUp size={40} style={{ color: "#10b981", marginBottom: "16px" }} />
            <h3 style={{ fontWeight: 700, color: "var(--text-primary)", marginBottom: "8px" }}>My Applications</h3>
            <p style={{ color: "var(--text-muted)", fontSize: "0.875rem" }}>Track your application status</p>
          </div>
        </Link>
        <Link href="/profile" style={{ textDecoration: "none" }}>
          <div className="glass-card" style={{ padding: "32px", textAlign: "center" }}>
            <Users size={40} style={{ color: "#7c3aed", marginBottom: "16px" }} />
            <h3 style={{ fontWeight: 700, color: "var(--text-primary)", marginBottom: "8px" }}>Update Profile</h3>
            <p style={{ color: "var(--text-muted)", fontSize: "0.875rem" }}>Showcase your skills and bio</p>
          </div>
        </Link>
      </div>
    </div>
  );
}
