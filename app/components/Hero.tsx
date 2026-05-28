"use client";

import dynamic from "next/dynamic";

// Load Three.js canvas only on client (no SSR)
const ParticleBrain = dynamic(() => import("./ParticleBrain"), { ssr: false });

export default function Hero() {
  return (
    <section
      style={{
        position: "relative",
        minHeight: "100vh",
        background: "#000",
        overflow: "hidden",
        display: "flex",
        alignItems: "center",
      }}
    >
      {/* ── Background animation ── */}
      <ParticleBrain />

      {/* ── Radial dot-grid texture overlay (matches Dala's subtle grid) ── */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          backgroundImage:
            "radial-gradient(circle, rgba(255,255,255,0.05) 1px, transparent 1px)",
          backgroundSize: "28px 28px",
          pointerEvents: "none",
          zIndex: 1,
        }}
      />

      {/* ── Vignette ── */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "radial-gradient(ellipse at center, transparent 40%, rgba(0,0,0,0.7) 100%)",
          pointerEvents: "none",
          zIndex: 2,
        }}
      />

      {/* ── Content ── */}
      <div
        style={{
          position: "relative",
          zIndex: 10,
          padding: "0 5vw",
          maxWidth: "540px",
        }}
      >
        <p
          style={{
            fontSize: "0.75rem",
            fontWeight: 700,
            letterSpacing: "0.15em",
            color: "#f5c518",
            textTransform: "uppercase",
            marginBottom: "1.2rem",
          }}
        >
          Stop managing knowledge. Start using it.
        </p>

        <h1
          style={{
            fontSize: "clamp(2.8rem, 6vw, 5.5rem)",
            fontWeight: 800,
            lineHeight: 1.05,
            color: "#ffffff",
            marginBottom: "1.5rem",
            fontFamily: "'Inter', sans-serif",
          }}
        >
          Unlock<br />collective<br />wisdom.
        </h1>

        <p
          style={{
            fontSize: "1rem",
            lineHeight: 1.7,
            color: "rgba(255,255,255,0.65)",
            marginBottom: "2.2rem",
            maxWidth: "400px",
          }}
        >
          Plug into your team's shared brainpower. Ask Dala to instantly find
          anything or anyone from any workplace system.
        </p>

        <button
          style={{
            padding: "0.85rem 2rem",
            borderRadius: "999px",
            background: "linear-gradient(135deg, #9b5de5, #7c3aed)",
            color: "#fff",
            fontWeight: 700,
            fontSize: "0.95rem",
            border: "none",
            cursor: "pointer",
            letterSpacing: "0.02em",
            boxShadow: "0 0 30px rgba(155,93,229,0.45)",
            transition: "transform 0.2s, box-shadow 0.2s",
          }}
          onMouseEnter={(e) => {
            (e.currentTarget as HTMLButtonElement).style.transform = "scale(1.01)";
            (e.currentTarget as HTMLButtonElement).style.boxShadow =
              "0 0 45px rgba(155,93,229,0.65)";
          }}
          onMouseLeave={(e) => {
            (e.currentTarget as HTMLButtonElement).style.transform = "scale(1)";
            (e.currentTarget as HTMLButtonElement).style.boxShadow =
              "0 0 30px rgba(155,93,229,0.45)";
          }}
        >
          Request Access
        </button>
      </div>
    </section>
  );
}
