"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Send,
  Loader2,
  CheckCircle2,
  Star,
  ChevronDown,
  Check,
} from "lucide-react";

const RELATION_OPTIONS = [
  { value: "Rekan Kerja", hint: "Satu tim / kantor" },
  { value: "Klien / Client", hint: "Pengguna jasa / proyek" },
  { value: "Atasan / Manager", hint: "Lead / supervisor" },
  { value: "Kolaborator", hint: "Partner proyek / komunitas" },
  { value: "Lainnya", hint: "Relasi profesional lainnya" },
];

const EASE_SMOOTH = [0.22, 1, 0.36, 1] as const;

export default function TestimonialForm() {
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");
  const [rating, setRating] = useState(0);
  const [hovered, setHovered] = useState(0);
  const [relation, setRelation] = useState("");
  const [dropdownOpen, setDropdownOpen] = useState(false);

  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close custom dropdown on outside click or Escape key
  useEffect(() => {
    if (!dropdownOpen) return;

    const handleClickOutside = (e: MouseEvent) => {
      if (!dropdownRef.current?.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setDropdownOpen(false);
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [dropdownOpen]);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    const form = e.currentTarget;
    const fd = new FormData(form);

    try {
      const res = await fetch("/api/testimonial", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: fd.get("name"),
          role: fd.get("role") || undefined,
          company: fd.get("company") || undefined,
          relation: relation || undefined,
          message: fd.get("message"),
          rating: rating || undefined,
        }),
      });

      const json = await res.json();

      if (!res.ok) {
        setError(json.error ?? "Gagal mengirim testimoni.");
      } else {
        setSuccess(true);
        form.reset();
        setRating(0);
        setRelation("");
      }
    } catch {
      setError("Terjadi kesalahan jaringan. Coba lagi.");
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="tf-success">
        <div className="tf-success-icon">
          <CheckCircle2 size={24} />
        </div>
        <h3 className="tf-success-title">Terima kasih!</h3>
        <p className="tf-success-sub">
          Testimonimu sudah diterima dan sedang menunggu review. Sangat berarti!
        </p>
        <button className="tf-success-btn" onClick={() => setSuccess(false)}>
          Tulis lagi
        </button>

        <style>{`
          .tf-success {
            display: flex; flex-direction: column; align-items: center;
            justify-content: center; text-align: center;
            gap: 0.875rem; padding: 3rem 1.5rem;
            min-height: 300px;
          }
          .tf-success-icon {
            width: 52px; height: 52px; border-radius: 50%;
            background: rgba(34,197,94,0.1);
            border: 1px solid rgba(34,197,94,0.25);
            display: flex; align-items: center; justify-content: center;
            color: #22c55e;
          }
          .tf-success-title {
            font-family: var(--font-montserrat), serif;
            font-size: 1.1rem; font-weight: 800;
            letter-spacing: -0.02em; color: var(--foreground); margin: 0;
          }
          .tf-success-sub {
            font-size: 0.82rem; line-height: 1.65;
            color: var(--muted); max-width: 260px; margin: 0;
          }
          .tf-success-btn {
            margin-top: 0.25rem;
            padding: 0.5rem 1.125rem; border-radius: 8px;
            border: 1px solid var(--border);
            background: transparent; color: var(--muted);
            font-size: 0.78rem; font-weight: 600;
            cursor: pointer; font-family: inherit;
            transition: border-color 0.2s, color 0.2s;
          }
          .tf-success-btn:hover { border-color: var(--foreground); color: var(--foreground); }
        `}</style>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="tf-form" autoComplete="off">
      {/* Header */}
      <div className="tf-head">
        <p className="tf-eyebrow">/ share your experience</p>
        <h3 className="tf-title">Tulis rekomendasimu</h3>
        <p className="tf-sub">
          Pernah bekerja sama atau memberikan proyek? Ceritakan pengalamanmu.
        </p>
      </div>

      {/* Star rating */}
      <div className="tf-rating-wrap">
        <p className="tf-label">Rating</p>
        <div className="tf-stars">
          {[1, 2, 3, 4, 5].map((s) => (
            <button
              key={s}
              type="button"
              className="tf-star-btn"
              onMouseEnter={() => setHovered(s)}
              onMouseLeave={() => setHovered(0)}
              onClick={() => setRating(s)}
              aria-label={`Rate ${s} stars`}
            >
              <Star
                size={20}
                fill={(hovered || rating) >= s ? "var(--foreground)" : "none"}
                stroke={
                  (hovered || rating) >= s ? "var(--foreground)" : "var(--border)"
                }
                strokeWidth={1.5}
              />
            </button>
          ))}
          {rating > 0 && (
            <span className="tf-rating-text">
              {["", "Buruk", "Cukup", "Baik", "Sangat Baik", "Luar Biasa"][rating]}
            </span>
          )}
        </div>
      </div>

      {/* Name */}
      <div className="tf-field">
        <label className="tf-label" htmlFor="tf-name">
          Nama Lengkap *
        </label>
        <input
          id="tf-name"
          name="name"
          placeholder="Input your name"
          required
          autoComplete="off"
          className="tf-input"
        />
      </div>

      {/* Role + Company */}
      <div className="tf-row">
        <div className="tf-field">
          <label className="tf-label" htmlFor="tf-role">
            Jabatan
          </label>
          <input
            id="tf-role"
            name="role"
            placeholder="Software Engineer"
            autoComplete="off"
            className="tf-input"
          />
        </div>
        <div className="tf-field">
          <label className="tf-label" htmlFor="tf-company">
            Perusahaan
          </label>
          <input
            id="tf-company"
            name="company"
            placeholder="PT. Example"
            autoComplete="off"
            className="tf-input"
          />
        </div>
      </div>

      {/* Custom Smooth Dropdown: Relation */}
      <div className="tf-field" ref={dropdownRef}>
        <label className="tf-label" htmlFor="tf-relation-trigger">
          Hubungan dengan Josua
        </label>
        <input type="hidden" name="relation" value={relation} />

        <div className="tf-select-wrap">
          <button
            id="tf-relation-trigger"
            type="button"
            role="combobox"
            aria-expanded={dropdownOpen}
            aria-haspopup="listbox"
            onClick={() => setDropdownOpen((open) => !open)}
            className={`tf-input tf-select-trigger ${
              dropdownOpen ? "is-open" : ""
            } ${!relation ? "is-placeholder" : ""}`}
          >
            <span className="tf-select-value">
              {relation || "Pilih hubungan..."}
            </span>
            <ChevronDown
              size={15}
              className={`tf-select-chevron ${dropdownOpen ? "is-open" : ""}`}
            />
          </button>

          <AnimatePresence>
            {dropdownOpen && (
              <motion.div
                role="listbox"
                aria-label="Hubungan dengan Josua"
                initial={{ opacity: 0, y: -6, scale: 0.985 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -6, scale: 0.985 }}
                transition={{ duration: 0.2, ease: EASE_SMOOTH }}
                className="tf-dropdown-menu"
              >
                {RELATION_OPTIONS.map((option) => {
                  const isSelected = relation === option.value;
                  return (
                    <button
                      key={option.value}
                      type="button"
                      role="option"
                      aria-selected={isSelected}
                      onClick={() => {
                        setRelation(option.value);
                        setDropdownOpen(false);
                      }}
                      className={`tf-dropdown-item ${
                        isSelected ? "is-selected" : ""
                      }`}
                    >
                      <span className="tf-dropdown-item-text">
                        <span className="tf-dropdown-item-title">
                          {option.value}
                        </span>
                        <span className="tf-dropdown-item-hint">
                          {option.hint}
                        </span>
                      </span>
                      {isSelected && (
                        <Check size={14} className="tf-dropdown-check" />
                      )}
                    </button>
                  );
                })}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Message */}
      <div className="tf-field">
        <label className="tf-label" htmlFor="tf-message">
          Testimoni *
        </label>
        <textarea
          id="tf-message"
          name="message"
          required
          rows={4}
          placeholder="Ceritakan pengalamanmu bekerja bersama Josua..."
          className="tf-input tf-textarea"
        />
      </div>

      {error && <p className="tf-error">{error}</p>}

      <button type="submit" className="tf-submit" disabled={loading}>
        {loading ? (
          <>
            <Loader2 size={14} className="tf-spin" /> Mengirim...
          </>
        ) : (
          <>
            <Send size={13} /> Kirim Testimoni
          </>
        )}
      </button>

      <p className="tf-disclaimer">
        Testimoni akan direview terlebih dahulu sebelum ditampilkan.
      </p>

      <style>{`
        .tf-form {
          display: flex; flex-direction: column; gap: 1.125rem;
          width: 100%; box-sizing: border-box;
        }

        .tf-head { display: flex; flex-direction: column; gap: 0.3rem; }
        .tf-eyebrow {
          font-size: 0.65rem; font-weight: 700;
          letter-spacing: 0.1em; text-transform: uppercase;
          color: var(--muted);
        }
        .tf-title {
          font-family: var(--font-montserrat), serif;
          font-size: 1.1rem; font-weight: 800;
          letter-spacing: -0.025em; color: var(--foreground); margin: 0;
        }
        .tf-sub {
          font-size: 0.8rem; line-height: 1.6;
          color: var(--muted); margin: 0;
        }

        .tf-rating-wrap { display: flex; flex-direction: column; gap: 0.4rem; }
        .tf-stars { display: flex; align-items: center; gap: 2px; }
        .tf-star-btn {
          background: none; border: none; cursor: pointer; padding: 2px;
          display: flex; align-items: center; line-height: 1;
        }
        .tf-rating-text {
          font-size: 0.72rem; font-weight: 600;
          color: var(--foreground); margin-left: 0.25rem;
        }

        .tf-field { display: flex; flex-direction: column; gap: 0.38rem; }
        .tf-label {
          font-size: 0.65rem; font-weight: 700;
          letter-spacing: 0.08em; text-transform: uppercase;
          color: var(--muted);
        }
        .tf-row { display: grid; grid-template-columns: 1fr 1fr; gap: 0.75rem; }
        @media (max-width: 480px) { .tf-row { grid-template-columns: 1fr; } }

        /* Smooth, understated input focus — no harsh thick grey ring */
        .tf-input {
          width: 100%;
          padding: 0.68rem 0.9rem;
          border-radius: 10px;
          border: 1px solid var(--border);
          background: color-mix(in srgb, var(--secondary) 65%, var(--background));
          color: var(--foreground);
          font-size: 0.825rem;
          font-family: inherit;
          outline: none;
          resize: vertical;
          appearance: none;
          box-sizing: border-box;
          transition:
            border-color 0.28s cubic-bezier(0.22, 1, 0.36, 1),
            background-color 0.28s ease;
        }

        .tf-input::placeholder {
          color: var(--muted);
          opacity: 0.55;
        }

        .tf-input:hover {
          border-color: color-mix(in srgb, var(--foreground) 22%, var(--border));
        }

        .tf-input:focus,
        .tf-select-trigger.is-open {
          border-color: color-mix(in srgb, var(--foreground) 48%, var(--border));
          background: var(--background);
        }

        .tf-textarea {
          line-height: 1.6;
        }

        /* ── Custom Elevated Dropdown ── */
        .tf-select-wrap {
          position: relative;
          width: 100%;
        }

        .tf-select-trigger {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 0.75rem;
          text-align: left;
          cursor: pointer;
        }

        .tf-select-trigger.is-placeholder .tf-select-value {
          color: var(--muted);
          opacity: 0.72;
        }

        .tf-select-value {
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }

        .tf-select-chevron {
          color: var(--muted);
          flex-shrink: 0;
          transition: transform 0.28s cubic-bezier(0.22, 1, 0.36, 1), color 0.2s ease;
        }

        .tf-select-chevron.is-open {
          transform: rotate(180deg);
          color: var(--foreground);
        }

        .tf-dropdown-menu {
          position: absolute;
          top: calc(100% + 6px);
          left: 0;
          right: 0;
          z-index: 40;
          padding: 0.38rem;
          border-radius: 14px;
          border: 1px solid var(--border);
          background: color-mix(in srgb, var(--background) 96%, transparent);
          backdrop-filter: blur(18px);
          -webkit-backdrop-filter: blur(18px);
          box-shadow:
            0 4px 12px rgba(15, 23, 42, 0.05),
            0 18px 40px -14px rgba(15, 23, 42, 0.18);
          display: flex;
          flex-direction: column;
          gap: 2px;
          transform-origin: top center;
        }

        .dark .tf-dropdown-menu {
          box-shadow:
            0 6px 16px rgba(0, 0, 0, 0.4),
            0 22px 46px -14px rgba(0, 0, 0, 0.75);
        }

        .tf-dropdown-item {
          width: 100%;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 0.75rem;
          padding: 0.58rem 0.75rem;
          border: none;
          border-radius: 9px;
          background: transparent;
          color: var(--foreground);
          text-align: left;
          cursor: pointer;
          font-family: inherit;
          transition: background-color 0.18s ease;
        }

        .tf-dropdown-item:hover {
          background: var(--secondary);
        }

        .tf-dropdown-item.is-selected {
          background: color-mix(in srgb, var(--foreground) 7%, var(--background));
        }

        .tf-dropdown-item-text {
          display: flex;
          flex-direction: column;
          gap: 0.08rem;
          min-width: 0;
        }

        .tf-dropdown-item-title {
          font-size: 0.82rem;
          font-weight: 600;
          color: var(--foreground);
        }

        .tf-dropdown-item-hint {
          font-size: 0.7rem;
          color: var(--muted);
        }

        .tf-dropdown-check {
          color: var(--foreground);
          flex-shrink: 0;
        }

        .tf-error {
          font-size: 0.75rem; color: #ef4444;
          padding: 0.55rem 0.8rem;
          border-radius: 8px;
          background: rgba(239,68,68,0.07);
          border: 1px solid rgba(239,68,68,0.18);
        }

        .tf-submit {
          display: flex; align-items: center; justify-content: center;
          gap: 0.45rem; width: 100%; padding: 0.8rem;
          border-radius: 10px; border: none;
          background: var(--foreground); color: var(--background);
          font-size: 0.825rem; font-weight: 700;
          font-family: inherit; letter-spacing: 0.01em;
          cursor: pointer;
          transition: opacity 0.2s ease;
        }
        .tf-submit:hover:not(:disabled) { opacity: 0.88; }
        .tf-submit:disabled { opacity: 0.5; cursor: not-allowed; }

        .tf-disclaimer {
          font-size: 0.68rem; color: var(--muted);
          text-align: center; margin: 0; letter-spacing: 0.02em;
        }

        @keyframes tf-spin { to { transform: rotate(360deg); } }
        .tf-spin { animation: tf-spin 0.8s linear infinite; }
      `}</style>
    </form>
  );
}
