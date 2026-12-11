"use client";

import { useMemo, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowDown } from "lucide-react";
import type { Project } from "@/data/projects";

type ProjectShowcaseCoverProps = {
  projects: Project[];
  onSelectProject: (projectId: string) => void;
};

type ProjectEra = {
  year: string;
  label: string;
  summary: string;
  count: number;
  isCurrent: boolean;
  leadProjectId: string;
  x: number;
  y: number;
  leftPct: number;
  topPct: number;
};

const SVG_WIDTH = 1440;
const SVG_HEIGHT = 120;
const EASE_OUT = [0.22, 1, 0.36, 1] as const;

const ERA_METADATA: Record<string, { label: string; summary: string }> = {
  "2022": {
    label: "Foundation Web Apps",
    summary: "Unicate · OneClick Dokter · Freedom",
  },
  "2024": {
    label: "Real-Time Systems",
    summary: "Collaborative Bus Tracking",
  },
  "2025": {
    label: "Client, AI & Mobile",
    summary: "Degiva · Artha Mitra · AI Thesis · Flutter",
  },
  "2026": {
    label: "Enterprise & SaaS",
    summary: "SSM Supply Chain · Restaurant SaaS",
  },
};

export function getProjectId(project: Project, fallbackIndex = 0): string {
  return project.slug || project.title || `proj-${fallbackIndex}`;
}

export function getProjectPreviewSources(project: Project): {
  primary: string | null;
  fallback: string | null;
} {
  const targetUrl = project.url || project.demoUrl;
  if (project.image) {
    return { primary: project.image, fallback: null };
  }
  if (!targetUrl) {
    return { primary: null, fallback: null };
  }
  return {
    primary: `https://s0.wp.com/mshots/v1/${encodeURIComponent(targetUrl)}?w=1000`,
    fallback: `https://api.microlink.io/?url=${encodeURIComponent(targetUrl)}&screenshot=true&meta=false&embed=screenshot.url`,
  };
}

