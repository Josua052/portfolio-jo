"use client";

import type { CSSProperties } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import LiveTime from "@/components/ui/LiveTime";
import LocationGlobe from "@/components/LocationGlobe";
import {
  MapPin,
  Github,
  Clock,
  ArrowUpRight,
  Atom,
  Globe,
  FileCode,
  Wind,
  Server,
  Database,
  GitBranch,
  Layers,
  Terminal,
  Search,
} from "lucide-react";

/* ─────────────────────────────────────────────
   Static Data
───────────────────────────────────────────── */
export const TECH_STACK = [
  { name: "React", color: "#0ea5e9", icon: <Atom className="w-4 h-4" /> },
  {
    name: "Next.js",
    color: "var(--foreground)",
    icon: <Globe className="w-4 h-4" />,
  },
  {
    name: "TypeScript",
    color: "#3178C6",
    icon: <FileCode className="w-4 h-4" />,
  },
  { name: "Golang", color: "#00ADD8", icon: <Terminal className="w-4 h-4" /> },
  { name: "Node.js", color: "#16a34a", icon: <Server className="w-4 h-4" /> },
  { name: "Tailwind", color: "#06B6D4", icon: <Wind className="w-4 h-4" /> },
  {
    name: "PostgreSQL",
    color: "#336791",
    icon: <Database className="w-4 h-4" />,
  },
  { name: "MySQL", color: "#4479A1", icon: <Database className="w-4 h-4" /> },
  { name: "Elastic", color: "#00BFB3", icon: <Search className="w-4 h-4" /> },
  { name: "Git", color: "#F05032", icon: <GitBranch className="w-4 h-4" /> },
];

const FOCUS_ROLES = [
  "Frontend",
  "Fullstack",
  "UI/UX Designer",
  "Business Analyst",
  "IT PM",
];

const CONTRIBUTION_SCALE = [
  "rgba(99, 102, 241, 0.14)",
  "rgba(99, 102, 241, 0.34)",
  "rgba(99, 102, 241, 0.56)",
  "rgba(99, 102, 241, 0.8)",
  "#6366f1",
];

const EASE_OUT = [0.22, 1, 0.36, 1] as const;

const REVEAL_VIEWPORT = { once: true, amount: 0.18 } as const;

