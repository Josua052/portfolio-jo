"use client";

import { useEffect, useRef, useState } from "react";
import createGlobe from "cobe";
import { LocateFixed } from "lucide-react";

const JAKARTA_LAT = -6.2088;
const JAKARTA_LNG = 106.8456;
const JAKARTA_COORDS: [number, number] = [JAKARTA_LAT, JAKARTA_LNG];

/**
 * Exact spherical camera angles matching cobe v2 shader projection
 * so [lat, lng] faces straight at the viewer.
 */
function locationToAngles(lat: number, lng: number): [number, number] {
  return [
    Math.PI * 1.5 - (lng * Math.PI) / 180,
    (lat * Math.PI) / 180,
  ];
}

const [JAKARTA_PHI, JAKARTA_THETA] = locationToAngles(JAKARTA_LAT, JAKARTA_LNG);
const MAX_THETA = Math.PI / 2.6;
// West -> East rotation (real Earth direction), ~1 full turn every 35s
const EARTH_ROTATION_RAD_PER_SEC = 0.18;
const FOCUS_HOLD_MS = 1800;

function shortestAngleDelta(from: number, to: number): number {
  const twoPi = Math.PI * 2;
  return ((((to - from) % twoPi) + Math.PI * 3) % twoPi) - Math.PI;
}

export default function LocationGlobe() {
  const hostRef = useRef<HTMLDivElement>(null);
  const [isDragging, setIsDragging] = useState(false);

  const phiRef = useRef(JAKARTA_PHI);
  const thetaRef = useRef(JAKARTA_THETA);
  const targetPhiRef = useRef<number | null>(null);
  const targetThetaRef = useRef<number | null>(null);
  const resumeAtRef = useRef<number>(0);
  const draggingRef = useRef(false);
  const lastPointerRef = useRef<{ x: number; y: number } | null>(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    const canvas = document.createElement("canvas");
    canvas.style.width = "100%";
    canvas.style.height = "100%";
    canvas.style.display = "block";
    host.appendChild(canvas);

    let width = host.clientWidth || 360;
    let height = host.clientHeight || 280;
    let needsResize = false;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const globe = createGlobe(canvas, {
      devicePixelRatio: dpr,
      width,
      height,
      phi: phiRef.current,
      theta: thetaRef.current,
      dark: 1,
      diffuse: 1.5,
      mapSamples: 20000,
      mapBrightness: 6.5,
      mapBaseBrightness: 0.04,
      baseColor: [0.18, 0.25, 0.38],
      markerColor: [0.22, 0.88, 0.56],
      glowColor: [0.12, 0.22, 0.38],
      scale: 1.12,
      markerElevation: 0.04,
      markers: [{ location: JAKARTA_COORDS, size: 0.08 }],
    });

    const resizeObserver = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (!entry) return;
      const nextWidth = Math.max(1, Math.round(entry.contentRect.width));
      const nextHeight = Math.max(1, Math.round(entry.contentRect.height));
      if (nextWidth !== width || nextHeight !== height) {
        width = nextWidth;
        height = nextHeight;
        needsResize = true;
      }
    });
    resizeObserver.observe(host);

    let rafId = 0;
    let lastTimestamp = performance.now();

    const render = (now: number) => {
      const dt = Math.min((now - lastTimestamp) / 1000, 0.05);
      lastTimestamp = now;

      if (!draggingRef.current) {
        if (targetPhiRef.current !== null && targetThetaRef.current !== null) {
          const dPhi = shortestAngleDelta(phiRef.current, targetPhiRef.current);
          const dTheta = targetThetaRef.current - thetaRef.current;
          const lerp = 1 - Math.exp(-6 * dt);
          phiRef.current += dPhi * lerp;
          thetaRef.current += dTheta * lerp;

          if (Math.abs(dPhi) < 0.002 && Math.abs(dTheta) < 0.002) {
            phiRef.current = targetPhiRef.current;
            thetaRef.current = targetThetaRef.current;
            targetPhiRef.current = null;
            targetThetaRef.current = null;
            resumeAtRef.current = now + FOCUS_HOLD_MS;
          }
        } else if (now >= resumeAtRef.current) {
          phiRef.current += EARTH_ROTATION_RAD_PER_SEC * dt;
        }
      }

      if (needsResize) {
        needsResize = false;
        globe.update({
          phi: phiRef.current,
          theta: thetaRef.current,
          width,
          height,
        });
      } else {
        globe.update({
          phi: phiRef.current,
          theta: thetaRef.current,
        });
      }

      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      globe.destroy();
      host.innerHTML = "";
    };
  }, []);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    draggingRef.current = true;
    setIsDragging(true);
    targetPhiRef.current = null;
    targetThetaRef.current = null;
    lastPointerRef.current = { x: e.clientX, y: e.clientY };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current || !lastPointerRef.current) return;
    const dx = e.clientX - lastPointerRef.current.x;
    const dy = e.clientY - lastPointerRef.current.y;
    lastPointerRef.current = { x: e.clientX, y: e.clientY };

    phiRef.current += dx * 0.0065;
    thetaRef.current = Math.max(
      -MAX_THETA,
      Math.min(MAX_THETA, thetaRef.current + dy * 0.0055),
    );
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    draggingRef.current = false;
    setIsDragging(false);
    lastPointerRef.current = null;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
  };

  const focusJakarta = () => {
    targetPhiRef.current = JAKARTA_PHI;
    targetThetaRef.current = JAKARTA_THETA;
    resumeAtRef.current = 0;
  };

  return (
    <div className="relative w-full h-full overflow-hidden select-none">
      {/* Interactive WebGL Globe Stage */}
      <div
        ref={hostRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        className={`w-full h-full touch-none ${isDragging ? "cursor-grabbing" : "cursor-grab"}`}
        aria-label="Interactive 3D globe pinned to Jakarta, Indonesia"
      />

      {/* Bottom-left city indicator */}
      <div className="absolute bottom-3 left-3 flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-950/75 border border-white/10 backdrop-blur-md pointer-events-none">
        <span className="w-2 h-2 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.9)]" />
        <span className="text-white text-[11px] font-semibold tracking-wide">
          Jakarta, Indonesia
        </span>
      </div>

      {/* Top-right Focus Jakarta control */}
      <button
        type="button"
        onClick={focusJakarta}
        className="absolute top-3 right-3 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-950/75 border border-white/12 text-white/80 hover:text-white hover:border-emerald-400/40 backdrop-blur-md text-[10px] font-semibold uppercase tracking-wider transition-colors cursor-pointer"
        title="Center globe on Jakarta"
      >
        <LocateFixed className="w-3 h-3 text-emerald-400" />
        Focus Jakarta
      </button>

      {/* Subtle drag hint */}
      <span className="absolute bottom-3 right-3 text-[10px] font-medium tracking-wide text-white/45 pointer-events-none hidden sm:inline">
        Drag to rotate
      </span>
    </div>
  );
}
