"use client";

import { useMemo, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowDown } from "lucide-react";
import type { Experience } from "@/types/experience";

type CareerJourneyTrackProps = {
  experiences: Experience[];
  onSelectExperience: (index: number) => void;
};

type Waypoint = {
  exp: Experience;
  originalIndex: number;
  year: string;
  shortCompany: string;
  x: number;
  y: number;
  leftPct: number;
  topPct: number;
};

const SVG_WIDTH = 1440;
const SVG_HEIGHT = 120;
const EASE_OUT = [0.22, 1, 0.36, 1] as const;

function shortenCompany(name: string): string {
  return name.replace(/\s*\([^)]*\)\s*/g, " ").trim();
}

export default function CareerJourneyTrack({
  experiences,
  onSelectExperience,
}: CareerJourneyTrackProps) {
  const prefersReducedMotion = useReducedMotion();
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const [selectedMobileIdx, setSelectedMobileIdx] = useState<number | null>(null);

  const { waypoints, routePath, echoPath } = useMemo(() => {
    const chronological = [...experiences]
      .map((exp, originalIndex) => ({ exp, originalIndex }))
      .reverse();

    const count = chronological.length;
    const startPct = count <= 1 ? 0.5 : 0.2;
    const endPct = count <= 1 ? 0.5 : 0.8;

    const pts: Waypoint[] = chronological.map(({ exp, originalIndex }, i) => {
      const t = count <= 1 ? 0.5 : i / (count - 1);
      const pct = startPct + t * (endPct - startPct);
      const x = pct * SVG_WIDTH;
      const y = 84 - t * 48 + Math.sin(t * Math.PI) * 9;
      const yearMatch = exp.period.match(/\d{4}/);
      const year = yearMatch ? yearMatch[0] : String(i + 1).padStart(2, "0");

      return {
        exp,
        originalIndex,
        year,
        shortCompany: shortenCompany(exp.company),
        x,
        y,
        leftPct: pct * 100,
        topPct: (y / SVG_HEIGHT) * 100,
      };
    });

    if (pts.length === 0) {
      return { waypoints: [], routePath: "", echoPath: "" };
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
      waypoints: pts,
      routePath: buildSpline(0),
      echoPath: buildSpline(14),
    };
  }, [experiences]);

  if (waypoints.length === 0) return null;

  const activeMobileWaypoint =
    selectedMobileIdx !== null ? waypoints[selectedMobileIdx] : null;

  const handleWaypointClick = (wp: Waypoint, idx: number) => {
    const isMobile =
      typeof window !== "undefined" &&
      window.matchMedia("(max-width: 768px)").matches;

    if (isMobile) {
      setSelectedMobileIdx((prev) => (prev === idx ? null : idx));
      return;
    }

    onSelectExperience(wp.originalIndex);
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.7, delay: 0.25, ease: EASE_OUT }}
      className="cj-fullbleed"
      aria-label="Career journey timeline"
    >
      {/* Edge-to-Edge Topographic Route Canvas */}
      <div className="cj-horizon">
        <svg
          viewBox={`0 0 ${SVG_WIDTH} ${SVG_HEIGHT}`}
          preserveAspectRatio="none"
          className="cj-svg"
          aria-hidden
        >
          <defs>
            <linearGradient id="cj-line-grad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="currentColor" stopOpacity="0" />
              <stop offset="14%" stopColor="currentColor" stopOpacity="0.22" />
              <stop offset="55%" stopColor="currentColor" stopOpacity="0.45" />
              <stop offset="80%" stopColor="#22c55e" stopOpacity="0.95" />
              <stop offset="100%" stopColor="#22c55e" stopOpacity="0" />
            </linearGradient>

            <linearGradient id="cj-echo-grad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="currentColor" stopOpacity="0" />
              <stop offset="30%" stopColor="currentColor" stopOpacity="0.09" />
              <stop offset="75%" stopColor="#22c55e" stopOpacity="0.14" />
              <stop offset="100%" stopColor="#22c55e" stopOpacity="0" />
            </linearGradient>

            <linearGradient id="cj-trail-grad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#22c55e" stopOpacity="0" />
              <stop offset="70%" stopColor="#22c55e" stopOpacity="0.7" />
              <stop offset="100%" stopColor="#22c55e" stopOpacity="1" />
            </linearGradient>
          </defs>

          {/* Subtle harmonic echo contour */}
          <motion.path
            d={echoPath}
            fill="none"
            stroke="url(#cj-echo-grad)"
            strokeWidth="1.25"
            strokeDasharray="3 7"
            vectorEffect="non-scaling-stroke"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1.2, delay: 0.5 }}
          />

          {/* Primary full-bleed career horizon curve */}
          <motion.path
            d={routePath}
            fill="none"
            stroke="url(#cj-line-grad)"
            strokeWidth="1.75"
            strokeLinecap="round"
            vectorEffect="non-scaling-stroke"
            initial={prefersReducedMotion ? { pathLength: 1 } : { pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 1.4, delay: 0.25, ease: EASE_OUT }}
          />

          {/* Flowing light wake along the route */}
          {!prefersReducedMotion && (
            <motion.path
              d={routePath}
              fill="none"
              stroke="url(#cj-trail-grad)"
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
                delay: 1.1,
                repeat: Infinity,
                ease: "linear",
              }}
            />
          )}

          {/* Minimalist directional compass-arrow gliding along the curve */}
          {!prefersReducedMotion && (
            <g className="cj-vessel">
              <polygon points="-6,-3.2 7,0 -6,3.2 -3,0" fill="#22c55e" />
              <animateMotion
                dur="8.5s"
                begin="1.1s"
                repeatCount="indefinite"
                rotate="auto"
                path={routePath}
              />
              <animate
                attributeName="opacity"
                values="0;1;1;0"
                keyTimes="0;0.08;0.9;1"
                dur="8.5s"
                begin="1.1s"
                repeatCount="indefinite"
              />
            </g>
          )}
        </svg>

        {/* Box-Free Editorial Waypoints Anchored Directly on the Line */}
        {waypoints.map((wp, idx) => {
          const isCurrent = wp.exp.highlight;
          const isHovered = hoveredIdx === idx;
          const isSelectedMobile = selectedMobileIdx === idx;
          const isDimmed = hoveredIdx !== null && hoveredIdx !== idx;

          return (
            <button
              key={wp.exp.company + idx}
              type="button"
              onClick={() => handleWaypointClick(wp, idx)}
              onMouseEnter={() => setHoveredIdx(idx)}
              onMouseLeave={() => setHoveredIdx(null)}
              onFocus={() => setHoveredIdx(idx)}
              onBlur={() => setHoveredIdx(null)}
              aria-label={`${wp.year}: ${wp.shortCompany} — ${wp.exp.role}`}
              aria-pressed={isSelectedMobile}
              className={`cj-waypoint ${isCurrent ? "is-current" : ""} ${
                isHovered ? "is-hovered" : ""
              } ${isSelectedMobile ? "is-selected" : ""} ${
                isDimmed ? "is-dimmed" : ""
              }`}
              style={{
                left: `${wp.leftPct}%`,
                top: `${wp.topPct}%`,
              }}
            >
              {/* Year floating above the line (desktop) */}
              <span className="cj-wp-year">
                {wp.year}
                {isCurrent ? " · NOW" : ""}
              </span>

              {/* Exact node sitting directly on the curve */}
              <span className="cj-wp-dot-wrap" aria-hidden>
                {isCurrent && !prefersReducedMotion && (
                  <span className="cj-wp-pulse" />
                )}
                <span className="cj-wp-dot" />
              </span>

              {/* Pure unboxed typography below the line (desktop) */}
              <span className="cj-wp-caption">
                <span className="cj-wp-company">{wp.shortCompany}</span>
                <span className="cj-wp-role">{wp.exp.role}</span>
              </span>
            </button>
          );
        })}
      </div>

      {/* Mobile Tap-to-Reveal Detail Readout (only appears after tapping a dot) */}
      <div className="cj-mobile-readout">
        <AnimatePresence mode="wait">
          {activeMobileWaypoint ? (
            <motion.div
              key={activeMobileWaypoint.exp.company}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.24, ease: EASE_OUT }}
              className="cj-mobile-detail"
            >
              <div className="cj-mobile-meta">
                <span
                  className={`cj-mobile-year ${
                    activeMobileWaypoint.exp.highlight ? "is-current" : ""
                  }`}
                >
                  {activeMobileWaypoint.exp.period}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    onSelectExperience(activeMobileWaypoint.originalIndex)
                  }
                  className="cj-mobile-jump"
                >
                  Detail
                  <ArrowDown size={12} />
                </button>
              </div>
              <p className="cj-mobile-company">
                {activeMobileWaypoint.shortCompany}
              </p>
              <p className="cj-mobile-role">
                {activeMobileWaypoint.exp.role}
              </p>
            </motion.div>
          ) : (
            <motion.p
              key="hint"
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.55 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="cj-mobile-hint"
            >
              Tap a point to view milestone
            </motion.p>
          )}
        </AnimatePresence>
      </div>

      <style>{`
        .cj-fullbleed {
          position: relative;
          width: 100%;
          color: var(--foreground);
          margin-top: clamp(1.25rem, 3.5vh, 3rem);
          padding-bottom: clamp(4.5rem, 7.5vh, 5.75rem);
        }

        .cj-horizon {
          position: relative;
          width: 100%;
          height: clamp(92px, 12.5vh, 124px);
        }

        .cj-svg {
          width: 100%;
          height: 100%;
          display: block;
          overflow: visible;
        }

        /* ── Box-Free Floating Waypoints ── */
        .cj-waypoint {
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

        .cj-waypoint.is-dimmed {
          opacity: 0.35;
        }

        /* Year sits cleanly above the dot */
        .cj-wp-year {
          position: absolute;
          bottom: calc(100% - 2px);
          left: 50%;
          transform: translateX(-50%);
          white-space: nowrap;
          font-family: var(--font-montserrat), sans-serif;
          font-size: 0.68rem;
          font-weight: 700;
          font-variant-numeric: tabular-nums;
          letter-spacing: 0.14em;
          text-transform: uppercase;
          color: var(--muted);
          transition: color 0.25s ease, transform 0.25s ease;
        }

        .cj-waypoint.is-current .cj-wp-year {
          color: #16a34a;
        }

        .cj-waypoint.is-hovered .cj-wp-year,
        .cj-waypoint:focus-visible .cj-wp-year {
          color: var(--foreground);
          transform: translateX(-50%) translateY(-2px);
        }

        /* Crisp dot centered on the curve */
        .cj-wp-dot-wrap {
          position: relative;
          width: 12px;
          height: 12px;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .cj-wp-dot {
          width: 9px;
          height: 9px;
          border-radius: 50%;
          background: var(--background);
          border: 2px solid var(--foreground);
          transition: transform 0.25s ease, border-color 0.25s ease, background 0.25s ease;
        }

        .cj-waypoint.is-current .cj-wp-dot {
          width: 11px;
          height: 11px;
          background: #22c55e;
          border-color: #22c55e;
          box-shadow: 0 0 14px rgba(34, 197, 94, 0.55);
        }

        .cj-waypoint.is-hovered .cj-wp-dot,
        .cj-waypoint.is-selected .cj-wp-dot,
        .cj-waypoint:focus-visible .cj-wp-dot {
          transform: scale(1.35);
          background: var(--foreground);
        }

        .cj-waypoint.is-current.is-hovered .cj-wp-dot,
        .cj-waypoint.is-current.is-selected .cj-wp-dot {
          background: #22c55e;
        }

        .cj-wp-pulse {
          position: absolute;
          inset: -2px;
          border-radius: 50%;
          border: 1.5px solid #22c55e;
          animation: cj-ring 2.6s cubic-bezier(0.22, 1, 0.36, 1) infinite;
        }

        @keyframes cj-ring {
          0% {
            transform: scale(1);
            opacity: 0.7;
          }
          100% {
            transform: scale(2.8);
            opacity: 0;
          }
        }

        /* Unboxed editorial caption below the dot */
        .cj-wp-caption {
          position: absolute;
          top: calc(100% + 2px);
          left: 50%;
          transform: translateX(-50%);
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 0.18rem;
          width: max-content;
          max-width: 240px;
          transition: transform 0.25s ease;
        }

        .cj-waypoint.is-hovered .cj-wp-caption,
        .cj-waypoint:focus-visible .cj-wp-caption {
          transform: translateX(-50%) translateY(2px);
        }

        .cj-wp-company {
          position: relative;
          font-family: var(--font-montserrat), sans-serif;
          font-size: clamp(0.8rem, 0.95vw, 0.92rem);
          font-weight: 700;
          letter-spacing: -0.015em;
          color: var(--foreground);
          white-space: nowrap;
        }

        .cj-wp-company::after {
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

        .cj-waypoint.is-hovered .cj-wp-company::after,
        .cj-waypoint:focus-visible .cj-wp-company::after {
          transform: scaleX(1);
        }

        .cj-wp-role {
          font-size: clamp(0.7rem, 0.8vw, 0.78rem);
          font-weight: 500;
          color: var(--muted);
          white-space: nowrap;
        }

        /* ── Mobile Readout (hidden on desktop) ── */
        .cj-mobile-readout {
          display: none;
        }

        @media (max-height: 760px) and (min-width: 1024px) {
          .cj-fullbleed {
            margin-top: 1rem;
            padding-bottom: 3.75rem;
          }
          .cj-horizon {
            height: 82px;
          }
          .cj-wp-caption {
            top: calc(100% - 2px);
          }
          .cj-wp-year {
            bottom: calc(100% - 4px);
          }
        }

        @media (max-width: 768px) {
          .cj-fullbleed {
            margin-top: 2rem;
            padding-bottom: 4.5rem;
          }

          .cj-horizon {
            height: 72px;
          }

          .cj-waypoint.is-dimmed {
            opacity: 1;
          }

          .cj-wp-year,
          .cj-wp-caption {
            display: none;
          }

          .cj-mobile-readout {
            display: flex;
            justify-content: center;
            min-height: 68px;
            padding: 0.75rem 1.5rem 0;
          }

          .cj-mobile-hint {
            font-size: 0.72rem;
            letter-spacing: 0.08em;
            text-transform: uppercase;
            color: var(--muted);
            margin: 0.5rem 0 0;
            text-align: center;
          }

          .cj-mobile-detail {
            width: 100%;
            max-width: 340px;
            text-align: left;
            padding-top: 0.75rem;
            border-top: 1px solid var(--border);
            display: flex;
            flex-direction: column;
            gap: 0.2rem;
          }

          .cj-mobile-meta {
            display: flex;
            align-items: center;
            justify-content: space-between;
            gap: 0.75rem;
            margin-bottom: 0.15rem;
          }

          .cj-mobile-year {
            font-family: var(--font-montserrat), sans-serif;
            font-size: 0.68rem;
            font-weight: 700;
            font-variant-numeric: tabular-nums;
            letter-spacing: 0.1em;
            text-transform: uppercase;
            color: var(--muted);
          }

          .cj-mobile-year.is-current {
            color: #16a34a;
          }

          .cj-mobile-jump {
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

          .cj-mobile-company {
            font-family: var(--font-montserrat), sans-serif;
            font-size: 0.95rem;
            font-weight: 700;
            color: var(--foreground);
            margin: 0;
          }

          .cj-mobile-role {
            font-size: 0.8rem;
            color: var(--muted);
            margin: 0;
          }
        }
      `}</style>
    </motion.div>
  );
}
