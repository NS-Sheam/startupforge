"use client";

export const dynamic = "force-dynamic";

import { motion, type Variants } from "framer-motion";
import Link from "next/link";
import { useEffect, useState } from "react";
import api from "@/lib/api";
import { Startup, Opportunity } from "@/types";
import {
  ArrowRight,
  Rocket,
  Users,
  TrendingUp,
  Star,
  CheckCircle,
  Globe,
  Zap,
  Clock,
  BriefcaseBusiness,
  Quote,
} from "lucide-react";

const fadeUp: Variants = {
  hidden: { opacity: 0, y: 30 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: "easeOut" } },
};

const stagger: Variants = {
  visible: { transition: { staggerChildren: 0.12 } },
};

const cardVariant: Variants = {
  hidden: { opacity: 0, y: 20, scale: 0.97 },
  visible: { opacity: 1, y: 0, scale: 1, transition: { duration: 0.5 } },
};

function StartupCard({ s }: { s: Startup }) {
  return (
    <motion.div variants={cardVariant} whileHover={{ y: -6, transition: { duration: 0.2 } }}>
      <Link href={`/startups/${s._id}`} style={{ textDecoration: "none" }}>
        <div className="glass-card" style={{ padding: "24px", height: "100%" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "14px", marginBottom: "16px" }}>
            {s.logo ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={s.logo} alt={s.startup_name} style={{ width: 48, height: 48, borderRadius: "12px", objectFit: "cover" }} />
            ) : (
              <div style={{ width: 48, height: 48, borderRadius: "12px", background: "var(--gradient-primary)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "1.2rem", fontWeight: 800, color: "var(--text-primary)" }}>
                {s.startup_name[0]}
              </div>
            )}
            <div>
              <h3 style={{ fontWeight: 700, fontSize: "1rem", color: "var(--text-primary)", marginBottom: "2px" }}>{s.startup_name}</h3>
              <p style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>{s.founder_email}</p>
            </div>
          </div>
          <p style={{ color: "var(--text-secondary)", fontSize: "0.85rem", lineHeight: 1.6, marginBottom: "16px", display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" }}>
            {s.description}
          </p>
          <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
            <span className="badge badge-primary">{s.industry}</span>
            <span className="badge badge-gray">{s.funding_stage}</span>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}

function OpportunityCard({ o }: { o: Opportunity }) {
  const daysLeft = Math.ceil((new Date(o.deadline).getTime() - Date.now()) / (1000 * 60 * 60 * 24));
  return (
    <motion.div variants={cardVariant} whileHover={{ y: -6, transition: { duration: 0.2 } }}>
      <Link href={`/opportunities`} style={{ textDecoration: "none" }}>
        <div className="glass-card" style={{ padding: "24px", height: "100%" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "12px" }}>
            <h3 style={{ fontWeight: 700, fontSize: "1rem", color: "var(--text-primary)" }}>{o.role_title}</h3>
            <span className={`badge ${daysLeft < 7 ? "badge-danger" : "badge-warning"}`} style={{ fontSize: "0.7rem" }}>
              {daysLeft > 0 ? `${daysLeft}d left` : "Expired"}
            </span>
          </div>
          <p style={{ color: "var(--primary-light)", fontSize: "0.8rem", marginBottom: "12px", fontWeight: 500 }}>{o.startup_name}</p>
          <div style={{ display: "flex", gap: "6px", flexWrap: "wrap", marginBottom: "14px" }}>
            {o.required_skills.slice(0, 3).map((s) => (
              <span key={s} className="badge badge-primary" style={{ fontSize: "0.7rem" }}>{s}</span>
            ))}
          </div>
          <div style={{ display: "flex", gap: "12px", fontSize: "0.78rem", color: "var(--text-muted)" }}>
            <span style={{ display: "flex", alignItems: "center", gap: "4px" }}><Globe size={12} /> {o.work_type}</span>
            <span style={{ display: "flex", alignItems: "center", gap: "4px" }}><Clock size={12} /> {o.commitment_level}</span>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}

export default function HomePage() {
  const [startups, setStartups] = useState<Startup[]>([]);
  const [opportunities, setOpportunities] = useState<Opportunity[]>([]);

  useEffect(() => {
    api.get("/api/startups?status=approved&limit=6").then((r) => setStartups(r.data.startups || [])).catch(() => {});
    api.get("/api/opportunities?limit=6").then((r) => setOpportunities(r.data.opportunities || [])).catch(() => {});
  }, []);

  const stats = [
    { icon: <Rocket size={28} />, value: "500+", label: "Active Startups" },
    { icon: <Users size={28} />, value: "2,400+", label: "Collaborators" },
    { icon: <TrendingUp size={28} />, value: "$12M+", label: "Funding Raised" },
    { icon: <Star size={28} />, value: "98%", label: "Success Rate" },
  ];

  const testimonials = [
    { name: "Sarah Chen", role: "Founder, NexusAI", text: "StartupForge helped me find my CTO in just 2 weeks. The quality of applicants was incredible.", avatar: "S" },
    { name: "Marcus Johnson", role: "Full-Stack Dev", text: "I joined three amazing startups through this platform. My career trajectory completely changed.", avatar: "M" },
    { name: "Priya Patel", role: "Founder, GreenFlow", text: "The best platform for building a team from scratch. Simple, powerful, and effective.", avatar: "P" },
  ];

  const whyJoin = [
    { icon: <Zap />, title: "Lightning Fast", desc: "Post opportunities and receive applications within hours, not weeks." },
    { icon: <CheckCircle />, title: "Verified Profiles", desc: "Every collaborator is verified with portfolio links and skill endorsements." },
    { icon: <Globe />, title: "Global Reach", desc: "Connect with talent from over 80 countries around the world." },
    { icon: <BriefcaseBusiness />, title: "All Roles", desc: "Developers, designers, marketers, and 50+ other professional roles." },
  ];

  return (
    <div>
      {/* ── Hero ── */}
      <section style={{ position: "relative", overflow: "hidden", padding: "100px 0 120px" }}>
        {/* Background blobs */}
        <div className="blob" style={{ width: 600, height: 600, background: "#6366f1", top: -200, left: -200 }} />
        <div className="blob" style={{ width: 500, height: 500, background: "#7c3aed", bottom: -100, right: -100, animationDelay: "2s" }} />
        <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at 50% 50%, rgba(99,102,241,0.08) 0%, transparent 70%)", pointerEvents: "none" }} />

        <div className="container-xl" style={{ position: "relative", textAlign: "center" }}>
          <motion.div initial="hidden" animate="visible" variants={stagger}>
            <motion.div variants={fadeUp}>
              <span className="badge badge-primary" style={{ fontSize: "0.8rem", marginBottom: "24px", display: "inline-flex" }}>
                🚀 The #1 Startup Team Building Platform
              </span>
            </motion.div>

            <motion.h1 variants={fadeUp} style={{ fontSize: "clamp(2.5rem, 6vw, 4.5rem)", fontWeight: 900, lineHeight: 1.1, marginBottom: "24px", letterSpacing: "-0.03em" }}>
              Build Your Dream<br />
              <span className="gradient-text">Startup Team</span>
            </motion.h1>

            <motion.p variants={fadeUp} style={{ fontSize: "clamp(1rem, 2vw, 1.2rem)", color: "var(--text-secondary)", maxWidth: "560px", margin: "0 auto 40px", lineHeight: 1.7 }}>
              StartupForge connects visionary founders with talented collaborators. Find your co-founder, hire your first developer, build your dream team — all in one place.
            </motion.p>

            <motion.div variants={fadeUp} style={{ display: "flex", gap: "16px", justifyContent: "center", flexWrap: "wrap" }}>
              <Link href="/register" className="btn-primary" style={{ padding: "14px 32px", fontSize: "1rem" }}>
                Start Building <ArrowRight size={18} />
              </Link>
              <Link href="/opportunities" className="btn-secondary" style={{ padding: "14px 32px", fontSize: "1rem" }}>
                Browse Opportunities
              </Link>
            </motion.div>

            {/* Trust line */}
            <motion.p variants={fadeUp} style={{ marginTop: "32px", color: "var(--text-muted)", fontSize: "0.8rem" }}>
              Trusted by 500+ startups worldwide · No credit card required
            </motion.p>
          </motion.div>
        </div>
      </section>

      {/* ── Stats ── */}
      <section style={{ padding: "0 0 80px" }}>
        <div className="container-xl">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.3 }}
            variants={stagger}
            style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "20px" }}
          >
            {stats.map((s, i) => (
              <motion.div key={i} variants={cardVariant} className="glass-card" style={{ padding: "28px 24px", textAlign: "center" }}>
                <div style={{ color: "var(--primary-light)", marginBottom: "12px", display: "flex", justifyContent: "center" }}>{s.icon}</div>
                <div style={{ fontSize: "2rem", fontWeight: 900, color: "var(--text-primary)", marginBottom: "4px" }}>{s.value}</div>
                <div style={{ color: "var(--text-muted)", fontSize: "0.875rem" }}>{s.label}</div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ── Featured Startups ── */}
      <section style={{ padding: "60px 0 80px" }}>
        <div className="container-xl">
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true, amount: 0.2 }} variants={stagger}>
            <motion.div variants={fadeUp} style={{ marginBottom: "48px" }}>
              <p style={{ color: "var(--primary-light)", fontWeight: 600, fontSize: "0.875rem", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: "8px" }}>Discover</p>
              <h2 className="section-title">Featured <span className="gradient-text">Startups</span></h2>
              <p style={{ color: "var(--text-secondary)", fontSize: "1rem", marginTop: "8px" }}>Explore innovative startups looking for talented people like you.</p>
            </motion.div>

            {startups.length > 0 ? (
              <motion.div variants={stagger} style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))", gap: "20px" }}>
                {startups.map((s) => <StartupCard key={s._id} s={s} />)}
              </motion.div>
            ) : (
              <div style={{ textAlign: "center", padding: "60px 0", color: "var(--text-muted)" }}>
                <Rocket size={48} style={{ opacity: 0.3, marginBottom: 16 }} />
                <p>No startups yet. Be the first to launch!</p>
              </div>
            )}

            <motion.div variants={fadeUp} style={{ textAlign: "center", marginTop: "40px" }}>
              <Link href="/startups" className="btn-secondary">View All Startups <ArrowRight size={16} /></Link>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* ── Featured Opportunities ── */}
      <section style={{ padding: "60px 0 80px", background: "rgba(99,102,241,0.03)" }}>
        <div className="container-xl">
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true, amount: 0.2 }} variants={stagger}>
            <motion.div variants={fadeUp} style={{ marginBottom: "48px" }}>
              <p style={{ color: "var(--accent-light)", fontWeight: 600, fontSize: "0.875rem", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: "8px" }}>Opportunities</p>
              <h2 className="section-title">Latest <span className="gradient-text">Openings</span></h2>
              <p style={{ color: "var(--text-secondary)", fontSize: "1rem", marginTop: "8px" }}>Join exciting startups and make your mark on the future.</p>
            </motion.div>

            {opportunities.length > 0 ? (
              <motion.div variants={stagger} style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))", gap: "20px" }}>
                {opportunities.map((o) => <OpportunityCard key={o._id} o={o} />)}
              </motion.div>
            ) : (
              <div style={{ textAlign: "center", padding: "60px 0", color: "var(--text-muted)" }}>
                <BriefcaseBusiness size={48} style={{ opacity: 0.3, marginBottom: 16 }} />
                <p>No opportunities posted yet.</p>
              </div>
            )}

            <motion.div variants={fadeUp} style={{ textAlign: "center", marginTop: "40px" }}>
              <Link href="/opportunities" className="btn-secondary">View All Opportunities <ArrowRight size={16} /></Link>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* ── Why Join StartupForge ── */}
      <section style={{ padding: "80px 0" }}>
        <div className="container-xl">
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true, amount: 0.2 }} variants={stagger}>
            <motion.div variants={fadeUp} style={{ textAlign: "center", marginBottom: "56px" }}>
              <h2 className="section-title">Why <span className="gradient-text">StartupForge?</span></h2>
              <p style={{ color: "var(--text-secondary)", fontSize: "1rem", marginTop: "8px", maxWidth: "500px", margin: "8px auto 0" }}>
                Everything you need to find your perfect startup match.
              </p>
            </motion.div>
            <motion.div variants={stagger} style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: "20px" }}>
              {whyJoin.map((item, i) => (
                <motion.div key={i} variants={cardVariant} className="glass-card" style={{ padding: "28px", textAlign: "center" }}>
                  <div style={{ width: 56, height: 56, borderRadius: "16px", background: "var(--gradient-card)", border: "1px solid rgba(99,102,241,0.2)", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 20px", color: "var(--primary-light)" }}>
                    {item.icon}
                  </div>
                  <h3 style={{ fontWeight: 700, fontSize: "1rem", color: "var(--text-primary)", marginBottom: "8px" }}>{item.title}</h3>
                  <p style={{ color: "var(--text-muted)", fontSize: "0.875rem", lineHeight: 1.6 }}>{item.desc}</p>
                </motion.div>
              ))}
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* ── Testimonials ── */}
      <section style={{ padding: "60px 0 100px", background: "rgba(124,58,237,0.04)" }}>
        <div className="container-xl">
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true, amount: 0.2 }} variants={stagger}>
            <motion.div variants={fadeUp} style={{ textAlign: "center", marginBottom: "56px" }}>
              <h2 className="section-title">Success <span className="gradient-text">Stories</span></h2>
            </motion.div>
            <motion.div variants={stagger} style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: "24px" }}>
              {testimonials.map((t, i) => (
                <motion.div key={i} variants={cardVariant} className="glass-card" style={{ padding: "32px" }}>
                  <Quote size={32} style={{ color: "var(--primary-light)", opacity: 0.5, marginBottom: "16px" }} />
                  <p style={{ color: "var(--text-secondary)", fontSize: "0.9rem", lineHeight: 1.7, marginBottom: "24px", fontStyle: "italic" }}>
                    &ldquo;{t.text}&rdquo;
                  </p>
                  <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                    <div style={{ width: 42, height: 42, borderRadius: "50%", background: "var(--gradient-primary)", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 800, color: "var(--text-primary)" }}>
                      {t.avatar}
                    </div>
                    <div>
                      <p style={{ fontWeight: 600, color: "var(--text-primary)", fontSize: "0.9rem" }}>{t.name}</p>
                      <p style={{ color: "var(--text-muted)", fontSize: "0.8rem" }}>{t.role}</p>
                    </div>
                  </div>
                </motion.div>
              ))}
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* ── CTA ── */}
      <section style={{ padding: "80px 0 100px" }}>
        <div className="container-xl" style={{ textAlign: "center" }}>
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={stagger}>
            <motion.div variants={fadeUp} className="glass-card" style={{ padding: "80px 40px", maxWidth: "700px", margin: "0 auto", position: "relative", overflow: "hidden" }}>
              <div className="blob" style={{ width: 300, height: 300, background: "#6366f1", top: -100, left: -100, opacity: 0.15 }} />
              <div className="blob" style={{ width: 250, height: 250, background: "#7c3aed", bottom: -100, right: -80, opacity: 0.15 }} />
              <motion.h2 variants={fadeUp} style={{ fontSize: "clamp(1.8rem, 4vw, 2.8rem)", fontWeight: 900, marginBottom: "16px", position: "relative" }}>
                Ready to <span className="gradient-text">Forge</span> Your Team?
              </motion.h2>
              <motion.p variants={fadeUp} style={{ color: "var(--text-secondary)", fontSize: "1rem", marginBottom: "36px", position: "relative" }}>
                Join thousands of founders and collaborators building the future together.
              </motion.p>
              <motion.div variants={fadeUp} style={{ display: "flex", gap: "16px", justifyContent: "center", flexWrap: "wrap", position: "relative" }}>
                <Link href="/register?role=founder" className="btn-primary" style={{ padding: "14px 28px" }}>
                  I&apos;m a Founder <Rocket size={16} />
                </Link>
                <Link href="/register?role=collaborator" className="btn-secondary" style={{ padding: "14px 28px" }}>
                  I&apos;m a Collaborator <Users size={16} />
                </Link>
              </motion.div>
            </motion.div>
          </motion.div>
        </div>
      </section>
    </div>
  );
}
