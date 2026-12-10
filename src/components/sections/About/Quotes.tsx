"use client";

import { useRef } from "react";
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from "framer-motion";

const PRINCIPLES = [
  {
    index: "01",
    title: "Courage to Experiment",
    body: (
      <>
        Keberuntungan berpihak pada mereka yang berani. Inovasi sejati tidak
        pernah lahir dari kenyamanan, melainkan dari keberanian mengambil risiko
        dan eksperimen tanpa henti.
      </>
    ),
  },
  {
    index: "02",
    title: "Be Bold, Keep It Seamless",
    body: (
      <>
        Seni tertinggi dalam{" "}
        <strong className="ph-emphasis">digital experience</strong> adalah
        ketika kompleksitas kode melebur sempurna menjadi pengalaman yang halus,
        intuitif, dan tak terlihat.
      </>
    ),
  },
];

const EASE_OUT = [0.22, 1, 0.36, 1] as const;
const REVEAL_VIEWPORT = { once: true, amount: 0.2 } as const;

export default function AboutQuotes() {
  const sectionRef = useRef<HTMLElement>(null);
  const prefersReducedMotion = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "end start"],
  });

  // Opposing horizontal scroll parallax for the 3 monumental lines
  const xTop = useTransform(scrollYProgress, [0, 1], [-28, 28]);
  const xCenter = useTransform(scrollYProgress, [0, 1], [14, -14]);
  const xBottom = useTransform(scrollYProgress, [0, 1], [28, -28]);

  return (
    <section ref={sectionRef} className="ph-section">
      {/* Subtle precision dot texture */}
      <div className="ph-grid-bg" aria-hidden />

      <div className="container-custom ph-inner">
        {/* ── 1. Swiss Meta Bar ── */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={REVEAL_VIEWPORT}
          transition={{ duration: 0.5, ease: EASE_OUT }}
          className="ph-meta-bar"
        >
          <p className="ph-eyebrow">/ philosophy</p>
          <p className="ph-translation">“Fortune favors the bold.”</p>
        </motion.div>

        {/* ── 2. Scroll-Driven Kinetic Statement ── */}
        <blockquote
          className="ph-kinetic-stage"
          aria-label="Fortis Fortuna Adiuvat"
        >
          <motion.span
            className="ph-line ph-line-left"
            style={prefersReducedMotion ? undefined : { x: xTop }}
          >
            FORTIS
          </motion.span>

          <motion.span
            className="ph-line ph-line-center"
            style={prefersReducedMotion ? undefined : { x: xCenter }}
          >
            Fortuna
          </motion.span>

          <motion.span
            className="ph-line ph-line-right"
            style={prefersReducedMotion ? undefined : { x: xBottom }}
          >
            ADIUVAT
          </motion.span>
        </blockquote>

        {/* ── 3. Swiss Editorial Two-Column Manifesto ── */}
        <div className="ph-principles-grid">
          {PRINCIPLES.map((item, idx) => (
            <motion.article
              key={item.index}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={REVEAL_VIEWPORT}
              transition={{
                duration: 0.55,
                delay: idx * 0.1,
                ease: EASE_OUT,
              }}
              className="ph-principle"
            >
              <span className="ph-index">{item.index}</span>
              <div className="ph-principle-body">
                <h3 className="ph-principle-title">{item.title}</h3>
                <p className="ph-principle-text">{item.body}</p>
              </div>
            </motion.article>
          ))}
        </div>
      </div>

      <style>{`
        /* ── Theme-Adaptive Statement Band ── */
        .ph-section {
          position: relative;
          background: var(--background);
          color: var(--foreground);
          padding: 6.5rem 1.5rem;
          overflow: hidden;
        }

        .ph-grid-bg {
          position: absolute;
          inset: 0;
          background-image: radial-gradient(
            circle,
            var(--border) 1px,
            transparent 1px
          );
          background-size: 30px 30px;
          opacity: 0.45;
          pointer-events: none;
          mask-image: radial-gradient(
            ellipse 75% 75% at 50% 50%,
            black 30%,
            transparent 100%
          );
          -webkit-mask-image: radial-gradient(
            ellipse 75% 75% at 50% 50%,
            black 30%,
            transparent 100%
          );
        }

        .ph-inner {
          position: relative;
          z-index: 1;
          display: flex;
          flex-direction: column;
          gap: 4rem;
        }

        /* ── 1. Meta Bar ── */
        .ph-meta-bar {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 1rem;
          flex-wrap: wrap;
          padding-bottom: 1.25rem;
          border-bottom: 1px solid var(--border);
        }

        .ph-eyebrow {
          font-size: 0.7rem;
          font-weight: 700;
          letter-spacing: 0.16em;
          text-transform: uppercase;
          color: var(--muted);
          margin: 0;
        }

        .ph-translation {
          font-family: Georgia, "Times New Roman", serif;
          font-style: italic;
          font-size: 0.9rem;
          color: var(--muted);
          margin: 0;
        }

        /* ── 2. Kinetic Typography Stage ── */
        .ph-kinetic-stage {
          margin: 0;
          padding: 1rem 0;
          display: flex;
          flex-direction: column;
          gap: 0.05em;
          user-select: none;
        }

        .ph-line {
          display: block;
          will-change: transform;
        }

        .ph-line-left {
          font-family: var(--font-montserrat), sans-serif;
          font-size: clamp(3rem, 9.5vw, 8.25rem);
          font-weight: 800;
          letter-spacing: -0.045em;
          line-height: 0.92;
          color: var(--foreground);
          text-align: left;
        }

        .ph-line-center {
          font-family: Georgia, "Times New Roman", serif;
          font-style: italic;
          font-weight: 400;
          font-size: clamp(3.4rem, 10.5vw, 9rem);
          letter-spacing: -0.02em;
          line-height: 0.96;
          color: var(--muted);
          text-align: center;
        }

        .ph-line-right {
          font-family: var(--font-montserrat), sans-serif;
          font-size: clamp(3rem, 9.5vw, 8.25rem);
          font-weight: 800;
          letter-spacing: -0.045em;
          line-height: 0.92;
          color: var(--foreground);
          text-align: right;
        }

        /* ── 3. Swiss Two-Column Editorial Grid ── */
        .ph-principles-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          border-top: 1px solid var(--border);
          padding-top: 2.5rem;
          gap: 0;
        }

        .ph-principle {
          display: grid;
          grid-template-columns: 3rem minmax(0, 1fr);
          gap: 1.15rem;
          align-items: baseline;
          padding-right: 2.5rem;
        }

        .ph-principle + .ph-principle {
          padding-left: 2.5rem;
          padding-right: 0;
          border-left: 1px solid var(--border);
        }

        .ph-index {
          font-family: var(--font-montserrat), sans-serif;
          font-size: 0.76rem;
          font-weight: 700;
          font-variant-numeric: tabular-nums;
          letter-spacing: 0.1em;
          color: var(--muted);
        }

        .ph-principle-body {
          display: flex;
          flex-direction: column;
          gap: 0.6rem;
        }

        .ph-principle-title {
          font-family: var(--font-montserrat), Georgia, serif;
          font-size: clamp(1.1rem, 1.4vw, 1.3rem);
          font-weight: 700;
          letter-spacing: -0.02em;
          line-height: 1.25;
          color: var(--foreground);
          margin: 0;
        }

        .ph-principle-text {
          font-size: 0.92rem;
          line-height: 1.8;
          color: var(--muted);
          max-width: 48ch;
          margin: 0;
        }

        .ph-emphasis {
          font-weight: 600;
          color: var(--foreground);
        }

        /* ── Responsive ── */
        @media (max-width: 900px) {
          .ph-section {
            padding: 4.75rem 1.25rem;
          }

          .ph-inner {
            gap: 2.75rem;
          }

          .ph-principles-grid {
            grid-template-columns: minmax(0, 1fr);
            padding-top: 2rem;
          }

          .ph-principle {
            padding: 0 0 1.75rem 0;
          }

          .ph-principle + .ph-principle {
            padding: 1.75rem 0 0 0;
            border-left: none;
            border-top: 1px solid var(--border);
          }
        }

        @media (max-width: 640px) {
          .ph-principle {
            grid-template-columns: 2.1rem minmax(0, 1fr);
            gap: 0.75rem;
          }

          .ph-principle-text {
            font-size: 0.86rem;
            line-height: 1.75;
          }
        }
      `}</style>
    </section>
  );
}
