// src/components/testimonial/TestimonialsTicker.tsx
// Server Component — infinite staggered ticker.
// Cards offset vertically by index for an organic masonry rhythm.
// Hover pauses the animation; individual card hover lifts opacity to 1.

import { Star } from "lucide-react";
import { supabase } from "@/lib/supabase";

type Testimonial = {
  id: string;
  name: string;
  role: string;
  company: string;
  relation?: string;
  message: string;
  rating?: number;
  created_at: string;
};

// ── Sub-components ────────────────────────────────────────────────────────────

function StarRating({ rating }: { rating: number }) {
  return (
    <div className="tk-stars">
      {[1, 2, 3, 4, 5].map((s) => (
        <Star
          key={s}
          size={11}
          fill={s <= rating ? "var(--foreground)" : "none"}
          stroke={s <= rating ? "var(--foreground)" : "currentColor"}
          strokeWidth={1.5}
          className="tk-star-icon"
        />
      ))}
    </div>
  );
}

function Avatar({ name, index }: { name: string; index: number }) {
  const palettes = [
    { bg: "rgba(99,102,241,0.10)", color: "#6366f1" },
    { bg: "rgba(20,184,166,0.10)", color: "#14b8a6" },
    { bg: "rgba(245,158,11,0.10)", color: "#f59e0b" },
    { bg: "rgba(239,68,68,0.10)", color: "#ef4444" },
    { bg: "rgba(168,85,247,0.10)", color: "#a855f7" },
    { bg: "rgba(34,197,94,0.10)", color: "#22c55e" },
  ];
  const p = palettes[index % palettes.length];
  const initials = name
    .split(" ")
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase();

  return (
    <div
      className="tk-avatar"
      style={{
        background: p.bg,
        color: p.color,
      }}
    >
      {initials}
    </div>
  );
}

// ── Main component ────────────────────────────────────────────────────────────