export default function ProjectShowcaseCover({
  projects,
  onSelectProject,
}: ProjectShowcaseCoverProps) {
  const prefersReducedMotion = useReducedMotion();
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const [selectedMobileIdx, setSelectedMobileIdx] = useState<number | null>(null);

  const { eras, routePath, echoPath } = useMemo(() => {
    // Group projects chronologically by their starting year
    const byYear = new Map<
      string,
      { items: { project: Project; id: string }[]; hasOngoing: boolean }
    >();

    projects.forEach((project, idx) => {
      const yearMatch = project.period.match(/\d{4}/);
      const year = yearMatch ? yearMatch[0] : "Other";
      const existing = byYear.get(year) ?? { items: [], hasOngoing: false };
      existing.items.push({ project, id: getProjectId(project, idx) });
      if (project.status === "ongoing") existing.hasOngoing = true;
      byYear.set(year, existing);
    });

    const sortedYears = Array.from(byYear.keys()).sort((a, b) =>
      a.localeCompare(b),
    );
    const count = sortedYears.length;
    const startPct = count <= 1 ? 0.5 : 0.16;
    const endPct = count <= 1 ? 0.5 : 0.84;

    const pts: ProjectEra[] = sortedYears.map((year, i) => {
      const group = byYear.get(year)!;
      const t = count <= 1 ? 0.5 : i / (count - 1);
      const pct = startPct + t * (endPct - startPct);
      const x = pct * SVG_WIDTH;
      const y = 86 - t * 50 + Math.sin(t * Math.PI) * 10;
      const meta = ERA_METADATA[year];

      return {
        year,
        label: meta?.label ?? group.items[0].project.category,
        summary:
          meta?.summary ??
          group.items
            .slice(0, 2)
            .map((g) => g.project.title)
            .join(" · "),
        count: group.items.length,
        isCurrent: group.hasOngoing || i === count - 1,
        leadProjectId: group.items[0].id,
        x,
        y,
        leftPct: pct * 100,
        topPct: (y / SVG_HEIGHT) * 100,
      };
    });

    if (pts.length === 0) {
      return { eras: [], routePath: "", echoPath: "" };
    }

    const buildSpline = (offsetY: number) => {
      const first = pts[0];
      const last = pts[pts.length - 1];
      const yStart = Math.min(SVG_HEIGHT - 8, first.y + 14 + offsetY);
      const yEnd = Math.max(10, last.y - 12 + offsetY);

      let path = `M 0 ${yStart} C ${first.x * 0.52} ${yStart}, ${first.x * 0.48} ${first.y + offsetY}, ${first.x} ${first.y + offsetY}`;

      for (let i = 0; i < pts.length - 1; i++) {
        const curr = pts[i];
        const next = pts[i + 1];
        const midX = (curr.x + next.x) / 2;
        path += ` C ${midX} ${curr.y + offsetY}, ${midX} ${next.y + offsetY}, ${next.x} ${next.y + offsetY}`;
      }

      const tailMidX = last.x + (SVG_WIDTH - last.x) * 0.5;
      path += ` C ${tailMidX} ${last.y + offsetY}, ${tailMidX} ${yEnd}, ${SVG_WIDTH} ${yEnd}`;
      return path;
    };

    return {
      eras: pts,
      routePath: buildSpline(0),
      echoPath: buildSpline(14),
    };
  }, [projects]);

  if (eras.length === 0) return null;

  const activeMobileEra =
    selectedMobileIdx !== null ? eras[selectedMobileIdx] : null;

  const handleEraClick = (era: ProjectEra, idx: number) => {
    const isMobile =
      typeof window !== "undefined" &&
      window.matchMedia("(max-width: 768px)").matches;

    if (isMobile) {
      setSelectedMobileIdx((prev) => (prev === idx ? null : idx));
      return;
    }

    onSelectProject(era.leadProjectId);
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.7, delay: 0.15, ease: EASE_OUT }}
      className="pj-fullbleed"
      aria-label="Project evolution journey"
    >
      {/* Full-Bleed Edge-to-Edge Project Trajectory */}
      <div className="pj-horizon">
        <svg
          viewBox={`0 0 ${SVG_WIDTH} ${SVG_HEIGHT}`}
          preserveAspectRatio="none"
          className="pj-svg"
          aria-hidden
        >
          <defs>
            <linearGradient id="pj-line-grad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="currentColor" stopOpacity="0" />
              <stop offset="12%" stopColor="currentColor" stopOpacity="0.22" />
              <stop offset="55%" stopColor="currentColor" stopOpacity="0.45" />
              <stop offset="84%" stopColor="#38bdf8" stopOpacity="0.95" />
              <stop offset="100%" stopColor="#38bdf8" stopOpacity="0" />
            </linearGradient>

            <linearGradient id="pj-echo-grad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="currentColor" stopOpacity="0" />
              <stop offset="28%" stopColor="currentColor" stopOpacity="0.09" />
              <stop offset="78%" stopColor="#38bdf8" stopOpacity="0.16" />
              <stop offset="100%" stopColor="#38bdf8" stopOpacity="0" />
            </linearGradient>

            <linearGradient id="pj-trail-grad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#38bdf8" stopOpacity="0" />
              <stop offset="70%" stopColor="#38bdf8" stopOpacity="0.7" />
              <stop offset="100%" stopColor="#38bdf8" stopOpacity="1" />
            </linearGradient>
          </defs>

          {/* Subtle dashed harmonic contour */}
          <motion.path
            d={echoPath}
            fill="none"
            stroke="url(#pj-echo-grad)"
            strokeWidth="1.25"
            strokeDasharray="3 7"
            vectorEffect="non-scaling-stroke"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1.1, delay: 0.45 }}
          />

          {/* Main project journey spline */}
          <motion.path
            d={routePath}
            fill="none"
            stroke="url(#pj-line-grad)"
            strokeWidth="1.75"
            strokeLinecap="round"
            vectorEffect="non-scaling-stroke"
            initial={prefersReducedMotion ? { pathLength: 1 } : { pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 1.35, delay: 0.2, ease: EASE_OUT }}
          />

          {/* Synchronized traveling light trail */}
          {!prefersReducedMotion && (
            <motion.path
              d={routePath}
              fill="none"
              stroke="url(#pj-trail-grad)"
              strokeWidth="2.25"
              strokeLinecap="round"
              vectorEffect="non-scaling-stroke"
              initial={{ pathLength: 0.08, pathOffset: 0, opacity: 0 }}
              animate={{
                pathOffset: [0, 0.92],
                opacity: [0, 0.9, 0.9, 0],
              }}
              transition={{
                duration: 8.5,
                delay: 1.0,
                repeat: Infinity,
                ease: "linear",
              }}
            />
          )}

          {/* Minimalist directional vessel gliding along the project curve */}
          {!prefersReducedMotion && (
            <g>
              <polygon points="-6,-3.2 7,0 -6,3.2 -3,0" fill="#38bdf8" />
              <animateMotion
                dur="8.5s"
                begin="1.0s"
                repeatCount="indefinite"
                rotate="auto"
                path={routePath}
              />
              <animate
                attributeName="opacity"
                values="0;1;1;0"
                keyTimes="0;0.08;0.9;1"
                dur="8.5s"
                begin="1.0s"
                repeatCount="indefinite"
              />
            </g>
          )}
        </svg>

        {/* Box-Free Editorial Era Waypoints */}
        {eras.map((era, idx) => {
          const isHovered = hoveredIdx === idx;
          const isSelectedMobile = selectedMobileIdx === idx;
          const isDimmed = hoveredIdx !== null && hoveredIdx !== idx;

          return (
            <button
              key={era.year}
              type="button"
              onClick={() => handleEraClick(era, idx)}
              onMouseEnter={() => setHoveredIdx(idx)}
              onMouseLeave={() => setHoveredIdx(null)}
              onFocus={() => setHoveredIdx(idx)}
              onBlur={() => setHoveredIdx(null)}
              aria-label={`${era.year}: ${era.label} (${era.count} projects)`}
              aria-pressed={isSelectedMobile}
              className={`pj-waypoint ${era.isCurrent ? "is-current" : ""} ${
                isHovered ? "is-hovered" : ""
              } ${isSelectedMobile ? "is-selected" : ""} ${
                isDimmed ? "is-dimmed" : ""
              }`}
              style={{
                left: `${era.leftPct}%`,
                top: `${era.topPct}%`,
              }}
            >
              <span className="pj-wp-year">
                {era.year}
                {era.isCurrent ? " · NOW" : ""}
                <span className="pj-wp-count">({era.count})</span>
              </span>

              <span className="pj-wp-dot-wrap" aria-hidden>
                {era.isCurrent && !prefersReducedMotion && (
                  <span className="pj-wp-pulse" />
                )}
                <span className="pj-wp-dot" />
              </span>

              <span className="pj-wp-caption">
                <span className="pj-wp-title">{era.label}</span>
                <span className="pj-wp-summary">{era.summary}</span>
              </span>
            </button>
          );
        })}
      </div>

      {/* Mobile Tap-to-Reveal Readout */}
      <div className="pj-mobile-readout">
        <AnimatePresence mode="wait">
          {activeMobileEra ? (
            <motion.div
              key={activeMobileEra.year}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.24, ease: EASE_OUT }}
              className="pj-mobile-detail"
            >
              <div className="pj-mobile-meta">
                <span
                  className={`pj-mobile-year ${
                    activeMobileEra.isCurrent ? "is-current" : ""
                  }`}
                >
                  {activeMobileEra.year} · {activeMobileEra.count}{" "}
                  {activeMobileEra.count > 1 ? "Projects" : "Project"}
                </span>
                <button
                  type="button"
                  onClick={() => onSelectProject(activeMobileEra.leadProjectId)}
                  className="pj-mobile-jump"
                >
                  Inspect
                  <ArrowDown size={12} />
                </button>
              </div>
              <p className="pj-mobile-title">{activeMobileEra.label}</p>
              <p className="pj-mobile-summary">{activeMobileEra.summary}</p>
            </motion.div>
          ) : (
            <motion.p
              key="hint"
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.55 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="pj-mobile-hint"
            >
              Tap a point to view project milestone
            </motion.p>
          )}
        </AnimatePresence>
      </div>

      <style>{`
        .pj-fullbleed {
          position: relative;
          width: 100%;
          color: var(--foreground);
          margin: clamp(1rem, 2.5vh, 2rem) 0 clamp(3.5rem, 6vh, 5rem);
          padding: 1.5rem 0 clamp(3.75rem, 6vh, 4.75rem);
        }

        .pj-horizon {
          position: relative;
          width: 100%;
          height: clamp(88px, 12vh, 120px);
        }

        .pj-svg {
          width: 100%;
          height: 100%;
          display: block;
          overflow: visible;
        }

        /* ── Box-Free Waypoints ── */
        .pj-waypoint {
          position: absolute;
          transform: translate(-50%, -50%);
          background: transparent;
          border: none;
          padding: 16px;
          cursor: pointer;
          display: flex;
          flex-direction: column;
          align-items: center;
          text-align: center;
          transition: opacity 0.25s ease;
          outline: none;
          -webkit-tap-highlight-color: transparent;
        }

        .pj-waypoint.is-dimmed {
          opacity: 0.35;
        }

        .pj-wp-year {
          position: absolute;
          bottom: calc(100% - 2px);
          left: 50%;
          transform: translateX(-50%);
          white-space: nowrap;
          display: inline-flex;
          align-items: center;
          gap: 0.3rem;
          font-family: var(--font-montserrat), sans-serif;
          font-size: 0.68rem;
          font-weight: 700;
          font-variant-numeric: tabular-nums;
          letter-spacing: 0.14em;
          text-transform: uppercase;
          color: var(--muted);
          transition: color 0.25s ease, transform 0.25s ease;
        }

        .pj-wp-count {
          opacity: 0.65;
          font-weight: 600;
        }

        .pj-waypoint.is-current .pj-wp-year {
          color: #0284c7;
        }

        .dark .pj-waypoint.is-current .pj-wp-year {
          color: #38bdf8;
        }

        .pj-waypoint.is-hovered .pj-wp-year,
        .pj-waypoint:focus-visible .pj-wp-year {
          color: var(--foreground);
          transform: translateX(-50%) translateY(-2px);
        }

        .pj-wp-dot-wrap {
          position: relative;
          width: 12px;
          height: 12px;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .pj-wp-dot {
          width: 9px;
          height: 9px;
          border-radius: 50%;
          background: var(--background);
          border: 2px solid var(--foreground);
          transition: transform 0.25s ease, border-color 0.25s ease, background 0.25s ease;
        }

        .pj-waypoint.is-current .pj-wp-dot {
          width: 11px;
          height: 11px;
          background: #38bdf8;
          border-color: #38bdf8;
          box-shadow: 0 0 14px rgba(56, 189, 248, 0.55);
        }

        .pj-waypoint.is-hovered .pj-wp-dot,
        .pj-waypoint.is-selected .pj-wp-dot,
        .pj-waypoint:focus-visible .pj-wp-dot {
          transform: scale(1.35);
          background: var(--foreground);
        }

        .pj-waypoint.is-current.is-hovered .pj-wp-dot,
        .pj-waypoint.is-current.is-selected .pj-wp-dot {
          background: #38bdf8;
        }

        .pj-wp-pulse {
          position: absolute;
          inset: -2px;
          border-radius: 50%;
          border: 1.5px solid #38bdf8;
          animation: pj-ring 2.6s cubic-bezier(0.22, 1, 0.36, 1) infinite;
        }

        @keyframes pj-ring {
          0% {
            transform: scale(1);
            opacity: 0.7;
          }
          100% {
            transform: scale(2.8);
            opacity: 0;
          }
        }

        .pj-wp-caption {
          position: absolute;
          top: calc(100% + 2px);
          left: 50%;
          transform: translateX(-50%);
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 0.18rem;
          width: max-content;
          max-width: 230px;
          transition: transform 0.25s ease;
        }

        .pj-waypoint.is-hovered .pj-wp-caption,
        .pj-waypoint:focus-visible .pj-wp-caption {
          transform: translateX(-50%) translateY(2px);
        }

        .pj-wp-title {
          position: relative;
          font-family: var(--font-montserrat), sans-serif;
          font-size: clamp(0.78rem, 0.92vw, 0.9rem);
          font-weight: 700;
          letter-spacing: -0.015em;
          color: var(--foreground);
          white-space: nowrap;
        }

        .pj-wp-title::after {
          content: "";
          position: absolute;
          left: 0;
          right: 0;
          bottom: -2px;
          height: 1px;
          background: currentColor;
          transform: scaleX(0);
          transform-origin: center;
          transition: transform 0.28s cubic-bezier(0.22, 1, 0.36, 1);
        }

        .pj-waypoint.is-hovered .pj-wp-title::after,
        .pj-waypoint:focus-visible .pj-wp-title::after {
          transform: scaleX(1);
        }

        .pj-wp-summary {
          font-size: clamp(0.68rem, 0.76vw, 0.75rem);
          font-weight: 500;
          color: var(--muted);
          white-space: nowrap;
          max-width: 230px;
          overflow: hidden;
          text-overflow: ellipsis;
        }

        /* ── Mobile Readout (hidden on desktop) ── */
        .pj-mobile-readout {
          display: none;
        }

        @media (max-width: 1024px) {
          .pj-wp-summary {
            max-width: 165px;
          }
        }

        @media (max-width: 768px) {
          .pj-fullbleed {
            margin: 0.5rem 0 2.5rem;
            padding: 0.5rem 0 0;
          }

          .pj-horizon {
            height: 70px;
          }

          .pj-waypoint.is-dimmed {
            opacity: 1;
          }

          .pj-wp-year,
          .pj-wp-caption {
            display: none;
          }

          .pj-mobile-readout {
            display: flex;
            justify-content: center;
            min-height: 68px;
            padding: 0.75rem 1.5rem 0;
          }

          .pj-mobile-hint {
            font-size: 0.7rem;
            letter-spacing: 0.08em;
            text-transform: uppercase;
            color: var(--muted);
            margin: 0.5rem 0 0;
            text-align: center;
          }

          .pj-mobile-detail {
            width: 100%;
            max-width: 340px;
            text-align: left;
            padding-top: 0.75rem;
            border-top: 1px solid var(--border);
            display: flex;
            flex-direction: column;
            gap: 0.2rem;
          }

          .pj-mobile-meta {
            display: flex;
            align-items: center;
            justify-content: space-between;
            gap: 0.75rem;
            margin-bottom: 0.15rem;
          }

          .pj-mobile-year {
            font-family: var(--font-montserrat), sans-serif;
            font-size: 0.68rem;
            font-weight: 700;
            font-variant-numeric: tabular-nums;
            letter-spacing: 0.1em;
            text-transform: uppercase;
            color: var(--muted);
          }

          .pj-mobile-year.is-current {
            color: #0284c7;
          }

          .dark .pj-mobile-year.is-current {
            color: #38bdf8;
          }

          .pj-mobile-jump {
            display: inline-flex;
            align-items: center;
            gap: 0.25rem;
            background: transparent;
            border: none;
            padding: 0;
            font-size: 0.7rem;
            font-weight: 600;
            letter-spacing: 0.06em;
            text-transform: uppercase;
            color: var(--foreground);
            cursor: pointer;
          }

          .pj-mobile-title {
            font-family: var(--font-montserrat), sans-serif;
            font-size: 0.94rem;
            font-weight: 700;
            color: var(--foreground);
            margin: 0;
          }

          .pj-mobile-summary {
            font-size: 0.78rem;
            color: var(--muted);
            margin: 0;
          }
        }
      `}</style>
    </motion.div>
  );
}
