"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Pause, Play } from "lucide-react";
import { IconQuote } from "@tabler/icons-react";
import { gdriveProxyUrl } from "@/lib/gdrive";

/* ─────────────────────────────────────────────
   Intro Reel Data & Timing
───────────────────────────────────────────── */
const SCENE_DURATION_MS = 6000;
const RING_RADIUS = 13;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;
const EASE_CINEMA = [0.22, 1, 0.36, 1] as const;

const SKILLS = [
  { name: "React.js", color: "#0ea5e9" },
  { name: "Next.js", color: "var(--foreground)" },
  { name: "TypeScript", color: "#3178C6" },
  { name: "Golang", color: "#00ADD8" },
  { name: "Tailwind", color: "#06B6D4" },
  { name: "Flutter", color: "#54C5F8" },
  { name: "Figma", color: "#F24E1E" },
  { name: "Elastic", color: "#00BFB3" },
];

type ReelChapter = {
  id: string;
  num: string;
  label: string;
  cue: string;
  photoId: string;
  /** Posisi crop gambar background (object-position), misal "center 35%" atau "50% 65%". */
  photoPosition: string;
  camera: { scale: number; x: number; y: number };
};

const CHAPTERS: ReelChapter[] = [
  {
    id: "bg",
    num: "01",
    label: "Background",
    cue: "00:00",
    photoId: "1IkFybzJapMgsV8TG4sAcBuu_WGcgnwZM",
    photoPosition: "center 50%",
    camera: { scale: 1.0, x: 0, y: 0 },
  },
  {
    id: "exp",
    num: "02",
    label: "Expertise",
    cue: "00:06",
    photoId: "1XAGEC4_5Cv5793ZFgrtNb7Zj5QmCkocr",
    photoPosition: "center 50%",
    camera: { scale: 1.05, x: -8, y: 4 },
  },
  {
    id: "beyond",
    num: "03",
    label: "Beyond",
    cue: "00:12",
    photoId: "1x8oRATWzzLXh6zeOBRtvHxFyj9pF4Bta",
    photoPosition: "center 50%",
    camera: { scale: 1.02, x: 8, y: 2 },
  },
  {
    id: "tech",
    num: "04",
    label: "Tech & Tools",
    cue: "00:18",
    photoId: "13aVvZ397mCf5V2G4SCeHLAS3RTcs4GIq",
    photoPosition: "center 50%",
    camera: { scale: 1.06, x: -4, y: 6 },
  },
];

