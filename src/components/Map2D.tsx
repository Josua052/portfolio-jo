"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ZoomIn, ZoomOut } from "lucide-react";

/**
 * Exact coordinates for Jakarta (West Java) inside public/images/world-map.svg
 * SVG viewBox: 0 0 950 620 -> Java NW coast (Jakarta) is at x ≈ 755.5, y ≈ 359.5
 */
const JAKARTA_X = 79.5; // %
const JAKARTA_Y = 58.0; // %
const ZOOM_SCALE = 4.8;

export default function Map2D() {
  const [isZoomed, setIsZoomed] = useState(false);

  return (
    <div
      className="relative w-full h-full bg-transparent overflow-hidden cursor-pointer flex items-center justify-center group select-none"
      onClick={() => setIsZoomed((prev) => !prev)}
      role="button"
      tabIndex={0}
      aria-label={isZoomed ? "Zoom out world map" : "Zoom in to Jakarta, Indonesia"}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          setIsZoomed((prev) => !prev);
        }
      }}
    >
      {/* Precision radar grid overlay */}
      <div
        aria-hidden
        className="absolute inset-0 pointer-events-none opacity-25"
        style={{
          backgroundImage:
            "linear-gradient(rgba(148,163,184,0.14) 1px, transparent 1px), linear-gradient(90deg, rgba(148,163,184,0.14) 1px, transparent 1px)",
          backgroundSize: "36px 36px",
        }}
      />

      {/* World map plane locked to exact 950:620 SVG viewBox ratio */}
      <motion.div
        className="relative w-full flex items-center justify-center"
        initial={false}
        animate={{
          scale: isZoomed ? ZOOM_SCALE : 1,
          x: isZoomed ? `${50 - JAKARTA_X}%` : "0%",
          y: isZoomed ? `${50 - JAKARTA_Y}%` : "0%",
        }}
        transition={{ type: "spring", stiffness: 75, damping: 18, mass: 0.9 }}
        style={{
          aspectRatio: "950 / 620",
          transformOrigin: `${JAKARTA_X}% ${JAKARTA_Y}%`,
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/world-map.svg"
          alt="World Map centered on Jakarta, Indonesia"
          className="w-full h-full select-none pointer-events-none block"
          draggable={false}
          style={{ filter: "invert(1) brightness(0.85)", opacity: 0.34 }}
        />

        {/* Jakarta Pin */}
        <motion.div
          className="absolute"
          style={{
            left: `${JAKARTA_X}%`,
            top: `${JAKARTA_Y}%`,
          }}
          animate={{ scale: isZoomed ? 1 / ZOOM_SCALE : 1 }}
          transition={{ type: "spring", stiffness: 120, damping: 20 }}
        >
          <div className="relative flex items-center justify-center -translate-x-1/2 -translate-y-1/2">
            {/* Outer radar pulse */}
            <span className="absolute w-7 h-7 rounded-full border border-emerald-400/50 animate-ping" />
            {/* Soft glow halo */}
            <span className="absolute w-4 h-4 rounded-full bg-emerald-400/35 blur-[2px]" />
            {/* Core beacon */}
            <span className="relative w-2.5 h-2.5 rounded-full bg-emerald-400 ring-2 ring-emerald-950 shadow-[0_0_12px_rgba(52,211,153,0.95)]" />

            <AnimatePresence>
              {isZoomed && (
                <motion.div
                  initial={{ opacity: 0, y: 6, scale: 0.92 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 4, scale: 0.92 }}
                  transition={{ duration: 0.25, delay: 0.15 }}
                  className="absolute bottom-4 left-1/2 -translate-x-1/2 whitespace-nowrap px-2.5 py-1 rounded-lg bg-slate-950/90 backdrop-blur-md border border-emerald-400/30 shadow-lg flex items-center gap-1.5"
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                  <span className="text-[11px] font-bold tracking-wide text-white">
                    Jakarta, ID
                  </span>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </motion.div>
      </motion.div>

      {/* Subtle crosshair reticle when zoomed */}
      <AnimatePresence>
        {isZoomed && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            aria-hidden
            className="absolute inset-0 pointer-events-none flex items-center justify-center"
          >
            <div className="w-24 h-24 rounded-full border border-emerald-400/20" />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Vignette edge framing */}
      <div
        aria-hidden
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            "radial-gradient(ellipse 85% 80% at 50% 50%, transparent 55%, rgba(4, 7, 17, 0.72) 100%)",
        }}
      />

      {/* Bottom-left city pill (visible when zoomed out) */}
      <motion.div
        animate={{ opacity: isZoomed ? 0 : 1, y: isZoomed ? 6 : 0 }}
        transition={{ duration: 0.2 }}
        className="absolute bottom-3 left-3 flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-950/75 border border-white/10 backdrop-blur-md pointer-events-none"
      >
        <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
        <span className="text-white text-[11px] font-semibold tracking-wide">
          Jakarta, Indonesia
        </span>
      </motion.div>

      {/* Top-right zoom control hint */}
      <div className="absolute top-3 right-3 bg-slate-950/70 backdrop-blur-md border border-white/12 px-2.5 py-1 rounded-full flex items-center gap-1.5 text-white/75 group-hover:text-white group-hover:border-white/25 transition-all">
        {isZoomed ? (
          <ZoomOut className="w-3 h-3" />
        ) : (
          <ZoomIn className="w-3 h-3" />
        )}
        <span className="text-[10px] uppercase tracking-widest font-semibold pointer-events-none">
          {isZoomed ? "Reset View" : "Zoom Jakarta"}
        </span>
      </div>
    </div>
  );
}