/* ─────────────────────────────────────────────
   AtGlanceSection — default export
───────────────────────────────────────────── */
export default function AtGlanceSection() {
  return (
    <section className="ags-section">
      <div className="ags-dotgrid" aria-hidden />

      <div className="container-custom ags-inner">
        {/* ── Editorial Heading (preserved typography) ── */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={REVEAL_VIEWPORT}
          transition={{ duration: 0.55, ease: EASE_OUT }}
          className="ags-heading-wrap"
        >
          <p className="ags-eyebrow">/ at a glance</p>
          <div className="ags-heading-row">
            <h2 className="ags-heading">
              Quick
              <br />
              <span className="ags-heading-outline">Overview</span>
            </h2>
            <p className="ags-heading-sub">
              Locations, GitHub activity, and the technologies I use daily in
              building digital products.
            </p>
          </div>
        </motion.div>

        {/* ── 12-Col Bento Grid ── */}
        <div className="ags-bento">
          {/* ① Location & 3D Globe (Top-Left · 7 cols) */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={REVEAL_VIEWPORT}
            transition={{ duration: 0.55, delay: 0.05, ease: EASE_OUT }}
            className="ags-card ags-card-dark ags-span-7"
          >
            <div className="ags-card-header">
              <span className="ags-label ags-label-dark">
                <MapPin className="w-3.5 h-3.5" />
                Location
              </span>
              <span className="ags-coords-badge">6.2088° S · 106.8456° E</span>
            </div>

            <div className="ags-globe-stage">
              <LocationGlobe />
            </div>

            <div className="ags-telemetry-bar">
              <span className="ags-telemetry-tz">
                <Clock className="w-3.5 h-3.5 opacity-65" />
                WIB (UTC+7)
              </span>
              <span className="ags-telemetry-time">
                <LiveTime />
              </span>
            </div>
          </motion.div>

          {/* ② Status & Focus Areas (Top-Right · 5 cols) */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={REVEAL_VIEWPORT}
            transition={{ duration: 0.55, delay: 0.12, ease: EASE_OUT }}
            className="ags-card ags-card-light ags-span-5"
          >
            <div className="ags-card-header">
              <span className="ags-label">Status</span>
              <span className="ags-status-pill">
                <span className="ags-status-dot" />
                Available
              </span>
            </div>

            <div className="ags-status-body">
              <h3 className="ags-status-title">Open to Work</h3>
              <p className="ags-status-desc">
                Ready for freelance &amp; full-time opportunities.
              </p>
            </div>

            <div className="ags-roles-block">
              <span className="ags-micro-label">Focus Areas</span>
              <div className="ags-roles-list">
                {FOCUS_ROLES.map((role) => (
                  <span key={role} className="ags-role-chip">
                    {role}
                  </span>
                ))}
              </div>
            </div>

            <Link href="/contact" className="ags-cta-btn">
              <span>Start a conversation</span>
              <span className="ags-cta-arrow">
                <ArrowUpRight className="w-4 h-4" />
              </span>
            </Link>
          </motion.div>

          {/* ③ GitHub Activity (Bottom-Left · 7 cols) */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={REVEAL_VIEWPORT}
            transition={{ duration: 0.55, delay: 0.18, ease: EASE_OUT }}
            className="ags-card ags-card-light ags-span-7"
          >
            <div className="ags-card-header">
              <div className="ags-github-heading">
                <span className="ags-label">
                  <Github className="w-3.5 h-3.5" />
                  GitHub Activity
                </span>
                <span className="ags-handle-pill">@Josua052</span>
              </div>
              <a
                href="https://github.com/Josua052"
                target="_blank"
                rel="noopener noreferrer"
                className="ags-action-link"
              >
                View profile
                <ArrowUpRight className="w-3.5 h-3.5 ags-link-arrow" />
              </a>
            </div>

            <div className="ags-github-chart-wrap">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="https://ghchart.rshah.org/6366f1/Josua052"
                alt="GitHub contribution chart"
                className="ags-github-img"
                loading="lazy"
                decoding="async"
                width={800}
                height={120}
              />
            </div>

            <div className="ags-github-footer">
              <span className="ags-github-note">
                Rolling 12-month contributions
              </span>
              <div className="ags-legend" aria-hidden>
                <span>Less</span>
                <div className="ags-legend-dots">
                  {CONTRIBUTION_SCALE.map((bg) => (
                    <span
                      key={bg}
                      className="ags-legend-cell"
                      style={{ background: bg }}
                    />
                  ))}
                </div>
                <span>More</span>
              </div>
            </div>
          </motion.div>

          {/* ④ Core Tech Stack & Tools (Bottom-Right · 5 cols) */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={REVEAL_VIEWPORT}
            transition={{ duration: 0.55, delay: 0.24, ease: EASE_OUT }}
            className="ags-card ags-card-light ags-span-5"
          >
            <div className="ags-card-header">
              <span className="ags-label">
                <Layers className="w-3.5 h-3.5" />
                Tech Stack &amp; Tools
              </span>
              <span className="ags-count-badge">
                {String(TECH_STACK.length).padStart(2, "0")} Tools
              </span>
            </div>

            <div className="ags-tech-grid">
              {TECH_STACK.map((tech) => (
                <div
                  key={tech.name}
                  className="ags-tech-tile"
                  style={{ "--brand": tech.color } as CSSProperties}
                >
                  <span className="ags-tech-icon">{tech.icon}</span>
                  <span className="ags-tech-name">{tech.name}</span>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </div>

      <style>{`
        /* ── Section ── */
        .ags-section {
          position: relative;
          background: var(--background);
          padding: 5.5rem 1.5rem 6.5rem;
          overflow: hidden;
        }

        .ags-dotgrid {
          position: absolute;
          inset: 0;
          background-image: radial-gradient(circle, var(--border) 1px, transparent 1px);
          background-size: 28px 28px;
          opacity: 0.35;
          pointer-events: none;
          mask-image: radial-gradient(ellipse 80% 80% at 50% 50%, black 40%, transparent 100%);
          -webkit-mask-image: radial-gradient(ellipse 80% 80% at 50% 50%, black 40%, transparent 100%);
        }

        .ags-inner {
          position: relative;
          z-index: 1;
          display: flex;
          flex-direction: column;
          gap: 3rem;
        }

        /* ── Editorial Heading (preserved) ── */
        .ags-heading-wrap {
          display: flex;
          flex-direction: column;
          gap: 1.25rem;
        }
        .ags-eyebrow {
          font-size: 0.7rem;
          font-weight: 700;
          letter-spacing: 0.14em;
          text-transform: uppercase;
          color: var(--muted);
        }
        .ags-heading-row {
          display: flex;
          align-items: flex-end;
          justify-content: space-between;
          gap: 2rem;
          flex-wrap: wrap;
        }
        .ags-heading {
          font-family: var(--font-montserrat), Georgia, serif;
          font-size: clamp(2rem, 5vw, 4.5rem);
          font-weight: 800;
          letter-spacing: -0.035em;
          line-height: 0.95;
          color: var(--foreground);
          margin: 0;
        }
        .ags-heading-outline {
          -webkit-text-stroke: 1.5px var(--foreground);
          color: transparent;
        }
        .ags-heading-sub {
          max-width: 340px;
          font-size: 0.875rem;
          line-height: 1.75;
          color: var(--muted);
        }

        /* ── Bento Grid ── */
        .ags-bento {
          display: grid;
          grid-template-columns: repeat(12, minmax(0, 1fr));
          gap: 1.25rem;
        }

        .ags-span-7 { grid-column: span 7; }
        .ags-span-5 { grid-column: span 5; }

        /* ── Cards ── */
        .ags-card {
          position: relative;
          border-radius: 22px;
          padding: 1.65rem 1.85rem;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          gap: 1.25rem;
          min-width: 0;
          overflow: hidden;
        }

        .ags-card-light {
          background: linear-gradient(
            180deg,
            var(--background) 0%,
            color-mix(in srgb, var(--secondary) 55%, var(--background)) 100%
          );
          border: 1px solid var(--border);
          box-shadow:
            0 1px 2px rgba(15, 23, 42, 0.04),
            0 12px 30px -14px rgba(15, 23, 42, 0.09),
            inset 0 1px 0 color-mix(in srgb, #ffffff 70%, transparent);
        }

        .dark .ags-card-light {
          box-shadow:
            0 1px 2px rgba(0, 0, 0, 0.3),
            0 16px 36px -14px rgba(0, 0, 0, 0.55),
            inset 0 1px 0 rgba(255, 255, 255, 0.06);
        }

        .ags-card-dark {
          background: linear-gradient(180deg, #070d1c 0%, #030712 100%);
          border: 1px solid rgba(255, 255, 255, 0.1);
          color: #f8fafc;
          box-shadow:
            0 16px 40px -16px rgba(2, 6, 23, 0.55),
            inset 0 1px 0 rgba(255, 255, 255, 0.09);
        }

        /* ── Headers & Labels ── */
        .ags-card-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 0.75rem;
          width: 100%;
        }

        .ags-label {
          display: inline-flex;
          align-items: center;
          gap: 0.45rem;
          font-size: 0.7rem;
          font-weight: 700;
          letter-spacing: 0.12em;
          text-transform: uppercase;
          color: var(--muted);
        }

        .ags-label-dark {
          color: rgba(248, 250, 252, 0.72);
        }

        .ags-micro-label {
          display: block;
          font-size: 0.65rem;
          font-weight: 700;
          letter-spacing: 0.12em;
          text-transform: uppercase;
          color: var(--muted);
          margin-bottom: 0.7rem;
        }

        .ags-count-badge {
          font-size: 0.68rem;
          font-weight: 600;
          font-variant-numeric: tabular-nums;
          letter-spacing: 0.06em;
          text-transform: uppercase;
          color: var(--muted);
          padding: 0.2rem 0.55rem;
          border-radius: 999px;
          background: color-mix(in srgb, var(--foreground) 4%, transparent);
          border: 1px solid var(--border);
        }

        /* ── ① Location Card ── */
        .ags-coords-badge {
          font-size: 0.68rem;
          font-weight: 600;
          font-variant-numeric: tabular-nums;
          letter-spacing: 0.04em;
          color: rgba(248, 250, 252, 0.6);
        }

        .ags-globe-stage {
          position: relative;
          flex: 1;
          min-height: 270px;
          height: 290px;
          border-radius: 15px;
          overflow: hidden;
          border: 1px solid rgba(255, 255, 255, 0.08);
          background: radial-gradient(
            circle at 50% 50%,
            rgba(30, 58, 138, 0.16) 0%,
            #040814 70%
          );
          box-shadow: inset 0 2px 14px rgba(0, 0, 0, 0.45);
        }

        .ags-telemetry-bar {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 0.75rem;
          padding: 0.7rem 0.95rem;
          border-radius: 12px;
          background: rgba(255, 255, 255, 0.045);
          border: 1px solid rgba(255, 255, 255, 0.08);
          font-size: 0.72rem;
        }

        .ags-telemetry-tz {
          display: inline-flex;
          align-items: center;
          gap: 0.45rem;
          color: rgba(248, 250, 252, 0.75);
          font-weight: 600;
        }

        .ags-telemetry-time {
          font-size: 0.84rem;
          font-weight: 700;
          font-variant-numeric: tabular-nums;
          letter-spacing: 0.05em;
          color: #ffffff;
        }

        /* ── ② Status Card ── */
        .ags-status-pill {
          display: inline-flex;
          align-items: center;
          gap: 0.4rem;
          padding: 0.22rem 0.65rem;
          border-radius: 999px;
          font-size: 0.66rem;
          font-weight: 700;
          letter-spacing: 0.06em;
          text-transform: uppercase;
          color: #16a34a;
          background: rgba(34, 197, 94, 0.1);
          border: 1px solid rgba(34, 197, 94, 0.25);
        }

        .ags-status-dot {
          width: 6px;
          height: 6px;
          border-radius: 50%;
          background: #22c55e;
        }

        .ags-status-body {
          display: flex;
          flex-direction: column;
          gap: 0.4rem;
        }

        .ags-status-title {
          font-family: var(--font-montserrat), Georgia, serif;
          font-size: clamp(1.55rem, 2.3vw, 2rem);
          font-weight: 800;
          letter-spacing: -0.03em;
          line-height: 1.1;
          color: var(--foreground);
          margin: 0;
        }

        .ags-status-desc {
          font-size: 0.875rem;
          line-height: 1.6;
          color: var(--muted);
          margin: 0;
        }

        .ags-roles-block {
          padding-top: 1.15rem;
          border-top: 1px solid var(--border);
        }

        .ags-roles-list {
          display: flex;
          flex-wrap: wrap;
          gap: 0.5rem;
        }

        .ags-role-chip {
          padding: 0.38rem 0.82rem;
          border-radius: 999px;
          font-size: 0.72rem;
          font-weight: 600;
          letter-spacing: 0.02em;
          color: var(--foreground);
          background: var(--background);
          border: 1px solid var(--border);
        }

        .ags-cta-btn {
          display: inline-flex;
          align-items: center;
          justify-content: space-between;
          width: 100%;
          padding: 0.85rem 1.15rem;
          border-radius: 14px;
          background: var(--foreground);
          color: var(--background);
          font-size: 0.82rem;
          font-weight: 600;
          letter-spacing: 0.01em;
          text-decoration: none;
          transition: opacity 0.2s ease;
        }

        .ags-cta-btn:hover {
          opacity: 0.9;
        }

        .ags-cta-arrow {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          width: 26px;
          height: 26px;
          border-radius: 999px;
          background: color-mix(in srgb, var(--background) 14%, transparent);
          transition: transform 0.2s ease;
        }

        .ags-cta-btn:hover .ags-cta-arrow {
          transform: translate(2px, -2px);
        }

        /* ── ③ GitHub Card ── */
        .ags-github-heading {
          display: flex;
          align-items: center;
          gap: 0.55rem;
          flex-wrap: wrap;
        }

        .ags-handle-pill {
          font-size: 0.68rem;
          font-weight: 600;
          color: var(--muted);
          padding: 0.18rem 0.55rem;
          border-radius: 999px;
          background: var(--secondary);
          border: 1px solid var(--border);
        }

        .ags-action-link {
          display: inline-flex;
          align-items: center;
          gap: 0.3rem;
          font-size: 0.75rem;
          font-weight: 600;
          color: var(--foreground);
          text-decoration: none;
          transition: opacity 0.2s ease;
        }

        .ags-action-link:hover {
          opacity: 0.72;
        }

        .ags-action-link:hover .ags-link-arrow {
          transform: translate(2px, -2px);
        }

        .ags-link-arrow {
          transition: transform 0.2s ease;
        }

        .ags-github-chart-wrap {
          display: flex;
          align-items: center;
          background: var(--background);
          border: 1px solid var(--border);
          border-radius: 14px;
          padding: 1.15rem 1.25rem;
          overflow-x: auto;
        }

        .ags-github-chart-wrap::-webkit-scrollbar {
          display: none;
        }

        .ags-github-img {
          width: 100%;
          min-width: 460px;
          height: auto;
          display: block;
        }

        .ags-github-footer {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 1rem;
          flex-wrap: wrap;
          font-size: 0.7rem;
          color: var(--muted);
        }

        .ags-github-note {
          font-weight: 500;
        }

        .ags-legend {
          display: inline-flex;
          align-items: center;
          gap: 0.45rem;
          font-size: 0.68rem;
        }

        .ags-legend-dots {
          display: inline-flex;
          gap: 3px;
        }

        .ags-legend-cell {
          width: 9px;
          height: 9px;
          border-radius: 2px;
        }

        /* ── ④ Tech Stack Card ── */
        .ags-tech-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 0.55rem;
          flex: 1;
          align-content: center;
        }

        .ags-tech-tile {
          display: flex;
          align-items: center;
          gap: 0.65rem;
          padding: 0.58rem 0.78rem;
          border-radius: 12px;
          border: 1px solid var(--border);
          background: var(--background);
          transition: border-color 0.2s ease;
        }

        .ags-tech-tile:hover {
          border-color: color-mix(in srgb, var(--brand) 42%, var(--border));
        }

        .ags-tech-icon {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          width: 28px;
          height: 28px;
          border-radius: 8px;
          color: var(--brand);
          background: color-mix(in srgb, var(--brand) 12%, transparent);
          flex-shrink: 0;
        }

        .ags-tech-name {
          font-size: 0.78rem;
          font-weight: 600;
          color: var(--foreground);
          letter-spacing: 0.01em;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }

        /* ── Responsive ── */
        @media (max-width: 1024px) {
          .ags-span-7,
          .ags-span-5 {
            grid-column: span 12;
          }
        }

        @media (max-width: 768px) {
          .ags-section {
            padding: 4rem 1.25rem 5rem;
          }
          .ags-heading-sub {
            font-size: 0.82rem;
          }
          .ags-card {
            padding: 1.35rem 1.25rem;
          }
          .ags-globe-stage {
            height: 250px;
            min-height: 240px;
          }
        }
      `}</style>
    </section>
  );
}