export default async function TestimonialsTicker() {
  let items: Testimonial[] = [];

  try {
    const { data } = await supabase
      .from("testimonials")
      .select("*")
      .eq("approved", true)
      .order("created_at", { ascending: false })
      .abortSignal(AbortSignal.timeout(3000));

    items = (data ?? []) as Testimonial[];
  } catch {
    items = [];
  }

  if (items.length === 0) {
    return (
      <div className="tk-empty">
        <p>Belum ada testimoni.</p>
        <style>{`
          .tk-empty {
            padding: 2.5rem 1.5rem;
            font-size: 0.875rem;
            color: var(--muted);
            text-align: center;
          }
        `}</style>
      </div>
    );
  }

  // Triple so the loop never shows a gap
  const looped = [...items, ...items, ...items];
  const itemCount = items.length;

  return (
    <>
      <div className="tk-scene" id="tk-scene">
        <div className="tk-track" id="tk-track" style={{ animationDuration: `${itemCount * 8}s` }}>
          {looped.map((item, i) => {
            const realIdx = i % itemCount;

            return (
              <div className="tk-slot" key={`${item.id}-${i}`}>
                <div className="tk-card">
                  {/* Editorial stylized quote mark */}
                  <div className="tk-quote-mark" aria-hidden="true">
                    <svg
                      width="26"
                      height="20"
                      viewBox="0 0 32 24"
                      fill="none"
                      xmlns="http://www.w3.org/2000/svg"
                      className="tk-quote-svg"
                    >
                      <path
                        d="M12.6 0.5C6.1 2.7 1.8 7.8 1.8 14.4C1.8 19.6 4.9 23.2 9.1 23.2C12.7 23.2 15.2 20.5 15.2 17.1C15.2 13.9 12.9 11.6 9.8 11.6C8.8 11.6 7.9 11.9 7.3 12.2C7.8 8.3 10.2 5.2 14.1 3.4L12.6 0.5Z"
                        fill="currentColor"
                        fillOpacity="0.88"
                      />
                      <path
                        d="M28.4 0.5C21.9 2.7 17.6 7.8 17.6 14.4C17.6 19.6 20.7 23.2 24.9 23.2C28.5 23.2 31 20.5 31 17.1C31 13.9 28.7 11.6 25.6 11.6C24.6 11.6 23.7 11.9 23.1 12.2C23.6 8.3 26 5.2 29.9 3.4L28.4 0.5Z"
                        fill="currentColor"
                        fillOpacity="0.38"
                      />
                    </svg>
                    <span className="tk-quote-accent" />
                  </div>

                  {/* Testimonial body */}
                  <blockquote className="tk-message">{item.message}</blockquote>

                  <hr className="tk-divider" />

                  {/* Footer: avatar + details */}
                  <div className="tk-footer">
                    <Avatar name={item.name} index={realIdx} />
                    <div className="tk-footer-text">
                      <p className="tk-name">{item.name}</p>
                      {(item.role || item.company) && (
                        <p className="tk-role-company">
                          {[item.role, item.company].filter(Boolean).join(" di ")}
                        </p>
                      )}
                      <div className="tk-meta-row">
                        {item.rating && <StarRating rating={item.rating} />}
                        <span className="tk-dot">•</span>
                        <span>{new Date(item.created_at).toLocaleDateString('en-US', { month: 'short', year: 'numeric'})}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <style>{`
        /* ── Scene ── */
        .tk-scene {
          overflow: hidden;
          position: absolute;
          top: 0; left: 0; right: 0; bottom: 0;
          mask-image: linear-gradient(to bottom, transparent, black 5%, black 95%, transparent);
          -webkit-mask-image: linear-gradient(to bottom, transparent, black 5%, black 95%, transparent);
        }

        /* ── Track ── */
        .tk-track {
          display: flex;
          flex-direction: column;
          gap: 24px;
          height: max-content;
          will-change: transform;
          animation-name: tk-scroll-y;
          animation-timing-function: linear;
          animation-iteration-count: infinite;
        }

        @keyframes tk-scroll-y {
          from { transform: translateY(0); }
          to   { transform: translateY(-33.33333%); }
        }

        @keyframes tk-scroll-x {
          from { transform: translateX(0); }
          to   { transform: translateX(-33.333333%); }
        }

        .tk-track:hover,
        .tk-track:active {
          animation-play-state: paused;
        }

        /* ── Slot ── */
        .tk-slot {
          width: 100%;
          flex-shrink: 0;
        }

        /* ── Card ── */
        .tk-card {
          background: var(--background);
          border: 1px solid var(--border);
          border-radius: 12px;
          padding: 1.75rem 2rem;
          display: flex;
          flex-direction: column;
          gap: 1rem;
          box-shadow: 0 4px 20px rgba(0,0,0,0.03);
          box-sizing: border-box;
          opacity: 0.9;
          transition: opacity 0.35s ease, border-color 0.35s ease, box-shadow 0.35s ease;
        }

        .tk-card:hover {
          opacity: 1;
          border-color: rgba(0,0,0,0.1);
          box-shadow: 0 8px 30px rgba(0,0,0,0.06);
        }

        /* ── Quote mark ── */
        .tk-quote-mark {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          margin-bottom: 0.25rem;
          color: var(--foreground);
        }
        .tk-quote-svg {
          flex-shrink: 0;
          display: block;
        }
        .tk-quote-accent {
          flex: 1;
          height: 1px;
          background: linear-gradient(
            to right,
            var(--border) 0%,
            transparent 75%
          );
        }

        /* ── Message ── */
        .tk-message {
          font-size: 0.95rem;
          line-height: 1.8;
          color: var(--muted);
          margin: 0;
          overflow-wrap: break-word;
          word-break: break-word;
        }

        /* ── Divider ── */
        .tk-divider {
          border: 0;
          height: 1px;
          background: var(--border);
          margin: 0.5rem 0;
          opacity: 0.6;
        }

        /* ── Stars ── */
        .tk-stars {
          display: flex;
          align-items: center;
          gap: 3px;
        }

        /* ── Footer ── */
        .tk-footer {
          display: flex;
          align-items: center;
          gap: 1rem;
        }

        .tk-avatar {
          width: 42px;
          height: 42px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 0.75rem;
          font-weight: 700;
          flex-shrink: 0;
          letter-spacing: 0.03em;
        }

        .tk-footer-text {
          display: flex;
          flex-direction: column;
          gap: 0.2rem;
          flex: 1;
        }

        .tk-name {
          font-size: 0.95rem;
          font-weight: 700;
          color: var(--foreground);
          margin: 0;
        }

        .tk-role-company {
          font-size: 0.75rem;
          color: var(--muted);
          margin: 0;
          opacity: 0.8;
        }

        .tk-meta-row {
          display: flex;
          align-items: center;
          gap: 8px;
          font-size: 0.75rem;
          color: var(--muted);
        }

        .tk-dot {
          opacity: 0.5;
        }

        /* ── Responsive: Horizontal Marquee Ticker ── */
        @media (max-width: 900px) {
          .tk-scene {
            position: relative;
            inset: auto;
            width: 100%;
            padding: 0.25rem 0 0.75rem;
            mask-image: linear-gradient(
              to right,
              transparent,
              black 6%,
              black 94%,
              transparent
            );
            -webkit-mask-image: linear-gradient(
              to right,
              transparent,
              black 6%,
              black 94%,
              transparent
            );
          }

          .tk-track {
            flex-direction: row;
            align-items: flex-start;
            gap: 0;
            width: max-content;
            height: auto;
            animation-name: tk-scroll-x;
          }

          .tk-slot {
            width: clamp(275px, 78vw, 330px);
            padding-right: 16px;
            display: flex;
            box-sizing: border-box;
          }

          .tk-card {
            width: 100%;
            height: auto;
            padding: 1.3rem 1.4rem;
            gap: 0.75rem;
            opacity: 1;
          }

          .tk-quote-mark {
            margin-bottom: 0.15rem;
          }
          .tk-quote-svg {
            width: 22px;
            height: 17px;
          }

          .tk-message {
            font-size: 0.85rem;
            line-height: 1.65;
          }

          .tk-divider {
            margin: 0.25rem 0;
          }

          .tk-avatar {
            width: 36px;
            height: 36px;
            font-size: 0.7rem;
          }

          .tk-name {
            font-size: 0.88rem;
          }
        }
      `}</style>
    </>
  );
}