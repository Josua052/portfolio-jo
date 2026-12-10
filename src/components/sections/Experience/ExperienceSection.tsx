"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowDown, Briefcase, MapPin, Calendar } from "lucide-react";

import experiencesData from "@/data/experiences.json";
import { Experience } from "@/types/experience";
import CareerJourneyTrack from "./CareerJourneyTrack";

const EXPERIENCES = experiencesData as Experience[];

/* ─────────────────────────────────────────────
   Intersection hook for scroll animations
───────────────────────────────────────────── */
function useInView(threshold = 0.25) {
  const ref = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true);
        }
      },
      { threshold },
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [threshold]);

  return { ref, inView };
}

/* ─────────────────────────────────────────────
   Cinematic Slide Component
───────────────────────────────────────────── */
function CinematicSlide({
  exp,
  index,
  slideId,
}: {
  exp: Experience;
  index: number;
  slideId: string;
}) {
  const { ref, inView } = useInView(0.25);

  const yearMatch = exp.period.match(/\d{4}/);
  const watermarkText = yearMatch
    ? yearMatch[0]
    : (index + 1).toString().padStart(2, "0");

  return (
    <div id={slideId} className="exp-slide" ref={ref}>
      {/* Giant Watermark Background */}
      <div className={`exp-watermark ${inView ? "in-view" : ""}`} aria-hidden>
        {watermarkText}
      </div>

      <div className="container-custom exp-slide-inner">
        {/* Left Side: Company & Meta */}
        <div className={`exp-slide-left ${inView ? "in-view" : ""}`}>
          <div className="exp-company-block">
            {exp.highlight && (
              <span className="exp-current-badge">
                <span className="exp-current-dot" />
                Current Role
              </span>
            )}
            <h2 className="exp-company-name">{exp.company}</h2>
            <div className="exp-meta">
              <span className="exp-meta-item">
                <Calendar size={15} className="exp-meta-icon" />
                {exp.period}
              </span>
              <span className="exp-meta-item">
                <MapPin size={15} className="exp-meta-icon" />
                {exp.location}
              </span>
            </div>
          </div>
        </div>

        {/* Right Side: Role, Points & Stack */}
        <div className={`exp-slide-right ${inView ? "in-view" : ""}`}>
          <div className="exp-role-block">
            <h3 className="exp-role-title">
              <Briefcase
                size={22}
                className={`exp-role-icon ${
                  exp.highlight ? "text-green-500" : "text-[var(--muted)]"
                }`}
              />
              <span>{exp.role}</span>
            </h3>

            <ul className="exp-points-list">
              {exp.points.map((pt, i) => (
                <li key={i} style={{ transitionDelay: `${i * 0.06 + 0.2}s` }}>
                  <span className="exp-point-arrow" aria-hidden>
                    →
                  </span>
                  <span>{pt}</span>
                </li>
              ))}
            </ul>

            <div className="exp-tags-cinematic">
              {exp.tags.map((t, i) => (
                <span key={t} style={{ transitionDelay: `${i * 0.03 + 0.35}s` }}>
                  {t}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ─────────────────────────────────────────────
   Section
───────────────────────────────────────────── */
export default function ExperienceSection() {
  const { ref: introRef, inView: introInView } = useInView(0.25);

  const scrollToExperience = (index: number) => {
    const target = document.getElementById(`exp-slide-${index}`);
    target?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <section className="exp-snap-container">
      {/* ── Slide 1: Intro Heading + Full-Bleed Career Journey ── */}
      <div className="exp-slide exp-slide-intro" ref={introRef}>
        <div className="container-custom exp-intro-container">
          <div className={`exp-intro-content ${introInView ? "in-view" : ""}`}>
            <p className="exp-eyebrow">/ experience</p>
            <h1 className="exp-heading">
              Professional
              <br />
              <span className="exp-heading-outline">Experience</span>
            </h1>
            <p className="exp-heading-sub">
              A journey through my professional growth, projects, and
              contributions in web development and design.
            </p>

            <div className="exp-scroll-indicator">
              <div className="exp-mouse">
                <div className="exp-wheel" />
              </div>
              <span>Scroll to explore</span>
              <ArrowDown size={16} className="exp-arrow-bounce" />
            </div>
          </div>
        </div>

        <CareerJourneyTrack
          experiences={EXPERIENCES}
          onSelectExperience={scrollToExperience}
        />
      </div>

      {/* ── Slides: Experiences ── */}
      {EXPERIENCES.map((exp, i) => (
        <CinematicSlide
          key={exp.company + i}
          exp={exp}
          index={i}
          slideId={`exp-slide-${i}`}
        />
      ))}

      <style>{`
        /* ── Container (exact visible viewport below 64px fixed navbar) ── */
        .exp-snap-container {
          height: calc(100vh - 64px);
          height: calc(100dvh - 64px);
          width: 100%;
          overflow-y: auto;
          scroll-snap-type: y proximity;
          scroll-behavior: smooth;
          background: var(--background);
          color: var(--foreground);
          scrollbar-width: none;
          -ms-overflow-style: none;
          position: relative;
          z-index: 20;
        }
        .exp-snap-container::-webkit-scrollbar {
          display: none;
        }

        /* ── Slides (never clip content vertically on compact laptops) ── */
        .exp-slide {
          min-height: 100%;
          width: 100%;
          scroll-snap-align: start;
          position: relative;
          display: flex;
          align-items: center;
          justify-content: center;
          overflow-x: clip;
          padding: clamp(1.75rem, 3.5vh, 3rem) 0 clamp(3.75rem, 6.5vh, 5rem);
        }

        /* ── Intro Slide ── */
        .exp-slide-intro {
          flex-direction: column;
          justify-content: center;
          background: radial-gradient(
            circle at bottom right,
            rgba(34, 197, 94, 0.05) 0%,
            transparent 50%
          );
          padding-bottom: clamp(1.5rem, 3vh, 2.5rem);
        }

        .exp-intro-container {
          width: fit-content;
          max-width: 100%;
          margin: 0 auto;
        }

        .exp-intro-content {
          display: flex;
          flex-direction: column;
          gap: clamp(1rem, 2vh, 1.5rem);
          opacity: 0;
          transform: translateY(32px);
          transition: opacity 0.8s cubic-bezier(0.2, 0.8, 0.2, 1),
            transform 0.8s cubic-bezier(0.2, 0.8, 0.2, 1);
        }
        .exp-intro-content.in-view {
          opacity: 1;
          transform: translateY(0);
        }

        .exp-eyebrow {
          font-size: 0.78rem;
          font-weight: 700;
          letter-spacing: 0.2em;
          text-transform: uppercase;
          color: var(--muted);
        }
        .exp-heading {
          font-family: var(--font-montserrat), Georgia, serif;
          font-size: clamp(2.2rem, 6vw, 5.25rem);
          font-weight: 800;
          letter-spacing: -0.04em;
          line-height: 0.95;
          color: var(--foreground);
          margin: 0;
        }
        .exp-heading-outline {
          -webkit-text-stroke: 2px var(--foreground);
          color: transparent;
        }
        .exp-heading-sub {
          max-width: 440px;
          font-size: clamp(0.88rem, 1.05vw, 1rem);
          line-height: 1.7;
          color: var(--muted);
          margin-top: 0.25rem;
        }

        .exp-scroll-indicator {
          margin-top: clamp(0.9rem, 2vh, 1.5rem);
          display: flex;
          align-items: center;
          gap: 0.85rem;
          font-family: var(--font-poppins), sans-serif;
          font-size: 0.76rem;
          letter-spacing: 0.1em;
          text-transform: uppercase;
          color: var(--muted);
        }
        .exp-mouse {
          width: 22px;
          height: 34px;
          border: 2px solid var(--muted);
          border-radius: 12px;
          position: relative;
        }
        .exp-wheel {
          width: 4px;
          height: 7px;
          background: var(--muted);
          border-radius: 2px;
          position: absolute;
          top: 6px;
          left: 50%;
          transform: translateX(-50%);
          animation: mouseWheel 2s infinite ease-in-out;
        }
        @keyframes mouseWheel {
          0% { top: 6px; opacity: 1; }
          50% { top: 15px; opacity: 0; }
          100% { top: 6px; opacity: 0; }
        }
        .exp-arrow-bounce {
          animation: bounce 2s infinite ease-in-out;
        }
        @keyframes bounce {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(5px); }
        }

        /* ── Cinematic Slide ── */
        .exp-watermark {
          position: absolute;
          top: 50%;
          left: 50%;
          transform: translate(-50%, -50%) scale(0.85);
          font-family: var(--font-montserrat), sans-serif;
          font-size: clamp(7rem, 28vw, 28rem);
          font-weight: 900;
          color: var(--foreground);
          opacity: 0;
          z-index: 0;
          pointer-events: none;
          transition: opacity 1s cubic-bezier(0.2, 0.8, 0.2, 1),
            transform 1s cubic-bezier(0.2, 0.8, 0.2, 1);
          white-space: nowrap;
          user-select: none;
        }
        .exp-watermark.in-view {
          opacity: 0.025;
          transform: translate(-50%, -50%) scale(1);
        }
        .dark .exp-watermark.in-view {
          opacity: 0.035;
        }

        .exp-slide-inner {
          position: relative;
          z-index: 10;
          display: flex;
          align-items: center;
          gap: clamp(2rem, 3.5vw, 3.75rem);
          width: 100%;
          max-width: 1280px;
          padding: 0 clamp(1.25rem, 3vw, 2.5rem);
        }

        /* Split Screen Left */
        .exp-slide-left {
          flex: 0.82;
          min-width: 0;
          display: flex;
          justify-content: flex-end;
          text-align: right;
          opacity: 0;
          transform: translateX(-32px);
          transition: opacity 0.7s cubic-bezier(0.2, 0.8, 0.2, 1) 0.1s,
            transform 0.7s cubic-bezier(0.2, 0.8, 0.2, 1) 0.1s;
        }
        .exp-slide-left.in-view {
          opacity: 1;
          transform: translateX(0);
        }

        .exp-company-block {
          max-width: 100%;
        }

        .exp-company-name {
          font-family: var(--font-montserrat), Georgia, serif;
          font-size: clamp(1.5rem, 2.9vw, 3.1rem);
          font-weight: 800;
          line-height: 1.12;
          letter-spacing: -0.03em;
          color: var(--foreground);
          margin: 0 0 clamp(0.65rem, 1.4vh, 1rem) 0;
        }
        .exp-meta {
          display: flex;
          flex-direction: column;
          gap: 0.4rem;
          align-items: flex-end;
        }
        .exp-meta-item {
          font-family: var(--font-poppins), sans-serif;
          font-size: clamp(0.82rem, 0.95vw, 0.95rem);
          color: var(--muted);
          display: inline-flex;
          align-items: center;
          gap: 0.45rem;
        }
        .exp-meta-icon {
          opacity: 0.7;
          flex-shrink: 0;
        }

        .exp-current-badge {
          display: inline-flex;
          align-items: center;
          gap: 0.45rem;
          padding: 0.32rem 0.85rem;
          border-radius: 999px;
          font-size: 0.68rem;
          font-weight: 700;
          letter-spacing: 0.1em;
          text-transform: uppercase;
          border: 1px solid rgba(34, 197, 94, 0.3);
          color: #22c55e;
          background: rgba(34, 197, 94, 0.06);
          margin-bottom: clamp(0.75rem, 1.6vh, 1.25rem);
        }
        .exp-current-dot {
          width: 7px;
          height: 7px;
          border-radius: 50%;
          background: #22c55e;
          box-shadow: 0 0 8px #22c55e;
          animation: pulse-glow 2s infinite;
        }
        @keyframes pulse-glow {
          0%, 100% { opacity: 1; transform: scale(1); }
          50% { opacity: 0.5; transform: scale(1.2); }
        }

        /* Split Screen Right */
        .exp-slide-right {
          flex: 1.38;
          min-width: 0;
          padding-left: clamp(2rem, 3.5vw, 3.5rem);
          border-left: 2px solid color-mix(in srgb, var(--border) 60%, transparent);
          opacity: 0;
          transform: translateX(32px);
          transition: opacity 0.7s cubic-bezier(0.2, 0.8, 0.2, 1) 0.15s,
            transform 0.7s cubic-bezier(0.2, 0.8, 0.2, 1) 0.15s;
        }
        .exp-slide-right.in-view {
          opacity: 1;
          transform: translateX(0);
        }

        .exp-role-title {
          display: flex;
          align-items: center;
          gap: 0.65rem;
          font-family: var(--font-montserrat), sans-serif;
          font-size: clamp(1.15rem, 1.9vw, 1.95rem);
          font-weight: 700;
          letter-spacing: -0.02em;
          color: var(--foreground);
          margin: 0 0 clamp(1rem, 2.2vh, 1.75rem) 0;
          line-height: 1.2;
        }
        .exp-role-icon {
          flex-shrink: 0;
        }

        .exp-points-list {
          list-style: none;
          padding: 0;
          margin: 0 0 clamp(1.15rem, 2.4vh, 2rem) 0;
          display: flex;
          flex-direction: column;
          gap: clamp(0.55rem, 1.2vh, 1rem);
        }
        .exp-points-list li {
          display: flex;
          gap: 0.85rem;
          align-items: flex-start;
          font-size: clamp(0.84rem, 0.96vw, 0.96rem);
          line-height: 1.55;
          color: var(--muted);
          opacity: 0;
          transform: translateY(10px);
          transition: opacity 0.45s ease, transform 0.45s ease;
        }
        .exp-slide-right.in-view .exp-points-list li {
          opacity: 1;
          transform: translateY(0);
        }
        .exp-point-arrow {
          color: #22c55e;
          font-weight: 700;
          font-size: 1rem;
          line-height: 1.5;
          flex-shrink: 0;
        }

        .exp-tags-cinematic {
          display: flex;
          flex-wrap: wrap;
          gap: 0.45rem;
        }
        .exp-tags-cinematic span {
          padding: 0.34rem 0.78rem;
          border-radius: 999px;
          background: color-mix(in srgb, var(--foreground) 5%, transparent);
          color: var(--foreground);
          font-family: var(--font-poppins), sans-serif;
          font-size: clamp(0.68rem, 0.76vw, 0.76rem);
          font-weight: 600;
          letter-spacing: 0.03em;
          border: 1px solid color-mix(in srgb, var(--border) 70%, transparent);
          opacity: 0;
          transform: scale(0.94);
          transition: opacity 0.35s ease, transform 0.35s ease,
            border-color 0.2s ease;
        }
        .exp-slide-right.in-view .exp-tags-cinematic span {
          opacity: 1;
          transform: scale(1);
        }

        /* ── Compact-Height Laptops (e.g. 1366x768, 1280x720 at 100% zoom) ── */
        @media (max-height: 760px) and (min-width: 1024px) {
          .exp-slide {
            padding: 1.25rem 0 3.25rem;
          }
          .exp-intro-content {
            gap: 0.75rem;
          }
          .exp-heading {
            font-size: clamp(2rem, 4.4vw, 3.6rem);
          }
          .exp-scroll-indicator {
            margin-top: 0.5rem;
          }
          .exp-company-name {
            font-size: clamp(1.4rem, 2.4vw, 2.35rem);
          }
          .exp-role-title {
            font-size: clamp(1.1rem, 1.6vw, 1.55rem);
            margin-bottom: 0.85rem;
          }
          .exp-points-list {
            gap: 0.48rem;
            margin-bottom: 1rem;
          }
          .exp-points-list li {
            font-size: 0.84rem;
            line-height: 1.48;
          }
          .exp-tags-cinematic {
            gap: 0.38rem;
          }
          .exp-tags-cinematic span {
            padding: 0.26rem 0.68rem;
            font-size: 0.68rem;
          }
        }

        /* ── Responsive Tablet & Mobile ── */
        @media (max-width: 1023px) {
          .exp-slide-inner {
            flex-direction: column;
            text-align: left;
            gap: 1.75rem;
            justify-content: center;
          }

          .exp-slide-left {
            flex: none;
            text-align: left;
            justify-content: flex-start;
            width: 100%;
            transform: translateY(-20px);
          }
          .exp-slide-left.in-view {
            transform: translateY(0);
          }
          .exp-meta {
            align-items: flex-start;
          }

          .exp-slide-right {
            flex: none;
            padding-left: 0;
            border-left: none;
            border-top: 1px solid color-mix(in srgb, var(--border) 60%, transparent);
            padding-top: 1.5rem;
            width: 100%;
            transform: translateY(20px);
          }
          .exp-slide-right.in-view {
            transform: translateY(0);
          }

          .exp-points-list li {
            font-size: 0.86rem;
            gap: 0.75rem;
          }
          .exp-heading-sub {
            font-size: 0.88rem;
          }
        }
      `}</style>
    </section>
  );
}
