"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useUser } from "@/context/UserContext";
import { useSession, signOut } from "@/lib/auth-client";
import api from "@/lib/api";
import {
  Zap, LayoutDashboard, Rocket, PlusCircle, List, ClipboardList,
  Users, Settings, LogOut, ShieldCheck, CreditCard, UserCircle, Menu, X,
} from "lucide-react";
import { useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";

const founderLinks = [
  { label: "Overview", href: "/dashboard", icon: <LayoutDashboard size={18} /> },
  { label: "My Startup", href: "/dashboard/founder/my-startup", icon: <Rocket size={18} /> },
  { label: "Add Opportunity", href: "/dashboard/founder/add-opportunity", icon: <PlusCircle size={18} /> },
  { label: "Manage Opportunities", href: "/dashboard/founder/manage-opportunities", icon: <List size={18} /> },
  { label: "Applications", href: "/dashboard/founder/applications", icon: <ClipboardList size={18} /> },
];

const collaboratorLinks = [
  { label: "Overview", href: "/dashboard", icon: <LayoutDashboard size={18} /> },
  { label: "My Applications", href: "/dashboard/collaborator/my-applications", icon: <ClipboardList size={18} /> },
  { label: "Browse Opportunities", href: "/opportunities", icon: <List size={18} /> },
];

const adminLinks = [
  { label: "Overview", href: "/dashboard", icon: <LayoutDashboard size={18} /> },
  { label: "Manage Users", href: "/dashboard/admin/users", icon: <Users size={18} /> },
  { label: "Manage Startups", href: "/dashboard/admin/startups", icon: <Rocket size={18} /> },
  { label: "Transactions", href: "/dashboard/admin/transactions", icon: <CreditCard size={18} /> },
];

export default function Sidebar() {
  const { dbUser } = useUser();
  const { data: session } = useSession();
  const pathname = usePathname();
  const router = useRouter();
  const [collapsed, setCollapsed] = useState(false);

  const links = dbUser?.role === "founder" ? founderLinks : dbUser?.role === "admin" ? adminLinks : collaboratorLinks;

  const handleLogout = async () => {
    await signOut();
    await api.post("/api/auth/logout");
    toast.success("Logged out!");
    router.push("/");
  };

  return (
    <>
      {/* Desktop Sidebar */}
      <aside style={{
        width: collapsed ? "72px" : "260px",
        minHeight: "100vh",
        background: "var(--sidebar-bg)",
        borderRight: "1px solid var(--border)",
        display: "flex",
        flexDirection: "column",
        transition: "width 0.3s ease",
        flexShrink: 0,
      }} className="sidebar-desktop">
        {/* Header */}
        <div style={{ padding: "20px 16px", borderBottom: "1px solid var(--border)", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          {!collapsed && (
            <Link href="/" style={{ display: "flex", alignItems: "center", gap: "8px", textDecoration: "none" }}>
              <div style={{ background: "var(--gradient-primary)", padding: "6px", borderRadius: "8px", flexShrink: 0 }}>
                <Zap size={16} color="white" />
              </div>
              <span style={{ fontWeight: 800, fontSize: "0.95rem", color: "var(--text-primary)" }}>StartupForge</span>
            </Link>
          )}
          <button onClick={() => setCollapsed(!collapsed)} style={{ background: "none", border: "none", color: "var(--text-muted)", cursor: "pointer", marginLeft: collapsed ? "auto" : 0, display: "flex" }}>
            {collapsed ? <Menu size={18} /> : <X size={18} />}
          </button>
        </div>

        {/* User Info */}
        {!collapsed && (
          <div style={{ padding: "20px 16px", borderBottom: "1px solid var(--border)" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
              {session?.user?.image ? (
                <Image src={session.user.image} alt="avatar" width={38} height={38} style={{ borderRadius: "50%", objectFit: "cover" }} />
              ) : (
                <div style={{ width: 38, height: 38, borderRadius: "50%", background: "var(--gradient-primary)", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 800, color: "var(--text-primary)", flexShrink: 0, fontSize: "0.9rem" }}>
                  {session?.user?.name?.[0]?.toUpperCase()}
                </div>
              )}
              <div style={{ overflow: "hidden" }}>
                <p style={{ fontWeight: 600, color: "var(--text-primary)", fontSize: "0.875rem", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{session?.user?.name}</p>
                <span className="badge badge-primary" style={{ fontSize: "0.65rem", padding: "2px 8px" }}>
                  {dbUser?.role}
                  {dbUser?.isPremium && " ⭐"}
                </span>
              </div>
            </div>
          </div>
        )}

        {/* Nav Links */}
        <nav style={{ flex: 1, padding: "12px 8px", display: "flex", flexDirection: "column", gap: "2px" }}>
          {links.map((link) => {
            const active = pathname === link.href || (link.href !== "/dashboard" && pathname.startsWith(link.href));
            return (
              <Link key={link.href} href={link.href}
                style={{
                  display: "flex", alignItems: "center", gap: "10px",
                  padding: "10px 12px", borderRadius: "10px",
                  textDecoration: "none",
                  background: active ? "rgba(99,102,241,0.15)" : "transparent",
                  color: active ? "var(--text-primary)" : "var(--text-muted)",
                  borderLeft: active ? "2px solid var(--primary)" : "2px solid transparent",
                  fontWeight: active ? 600 : 400,
                  fontSize: "0.875rem",
                  transition: "all 0.2s",
                  whiteSpace: "nowrap",
                  overflow: "hidden",
                }}
                title={collapsed ? link.label : undefined}
              >
                <span style={{ color: active ? "var(--primary-light)" : "var(--text-muted)", flexShrink: 0 }}>{link.icon}</span>
                {!collapsed && link.label}
              </Link>
            );
          })}

          <div style={{ height: 1, background: "var(--border)", margin: "8px 4px" }} />

          <Link href="/profile" style={{ display: "flex", alignItems: "center", gap: "10px", padding: "10px 12px", borderRadius: "10px", textDecoration: "none", color: "var(--text-muted)", fontSize: "0.875rem" }}
            title={collapsed ? "Profile" : undefined}>
            <UserCircle size={18} style={{ flexShrink: 0 }} />
            {!collapsed && "Profile"}
          </Link>
        </nav>

        {/* Logout */}
        <div style={{ padding: "12px 8px", borderTop: "1px solid var(--border)" }}>
          <button onClick={handleLogout} style={{ display: "flex", alignItems: "center", gap: "10px", padding: "10px 12px", borderRadius: "10px", background: "none", border: "none", color: "#ef4444", cursor: "pointer", width: "100%", fontSize: "0.875rem", fontWeight: 500 }}
            title={collapsed ? "Logout" : undefined}>
            <LogOut size={18} style={{ flexShrink: 0 }} />
            {!collapsed && "Logout"}
          </button>
        </div>
      </aside>

      <style jsx global>{`
        @media (max-width: 768px) { .sidebar-desktop { display: none !important; } }
      `}</style>
    </>
  );
}
