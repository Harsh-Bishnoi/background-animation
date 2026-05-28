"use client";

import { useState, useEffect, useRef } from "react";
import dynamic from "next/dynamic";
import Loading from "./components/Loading";
import Navbar from "./components/Navbar";

const ParticleBrain = dynamic(() => import("./components/ParticleBrain"), { ssr: false });

const sections = [
  {
    badge: "Stop Managing Knowledge. Start Using It.",
    title: ["Unlock", "collective", "wisdom."],
    desc: "Plug into your team's shared brainpower. Ask to instantly find anything or anyone from any workplace system. Focus on doing your best work with context, conviction and clarity.",
    cta: "Request Access",
    shape: "Brain",
    align: "left" as const,
  },
  {
    badge: "Intelligent Knowledge Graph",
    title: ["Make decisions", "with", "confidence."],
    desc: "Our bleeding-edge AI search tool automates extracting knowledge from across your organisation so that you can take the guesswork out of your work.",
    cta: "Learn More",
    shape: "Brain Rotated",
    align: "right" as const,
  },
  {
    badge: "Real-Time Intelligence",
    title: ["Spark", "lightbulb", "moments."],
    desc: "We connect your systems behind the scenes and pull together exactly the knowledge you require into an elegant contextual view. Just ask for the answer.",
    cta: "See How It Works",
    shape: "Bulb",
    align: "left" as const,
  },
  {
    badge: "Our Mission",
    title: ["Build a better", "world", "of work."],
    desc: "Our mission is to make work more coherent and delightful — reframing productivity from doing more to being better. A tool completely integrated with how you think.",
    cta: "Join Us",
    shape: "Spread",
    align: "center" as const,
  },
  {
    badge: "Dala",
    title: ["One letter.", "Infinite", "knowledge."],
    desc: "Everything your team knows, instantly accessible. Dala brings it all together.",
    cta: "Get Started",
    shape: "Logo",
    align: "center" as const,
  },
];

const ACCENT = "#f5c518";
const PURPLE = "#9b5de5";

// ── IntersectionObserver hook for reveal animations ───────────────────────────
function useReveal() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          el.querySelectorAll(".reveal").forEach((child) => child.classList.add("visible"));
          obs.disconnect();
        }
      },
      { threshold: 0.2 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);
  return ref;
}

// ── Individual Section ────────────────────────────────────────────────────────
function Section({ s, i }: { s: typeof sections[0]; i: number }) {
  const ref = useReveal();
  const isLast = i === sections.length - 1;

  return (
    <section
      style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent:
          s.align === "right" ? "flex-end" : s.align === "center" ? "center" : "flex-start",
        padding: s.align === "center" ? "0 5vw" : "0 6vw",
        position: "relative",
      }}
    >
      {/* Content */}
      <div ref={ref} style={{
        position: "relative",
        maxWidth: "490px",
        textAlign: s.align === "center" ? "center" : "left",
      }}>
        {/* Section index */}
        <span className="reveal reveal-delay-1" style={{
          display: "inline-block",
          fontSize: "0.68rem", fontWeight: 700, letterSpacing: "0.22em",
          color: "rgba(255,255,255,0.22)",
          marginBottom: "0.55rem",
          fontFamily: "var(--font-inter), Inter, sans-serif",
        }}>
          0{i + 1} — {s.shape}
        </span>

        {/* Badge */}
        <p className="reveal reveal-delay-1" style={{
          fontSize: "0.72rem", fontWeight: 700, letterSpacing: "0.14em",
          color: ACCENT, textTransform: "uppercase",
          margin: "0 0 1.1rem",
          fontFamily: "var(--font-inter), Inter, sans-serif",
        }}>
          {s.badge}
        </p>

        {/* Heading */}
        <h2 className="reveal reveal-delay-2" style={{
          fontSize: "clamp(2.5rem, 5.5vw, 5rem)",
          fontWeight: 800, lineHeight: 1.04,
          color: "#ffffff", margin: "0 0 1.4rem",
          fontFamily: "var(--font-inter), Inter, sans-serif",
        }}>
          {s.title.map((line, li) => (
            <span key={li} style={{ display: "block" }}>{line}</span>
          ))}
        </h2>

        {/* Divider bar */}
        <div className="reveal reveal-delay-2" style={{
          width: "46px", height: "3px", borderRadius: "2px",
          background: `linear-gradient(90deg, ${PURPLE}, ${ACCENT})`,
          margin: `0 0 1.4rem ${s.align === "center" ? "auto" : "0"}`,
          ...(s.align === "center" ? { marginRight: "auto" } : {}),
        }} />

        {/* Description */}
        <p className="reveal reveal-delay-3" style={{
          fontSize: "0.96rem", lineHeight: 1.78,
          color: "rgba(255,255,255,0.6)", margin: "0 0 2rem",
          fontFamily: "var(--font-inter), Inter, sans-serif",
        }}>
          {s.desc}
        </p>

        {/* CTA */}
        <button
          className="reveal reveal-delay-4"
          style={{
            padding: "0.85rem 2.2rem",
            borderRadius: "999px",
            background: isLast
              ? `linear-gradient(135deg, ${ACCENT}, #f97316)`
              : `linear-gradient(135deg, ${PURPLE}, #7c3aed)`,
            color: "#fff",
            fontWeight: 700, fontSize: "0.9rem",
            border: "none", cursor: "pointer",
            letterSpacing: "0.03em",
            boxShadow: `0 0 28px ${isLast ? "rgba(245,197,24,0.35)" : "rgba(155,93,229,0.4)"}`,
            transition: "transform 0.2s, box-shadow 0.2s",
            fontFamily: "var(--font-inter), Inter, sans-serif",
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.transform = "scale(1.06)";
            e.currentTarget.style.boxShadow = `0 0 45px ${isLast ? "rgba(245,197,24,0.55)" : "rgba(155,93,229,0.6)"}`;
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.transform = "scale(1)";
            e.currentTarget.style.boxShadow = `0 0 28px ${isLast ? "rgba(245,197,24,0.35)" : "rgba(155,93,229,0.4)"}`;
          }}
        >
          {s.cta} →
        </button>
      </div>
    </section>
  );
}