function formatTimecode(totalSeconds: number): string {
  const clamped = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(clamped / 60);
  const secs = clamped % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

export function AboutContent() {
  const prefersReducedMotion = useReducedMotion();
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [elapsedSec, setElapsedSec] = useState(0);

  const activeIndexRef = useRef(0);
  const elapsedRef = useRef(0);
  const lastSecRef = useRef(0);
  const ringRefs = useRef<(SVGCircleElement | null)[]>([]);

  const effectivePlaying = isPlaying && !prefersReducedMotion;

  // Smooth 60fps radial SVG sweep without 60fps React re-renders
  useEffect(() => {
    if (!effectivePlaying) return;

    let rafId = 0;
    let lastTick = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(now - lastTick, 100);
      lastTick = now;

      elapsedRef.current += dt;

      if (elapsedRef.current >= SCENE_DURATION_MS) {
        elapsedRef.current = 0;
        const next = (activeIndexRef.current + 1) % CHAPTERS.length;
        activeIndexRef.current = next;

        ringRefs.current.forEach((circle, i) => {
          if (!circle) return;
          circle.style.strokeDashoffset =
            i < next ? "0" : String(RING_CIRCUMFERENCE);
        });

        setActiveIndex(next);
      } else {
        const ratio = Math.min(1, elapsedRef.current / SCENE_DURATION_MS);
        const activeRing = ringRefs.current[activeIndexRef.current];
        if (activeRing) {
          activeRing.style.strokeDashoffset = String(
            RING_CIRCUMFERENCE * (1 - ratio),
          );
        }
      }

      const sec = Math.floor(
        (activeIndexRef.current * SCENE_DURATION_MS + elapsedRef.current) /
          1000,
      );
      if (sec !== lastSecRef.current) {
        lastSecRef.current = sec;
        setElapsedSec(sec);
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [effectivePlaying]);

  const selectChapter = (idx: number) => {
    const normalized = (idx + CHAPTERS.length) % CHAPTERS.length;
    activeIndexRef.current = normalized;
    elapsedRef.current = 0;
    const nextSec = Math.floor((normalized * SCENE_DURATION_MS) / 1000);
    lastSecRef.current = nextSec;

    ringRefs.current.forEach((circle, i) => {
      if (!circle) return;
      circle.style.strokeDashoffset =
        i < normalized ? "0" : String(RING_CIRCUMFERENCE);
    });

    setActiveIndex(normalized);
    setElapsedSec(nextSec);
  };

  const currentChapter = CHAPTERS[activeIndex];
  const totalSec = (CHAPTERS.length * SCENE_DURATION_MS) / 1000;

  return (
    <section className="about-editorial-section">
      {/* ── 1. Soft Documentary B-Roll Memory Backdrop (Ken Burns) ── */}
      <div className="about-broll-backdrop" aria-hidden="true">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentChapter.photoId}
            className="about-broll-frame"
            initial={{ opacity: 0, scale: 1.07 }}
            animate={{
              opacity: 1,
              scale: prefersReducedMotion ? 1 : 1.0,
            }}
            exit={{ opacity: 0, scale: 1.03 }}
            transition={{ duration: 1.4, ease: EASE_CINEMA }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={gdriveProxyUrl(currentChapter.photoId)}
              alt=""
              className="about-broll-img"
              style={{ objectPosition: currentChapter.photoPosition }}
              loading="eager"
            />
          </motion.div>
        </AnimatePresence>
        <div className="about-broll-veil" />
      </div>

      {/* Smooth bottom gradient to fade portrait edges into the page */}
      <div className="about-bottom-smooth-gradient" aria-hidden="true" />

      <div className="container-custom about-content-relative">
        <div className="about-grid-editorial">
          {/* ── 2. LEFT: Name & Quote (Open Editorial Canvas) ── */}
          <motion.div
            className="about-col-left"
            initial={{ opacity: 0, x: -32 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.75, ease: EASE_CINEMA }}
          >
            <div className="about-name-block">
              <div className="about-eyebrow-wrap">
                <span className="about-eyebrow-line" />
                <p className="about-eyebrow">Introduction</p>
                <span className="about-live-timecode" aria-live="off">
                  {formatTimecode(elapsedSec)} / {formatTimecode(totalSec)}
                </span>
              </div>

              <h1 className="about-name-huge">
                Josua
                <span className="about-name-serif">Ronaldo</span>
                Pandiangan
              </h1>

              <div className="about-quote-minimal">
                <IconQuote className="quote-icon-minimal" stroke={1.5} />
                <p>
                  Frontend Engineer from the land of Batak where we code as hard
                  as we talk, and ship digital solutions faster than we finish a
                  plate of <em>saksang</em>.
                </p>
              </div>
            </div>
          </motion.div>

          {/* ── 3. CENTER: Profile Cutout with Subtle Cinema Camera Cuts ── */}
          <div className="about-col-center">
            <motion.div
              className="about-cutout-wrapper"
              initial={{ y: 80, opacity: 0 }}
              whileInView={{ y: 0, opacity: 1 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.9, ease: EASE_CINEMA }}
            >
              <motion.div
                className="about-camera-rig"
                animate={
                  prefersReducedMotion
                    ? undefined
                    : {
                        scale: currentChapter.camera.scale,
                        x: currentChapter.camera.x,
                        y: currentChapter.camera.y,
                      }
                }
                transition={{ duration: 0.95, ease: EASE_CINEMA }}
              >
                <Image
                  src="/images/dashboard/me.png"
                  alt="Josua Ronaldo Pandiangan"
                  width={700}
                  height={900}
                  className="about-cutout-img"
                  priority
                  style={{ width: "auto", height: "auto" }}
                />
              </motion.div>
            </motion.div>
          </div>

          {/* ── 4. RIGHT: Unboxed Documentary Narrative & Orbital Chapter Dial ── */}
          <motion.div
            className="about-col-right"
            initial={{ opacity: 0, x: 28 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.75, delay: 0.15, ease: EASE_CINEMA }}
          >
            <div className="about-reel-narrative">
              {/* Creative Orbital Radial Chapter Dial + Play/Pause Control */}
              <div
                className="about-orbital-bar"
                role="tablist"
                aria-label="Introduction chapters"
              >
                <button
                  type="button"
                  onClick={() => setIsPlaying((p) => !p)}
                  className="about-play-dial"
                  aria-label={effectivePlaying ? "Pause intro reel" : "Play intro reel"}
                  title={effectivePlaying ? "Pause" : "Play"}
                >
                  {effectivePlaying ? <Pause size={13} /> : <Play size={13} />}
                </button>

                <span className="about-dial-sep" aria-hidden />

                <div className="about-dial-list">
                  {CHAPTERS.map((chapter, idx) => {
                    const isCurrent = idx === activeIndex;
                    const isPast = idx < activeIndex;

                    return (
                      <button
                        key={chapter.id}
                        type="button"
                        role="tab"
                        aria-selected={isCurrent}
                        onClick={() => selectChapter(idx)}
                        className={`about-dial-node ${isCurrent ? "is-active" : ""}`}
                      >
                        <span className="about-ring-wrap" aria-hidden>
                          <svg
                            viewBox="0 0 32 32"
                            className="about-ring-svg"
                          >
                            <circle
                              cx="16"
                              cy="16"
                              r={RING_RADIUS}
                              className="about-ring-track"
                            />
                            <circle
                              ref={(el) => {
                                ringRefs.current[idx] = el;
                              }}
                              cx="16"
                              cy="16"
                              r={RING_RADIUS}
                              className="about-ring-progress"
                              strokeDasharray={RING_CIRCUMFERENCE}
                              style={
                                isCurrent
                                  ? undefined
                                  : {
                                      strokeDashoffset: isPast
                                        ? 0
                                        : RING_CIRCUMFERENCE,
                                    }
                              }
                            />
                          </svg>
                          <span className="about-ring-num">{chapter.num}</span>
                        </span>

                        {/* Smoothly expands to show active chapter title */}
                        <AnimatePresence initial={false}>
                          {isCurrent && (
                            <motion.span
                              key={chapter.id + "-label"}
                              initial={{ opacity: 0, width: 0 }}
                              animate={{ opacity: 1, width: "auto" }}
                              exit={{ opacity: 0, width: 0 }}
                              transition={{ duration: 0.35, ease: EASE_CINEMA }}
                              className="about-dial-label"
                            >
                              {chapter.label}
                            </motion.span>
                          )}
                        </AnimatePresence>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Active Scene Caption / Script (Open Typography, No Box) */}
              <div className="about-script-stage">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={currentChapter.id}
                    initial={{ opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.45, ease: EASE_CINEMA }}
                    className="about-script-body"
                  >
                    <div className="about-script-cue">
                      <span>Scene {currentChapter.num}</span>
                      <span aria-hidden>·</span>
                      <span>{currentChapter.cue}</span>
                    </div>

                    {currentChapter.id === "bg" && (
                      <div className="about-script-paragraphs">
                        <p>
                          Frontend Engineer &amp; IT Application Support
                          experienced in building user-focused web apps and
                          supporting enterprise operations across{" "}
                          <strong>PT ANTAM (Persero) Tbk.</strong>,{" "}
                          <strong>PT Global Service Indonesia</strong>, and{" "}
                          <strong>Apple Developer Academy</strong>.
                        </p>
                        <p>
                          Beyond writing production-ready code, I bridge
                          technical execution and business strategy translating
                          complex requirements into clear digital solutions that
                          deliver tangible outcomes.
                        </p>
                      </div>
                    )}

                    {currentChapter.id === "exp" && (
                      <p className="about-script-lead">
                        Specializing in{" "}
                        <strong>React.js, Next.js, Golang, Flutter &amp; Figma</strong>.
                        Bridging design and engineering to deliver experiences
                        that are fast, structured, and built to last.
                      </p>
                    )}

                    {currentChapter.id === "beyond" && (
                      <p className="about-script-lead">
                        Fueled by football, emerging tech, and side projects.
                        Firm believer that the best code hits differently when
                        there is soul behind it.
                      </p>
                    )}

                    {currentChapter.id === "tech" && (
                      <div className="unboxed-skills-list">
                        {SKILLS.map((sk) => (
                          <span key={sk.name} className="unboxed-skill-tag">
                            <span
                              className="unboxed-skill-dot"
                              style={{ background: sk.color }}
                            />
                            {sk.name}
                          </span>
                        ))}
                      </div>
                    )}
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>
          </motion.div>
        </div>
      </div>

      <style>{`
        /* ── Base Open Canvas Section (No Boxes) ── */
        .about-editorial-section {
          position: relative;
          width: 100%;
          background: var(--background);
          color: var(--foreground);
          overflow: hidden;
          padding: 5.5rem 0 11rem;
          display: flex;
          flex-direction: column;
        }

        /* ── Subtle Documentary B-Roll Memory Backdrop ── */
        .about-broll-backdrop {
          position: absolute;
          inset: 0;
          z-index: 0;
          pointer-events: none;
          overflow: hidden;
        }

        .about-broll-frame {
          position: absolute;
          inset: 0;
          opacity: 0.14;
          filter: saturate(0.7);
        }

        .dark .about-broll-frame {
          opacity: 0.16;
        }

        .about-broll-img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          object-position: center;
          display: block;
        }

        .about-broll-veil {
          position: absolute;
          inset: 0;
          background: radial-gradient(
            ellipse 70% 70% at 50% 45%,
            color-mix(in srgb, var(--background) 62%, transparent) 0%,
            var(--background) 100%
          );
        }

        /* ── Smooth Bottom Gradient for Portrait Fade ── */
        .about-bottom-smooth-gradient {
          position: absolute;
          bottom: 0;
          left: 0;
          width: 100%;
          height: 320px;
          background: linear-gradient(
            to top,
            var(--background) 0%,
            color-mix(in srgb, var(--background) 82%, transparent) 30%,
            transparent 100%
          );
          z-index: 20;
          pointer-events: none;
        }

        /* ── Content Layout (Original 3-Column Open Composition) ── */
        .about-content-relative {
          position: relative;
          z-index: 10;
          width: 100%;
          max-width: 1350px;
          margin: 0 auto;
          padding: 0 2rem;
        }

        .about-grid-editorial {
          display: grid;
          grid-template-columns: minmax(0, 1fr) 460px minmax(0, 1fr);
          align-items: center;
          gap: 3rem;
          min-height: 540px;
        }

        /* ── LEFT: Name & Quote ── */
        .about-col-left {
          display: flex;
          flex-direction: column;
          justify-content: center;
          justify-self: start;
          max-width: 440px;
        }

        .about-name-block {
          display: flex;
          flex-direction: column;
          gap: 1.5rem;
        }

        .about-eyebrow-wrap {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          flex-wrap: wrap;
        }

        .about-eyebrow-line {
          width: 36px;
          height: 1.5px;
          background: var(--foreground);
        }

        .about-eyebrow {
          font-family: var(--font-poppins), sans-serif;
          font-size: 0.75rem;
          font-weight: 700;
          letter-spacing: 0.2em;
          text-transform: uppercase;
          color: var(--foreground);
          margin: 0;
        }

        .about-live-timecode {
          font-family: var(--font-montserrat), sans-serif;
          font-size: 0.7rem;
          font-weight: 600;
          font-variant-numeric: tabular-nums;
          letter-spacing: 0.08em;
          color: var(--muted);
          margin-left: auto;
        }

        .about-name-huge {
          font-family: var(--font-montserrat), Georgia, serif;
          font-size: clamp(2rem, 4.4vw, 4rem);
          font-weight: 900;
          letter-spacing: -0.04em;
          line-height: 0.98;
          color: var(--foreground);
          margin: 0;
          text-transform: uppercase;
        }

        .about-name-serif {
          display: block;
          font-family: Georgia, "Times New Roman", serif;
          font-style: italic;
          font-weight: 400;
          text-transform: none;
          letter-spacing: -0.02em;
          font-size: clamp(2.35rem, 5vw, 4.5rem);
          color: var(--muted);
          margin: 0.08em 0;
        }

        .about-quote-minimal {
          position: relative;
          margin-top: 0.5rem;
          padding-left: 1.35rem;
          border-left: 2px solid var(--foreground);
        }

        .quote-icon-minimal {
          width: 18px;
          height: 18px;
          opacity: 0.25;
          position: absolute;
          top: -9px;
          left: -9px;
          background: var(--background);
        }

        .about-quote-minimal p {
          font-size: 1rem;
          line-height: 1.7;
          font-style: italic;
          color: var(--foreground);
          opacity: 0.85;
          margin: 0;
        }

        /* ── CENTER: Portrait with Camera Cuts ── */
        .about-col-center {
          display: flex;
          justify-content: center;
          position: relative;
          height: 100%;
        }

        .about-cutout-wrapper {
          position: absolute;
          bottom: -170px;
          width: 100%;
          display: flex;
          justify-content: center;
          z-index: 5;
        }

        .about-camera-rig {
          width: 100%;
          display: flex;
          justify-content: center;
          transform-origin: bottom center;
          will-change: transform;
        }

        .about-cutout-img {
          width: 100%;
          max-width: 560px;
          height: auto;
          object-fit: contain;
          filter: drop-shadow(0 20px 40px rgba(0, 0, 0, 0.35));
          transform: scale(1.12);
          transform-origin: bottom center;
        }

        /* ── RIGHT: Unboxed Narrative & Orbital Chapter Dial ── */
        .about-col-right {
          display: flex;
          flex-direction: column;
          justify-content: center;
          justify-self: end;
          max-width: 440px;
          width: 100%;
        }

        .about-reel-narrative {
          display: flex;
          flex-direction: column;
          gap: 1.75rem;
          width: 100%;
        }

        /* Creative Orbital Radial Dial Control (No Box) */
        .about-orbital-bar {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          padding-bottom: 1.15rem;
          border-bottom: 1px solid var(--border);
        }

        .about-play-dial {
          width: 32px;
          height: 32px;
          border-radius: 50%;
          border: 1px solid var(--foreground);
          background: var(--foreground);
          color: var(--background);
          display: inline-flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          flex-shrink: 0;
          transition: opacity 0.2s ease, transform 0.2s ease;
        }

        .about-play-dial:hover {
          opacity: 0.85;
          transform: scale(1.05);
        }

        .about-dial-sep {
          width: 1px;
          height: 18px;
          background: var(--border);
          flex-shrink: 0;
        }

        .about-dial-list {
          display: flex;
          align-items: center;
          gap: 0.45rem;
          flex-wrap: nowrap;
          overflow-x: auto;
          scrollbar-width: none;
        }

        .about-dial-list::-webkit-scrollbar {
          display: none;
        }

        .about-dial-node {
          display: inline-flex;
          align-items: center;
          gap: 0.5rem;
          background: transparent;
          border: none;
          padding: 0.15rem 0.25rem 0.15rem 0;
          cursor: pointer;
          color: var(--muted);
          transition: color 0.25s ease;
          flex-shrink: 0;
        }

        .about-dial-node:hover,
        .about-dial-node.is-active {
          color: var(--foreground);
        }

        .about-ring-wrap {
          position: relative;
          width: 32px;
          height: 32px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }

        .about-ring-svg {
          width: 32px;
          height: 32px;
          transform: rotate(-90deg);
        }

        .about-ring-track {
          fill: none;
          stroke: var(--border);
          stroke-width: 1.75;
        }

        .about-ring-progress {
          fill: none;
          stroke: var(--foreground);
          stroke-width: 2;
          stroke-linecap: round;
          stroke-dashoffset: ${RING_CIRCUMFERENCE};
        }

        .about-ring-num {
          position: absolute;
          font-family: var(--font-montserrat), sans-serif;
          font-size: 0.62rem;
          font-weight: 700;
          font-variant-numeric: tabular-nums;
          color: currentColor;
        }

        .about-dial-label {
          overflow: hidden;
          white-space: nowrap;
          font-family: var(--font-montserrat), sans-serif;
          font-size: 0.72rem;
          font-weight: 700;
          letter-spacing: 0.08em;
          text-transform: uppercase;
          color: var(--foreground);
          padding-right: 0.35rem;
        }

        /* Unboxed Story Script */
        .about-script-stage {
          min-height: 230px;
          display: flex;
          flex-direction: column;
          justify-content: flex-start;
        }

        .about-script-body {
          display: flex;
          flex-direction: column;
          gap: 1rem;
        }

        .about-script-cue {
          display: inline-flex;
          align-items: center;
          gap: 0.5rem;
          font-size: 0.68rem;
          font-weight: 700;
          font-variant-numeric: tabular-nums;
          letter-spacing: 0.14em;
          text-transform: uppercase;
          color: var(--muted);
        }

        .about-script-paragraphs {
          display: flex;
          flex-direction: column;
          gap: 0.85rem;
        }

        .about-script-paragraphs p,
        .about-script-lead {
          font-size: 0.98rem;
          line-height: 1.75;
          color: var(--muted);
          margin: 0;
        }

        .about-script-paragraphs strong,
        .about-script-lead strong {
          font-weight: 600;
          color: var(--foreground);
        }

        /* Unboxed Skills */
        .unboxed-skills-list {
          display: flex;
          flex-wrap: wrap;
          gap: 0.55rem;
        }

        .unboxed-skill-tag {
          display: inline-flex;
          align-items: center;
          gap: 0.45rem;
          padding: 0.38rem 0.9rem;
          border-radius: 999px;
          font-size: 0.78rem;
          font-weight: 600;
          border: 1px solid var(--border);
          color: var(--foreground);
          background: color-mix(in srgb, var(--background) 75%, transparent);
        }

        .unboxed-skill-dot {
          width: 7px;
          height: 7px;
          border-radius: 50%;
          flex-shrink: 0;
        }

        /* ── Responsive ── */
        @media (max-width: 1200px) {
          .about-grid-editorial {
            grid-template-columns: 1fr 1fr;
            gap: 2.5rem;
          }
          .about-col-left {
            order: 1;
            justify-self: start;
          }
          .about-col-right {
            order: 2;
            justify-self: end;
          }
          .about-col-center {
            order: 3;
            grid-column: span 2;
            min-height: 430px;
          }
        }

        @media (max-width: 768px) {
          .about-editorial-section {
            padding: 4.5rem 0 10rem;
          }
          .about-grid-editorial {
            grid-template-columns: 1fr;
            gap: 2rem;
          }
          .about-col-left {
            order: 1;
            max-width: 100%;
          }
          .about-col-center {
            order: 2;
            grid-column: span 1;
            min-height: 400px;
          }
          .about-col-right {
            order: 3;
            max-width: 100%;
            justify-self: stretch;
            position: relative;
            z-index: 30;
          }
          .about-script-stage {
            min-height: 190px;
          }
          .about-quote-minimal p {
            font-size: 0.92rem;
          }
          .about-script-paragraphs p,
          .about-script-lead {
            font-size: 0.9rem;
          }
        }
      `}</style>
    </section>
  );
}
