"use client";

import Link from "next/link";
import { useState, useEffect } from "react";
import { useSession, signOut } from "@/lib/auth-client";
import { useUser } from "@/context/UserContext";
import { Menu, X, Zap, LogOut, User, LayoutDashboard, ChevronDown, Sun, Moon } from "lucide-react";
import Image from "next/image";
import api from "@/lib/api";
import toast from "react-hot-toast";
import { useRouter } from "next/navigation";

export default function Navbar() {
  const { data: session } = useSession();
  const { dbUser } = useUser();
  const [menuOpen, setMenuOpen] = useState(false);
  const [dropOpen, setDropOpen] = useState(false);
  const [theme, setTheme] = useState<"light" | "dark">("light");
  const router = useRouter();

  useEffect(() => {
    const activeTheme = (document.documentElement.getAttribute("data-theme") as "light" | "dark") || "light";
    setTheme(activeTheme);
  }, []);

  const toggleTheme = () => {
    const nextTheme = theme === "light" ? "dark" : "light";
    setTheme(nextTheme);
    document.documentElement.setAttribute("data-theme", nextTheme);
    localStorage.setItem("theme", nextTheme);
  };

  const handleLogout = async () => {
    await signOut();
    await api.post("/api/auth/logout");
    toast.success("Logged out successfully");
    router.push("/");
    setDropOpen(false);
  };

  const navLinks = [
    { label: "Home", href: "/" },
    { label: "Browse Startups", href: "/startups" },
    { label: "Opportunities", href: "/opportunities" },
  ];

  return (
    <nav
      style={{
        position: "sticky",
        top: 0,
        zIndex: 100,
        background: "var(--navbar-bg)",
        backdropFilter: "blur(20px)",
        borderBottom: "1px solid var(--border)",
      }}
    >
      <div className="container-xl" style={{ display: "flex", alignItems: "center", justifyContent: "space-between", height: "68px" }}>
        {/* Logo */}
        <Link href="/" style={{ display: "flex", alignItems: "center", gap: "10px", textDecoration: "none" }}>
          <div style={{ background: "linear-gradient(135deg,#6366f1,#7c3aed)", padding: "8px", borderRadius: "10px" }}>
            <Zap size={18} color="white" />
          </div>
          <span style={{ fontWeight: 800, fontSize: "1.2rem", color: "var(--text-primary)", letterSpacing: "-0.02em" }}>
            Startup<span className="gradient-text">Forge</span>
          </span>
        </Link>

        {/* Desktop nav */}
        <div style={{ display: "flex", alignItems: "center", gap: "8px" }} className="desktop-nav">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="nav-link"
            >
              {link.label}
            </Link>
          ))}
        </div>

        {/* Auth section */}
        <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
          {/* Theme Switcher */}
          <button
            onClick={toggleTheme}
            className="icon-btn"
            title={`Switch to ${theme === "light" ? "dark" : "light"} mode`}
          >
            {theme === "light" ? <Moon size={16} /> : <Sun size={16} />}
          </button>

          {session?.user ? (
            <div style={{ position: "relative" }}>
              <button
                onClick={() => setDropOpen(!dropOpen)}
                style={{
                  display: "flex", alignItems: "center", gap: "10px",
                  background: "var(--bg-card)", border: "1px solid var(--border)",
                  borderRadius: "12px", padding: "8px 14px", cursor: "pointer", color: "var(--text-primary)",
                }}
              >
                {session.user.image ? (
                  <Image src={session.user.image} alt="avatar" width={30} height={30} style={{ borderRadius: "50%", objectFit: "cover" }} />
                ) : (
                  <div style={{ width: 30, height: 30, borderRadius: "50%", background: "var(--gradient-primary)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "0.8rem", fontWeight: 700 }}>
                    {session.user.name?.[0]?.toUpperCase()}
                  </div>
                )}
                <span style={{ fontSize: "0.875rem", fontWeight: 500, maxWidth: 100, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                  {session.user.name?.split(" ")[0]}
                </span>
                <ChevronDown size={14} color="var(--text-muted)" />
              </button>

              {dropOpen && (
                <div style={{
                  position: "absolute", right: 0, top: "calc(100% + 8px)",
                  background: "var(--bg-card)", border: "1px solid var(--border)",
                  borderRadius: "14px", padding: "8px", minWidth: "200px",
                  boxShadow: "var(--card-shadow)", zIndex: 200,
                }}>
                  <div style={{ padding: "10px 12px", borderBottom: "1px solid var(--border)", marginBottom: "4px" }}>
                    <p style={{ fontSize: "0.8rem", color: "var(--text-muted)" }}>Signed in as</p>
                    <p style={{ fontSize: "0.875rem", fontWeight: 600, color: "var(--text-primary)" }}>{dbUser?.role ?? "Loading..."}</p>
                  </div>
                  <Link href="/dashboard" onClick={() => setDropOpen(false)} className="dropdown-link">
                    <LayoutDashboard size={16} /> Dashboard
                  </Link>
                  <Link href="/profile" onClick={() => setDropOpen(false)} className="dropdown-link">
                    <User size={16} /> Profile
                  </Link>
                  <button onClick={handleLogout} style={{ display: "flex", alignItems: "center", gap: "10px", padding: "10px 12px", borderRadius: "8px", color: "#ef4444", background: "none", border: "none", cursor: "pointer", width: "100%", fontSize: "0.875rem", marginTop: "4px" }}
                    onMouseEnter={(e) => (e.currentTarget.style.background = "rgba(239,68,68,0.1)") }
                    onMouseLeave={(e) => (e.currentTarget.style.background = "transparent") }
                  >
                    <LogOut size={16} /> Logout
                  </button>
                </div>
              )}
            </div>
          ) : (
            <>
              <Link href="/login" className="btn-secondary" style={{ padding: "8px 18px" }}>Login</Link>
              <Link href="/register" className="btn-primary" style={{ padding: "8px 18px" }}>Get Started</Link>
            </>
          )}

          {/* Mobile hamburger */}
          <button
            onClick={() => setMenuOpen(!menuOpen)}
            style={{ background: "none", border: "none", color: "var(--text-primary)", cursor: "pointer", display: "none" }}
            className="mobile-menu-btn"
          >
            {menuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {menuOpen && (
        <div style={{ background: "var(--bg-dark)", borderTop: "1px solid var(--border)", padding: "16px 24px" }}>
          {navLinks.map((link) => (
            <Link key={link.href} href={link.href} onClick={() => setMenuOpen(false)}
              style={{ display: "block", padding: "12px 0", color: "var(--text-secondary)", textDecoration: "none", borderBottom: "1px solid var(--border)", fontSize: "0.9rem" }}>
              {link.label}
            </Link>
          ))}
          {!session?.user && (
            <div style={{ display: "flex", gap: "12px", marginTop: "16px" }}>
              <Link href="/login" className="btn-secondary" onClick={() => setMenuOpen(false)}>Login</Link>
              <Link href="/register" className="btn-primary" onClick={() => setMenuOpen(false)}>Register</Link>
            </div>
          )}
          {session?.user && (
            <div style={{ marginTop: "16px", display: "flex", gap: "12px" }}>
              <Link href="/dashboard" className="btn-secondary" onClick={() => setMenuOpen(false)}>Dashboard</Link>
              <button onClick={handleLogout} className="btn-danger">Logout</button>
            </div>
          )}
        </div>
      )}

      <style jsx global>{`
        @media (max-width: 768px) {
          .desktop-nav { display: none !important; }
          .mobile-menu-btn { display: block !important; }
        }
      `}</style>
    </nav>
  );
}
