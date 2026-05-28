"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const linkStyle: React.CSSProperties = {
    color: "rgba(255,255,255,0.72)",
    fontSize: "0.8rem",
    fontWeight: 600,
    letterSpacing: "0.1em",
    textTransform: "uppercase",
    textDecoration: "none",
    transition: "color 0.2s",
    fontFamily: "var(--font-inter), Inter, sans-serif",
    cursor: "pointer",
  };

  return (
    <nav
      style={{
        position: "fixed",
        top: 0, left: 0, right: 0,
        zIndex: 40,
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        padding: "1.1rem 4vw",
        background: scrolled
          ? "rgba(8,8,14,0.75)"
          : "rgba(8,8,14,0.3)",
        backdropFilter: "blur(16px)",
        WebkitBackdropFilter: "blur(16px)",
        borderBottom: scrolled
          ? "1px solid rgba(255,255,255,0.07)"
          : "1px solid transparent",
        transition: "background 0.4s ease, border-color 0.4s ease",
      }}
    >
      {/* Logo */}
      <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
        {/* D logo mark */}
        <svg width="34" height="34" viewBox="0 0 34 34" fill="none" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <linearGradient id="dLogoGrad" x1="0" y1="0" x2="34" y2="34" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#9b5de5"/>
              <stop offset="100%" stopColor="#00d4ff"/>
            </linearGradient>
          </defs>
          {/* Rounded square background */}
          <rect width="34" height="34" rx="9" fill="url(#dLogoGrad)"/>
          {/* D letterform */}
          <path
            d="M10 8h7.5c4.694 0 7.5 2.91 7.5 9s-2.806 9-7.5 9H10V8z"
            fill="none"
            stroke="white"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <path
            d="M14 12h3.2c2.8 0 4.3 1.6 4.3 5s-1.5 5-4.3 5H14V12z"
            fill="white"
            opacity="0.25"
          />
        </svg>
        <span style={{
          color: "#fff", fontWeight: 800, fontSize: "1.05rem",
          letterSpacing: "0.02em",
          fontFamily: "var(--font-inter), Inter, sans-serif",
        }}>
          Dala
        </span>
      </div>

      {/* Nav Links */}
      <div style={{ display: "flex", alignItems: "center", gap: "2.5rem" }}>
        {["Manifesto", "Team", "Blog"].map((label) => (
          <a
            key={label}
            href={`#${label.toLowerCase()}`}
            style={linkStyle}
            onMouseEnter={(e) => (e.currentTarget.style.color = "#fff")}
            onMouseLeave={(e) => (e.currentTarget.style.color = "rgba(255,255,255,0.72)")}
          >
            {label}
          </a>
        ))}
      </div>

      {/* CTA */}
      <button
        style={{
          padding: "0.6rem 1.5rem",
          borderRadius: "999px",
          background: "linear-gradient(135deg, #9b5de5, #7c3aed)",
          color: "#fff",
          fontWeight: 700,
          fontSize: "0.8rem",
          border: "none",
          cursor: "pointer",
          letterSpacing: "0.05em",
          boxShadow: "0 0 20px rgba(155,93,229,0.4)",
          transition: "transform 0.2s, box-shadow 0.2s",
          fontFamily: "var(--font-inter), Inter, sans-serif",
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.transform = "scale(1.05)";
          e.currentTarget.style.boxShadow = "0 0 35px rgba(155,93,229,0.6)";
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.transform = "scale(1)";
          e.currentTarget.style.boxShadow = "0 0 20px rgba(155,93,229,0.4)";
        }}
      >
        Request Access
      </button>
    </nav>
  );
}