// ── Page ──────────────────────────────────────────────────────────────────────
export default function Home() {
  const [showLoading, setShowLoading] = useState(true);

  useEffect(() => {
    document.body.style.overflow = showLoading ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [showLoading]);

  return (
    <>
      {/* Fixed particle canvas */}
      <ParticleBrain />

      {/* Dot-grid overlay */}
      <div style={{
        position: "fixed", inset: 0, zIndex: 1, pointerEvents: "none",
        backgroundImage: "radial-gradient(circle, rgba(255,255,255,0.035) 1px, transparent 1px)",
        backgroundSize: "28px 28px",
      }} />

      {/* Navbar */}
      <Navbar />

      {/* Scrollable sections */}
      <main style={{ position: "relative", zIndex: 10, paddingTop: "80px", background: "transparent" }}>
        {sections.map((s, i) => (
          <Section key={i} s={s} i={i} />
        ))}

        {/* Footer */}
        <footer style={{
          position: "relative",
          zIndex: 10,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: "1rem",
          padding: "4rem 5vw 3rem",
          borderTop: "1px solid rgba(255,255,255,0.07)",
        }}>
          {/* D logo */}
          <svg width="52" height="52" viewBox="0 0 34 34" fill="none" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <linearGradient id="dFGrad" x1="0" y1="0" x2="34" y2="34" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#9b5de5"/>
                <stop offset="100%" stopColor="#00d4ff"/>
              </linearGradient>
            </defs>
            <rect width="34" height="34" rx="9" fill="url(#dFGrad)"/>
            <path d="M10 8h7.5c4.694 0 7.5 2.91 7.5 9s-2.806 9-7.5 9H10V8z" fill="none" stroke="white" strokeWidth="2" strokeLinejoin="round"/>
            <path d="M14 12h3.2c2.8 0 4.3 1.6 4.3 5s-1.5 5-4.3 5H14V12z" fill="white" opacity="0.25"/>
          </svg>
          <span style={{
            color: "rgba(255,255,255,0.3)",
            fontSize: "0.78rem",
            letterSpacing: "0.1em",
            fontFamily: "var(--font-inter), Inter, sans-serif",
          }}>
            © 2025 Dala. All rights reserved.
          </span>
        </footer>
      </main>

      {/* Loading overlay */}
      {showLoading && (
        <div className="fixed inset-0 z-50">
          <Loading onDone={() => setShowLoading(false)} />
        </div>
      )}
    </>
  );
}
