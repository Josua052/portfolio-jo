import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import path from "node:path";
import {
  HERO_COVER_IMAGE,
  HERO_COVER_POSITION,
  HERO_PORTRAIT_IMAGE,
} from "@/config/hero";

export const OG_IMAGE_SIZE = {
  width: 1200,
  height: 630,
};

export const OG_IMAGE_ALT =
  "Portfolio of Josua Ronaldo — Frontend Engineer, Business Analyst & UI/UX Designer";

const MIME_BY_EXT: Record<string, string> = {
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
};

async function readPublicImageDataUri(publicPath: string): Promise<string | null> {
  try {
    const cleanRel = publicPath.replace(/^\/+/, "");
    const absPath = path.join(process.cwd(), "public", cleanRel);
    const ext = path.extname(absPath).toLowerCase();
    const mime = MIME_BY_EXT[ext] ?? "image/png";
    const buffer = await readFile(absPath);
    return `data:${mime};base64,${buffer.toString("base64")}`;
  } catch {
    return null;
  }
}

async function loadGoogleFont(
  family: string,
  weight: number
): Promise<ArrayBuffer | null> {
  try {
    const query = `https://fonts.googleapis.com/css2?family=${encodeURIComponent(
      family
    )}:wght@${weight}&display=swap`;
    // Legacy Safari UA returns direct TTF URLs required by Satori
    const cssRes = await fetch(query, {
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Macintosh; U; Intel Mac OS X 10_6_8; de-at) AppleWebKit/533.21.1 (KHTML, like Gecko) Version/5.0.5 Safari/533.21.1",
      },
      signal: AbortSignal.timeout(2500),
    });
    if (!cssRes.ok) return null;

    const css = await cssRes.text();
    const match = css.match(/src:\s*url\(([^)]+)\)\s*format\(['"]truetype['"]\)/i);
    if (!match?.[1]) return null;

    const fontRes = await fetch(match[1], {
      signal: AbortSignal.timeout(2500),
    });
    if (!fontRes.ok) return null;

    return await fontRes.arrayBuffer();
  } catch {
    return null;
  }
}

const NAV_ITEMS = ["Home", "About", "Experience", "Project", "Awards", "Contact"];
const DISCIPLINES = ["Business Analysis", "UI/UX Design", "Frontend Dev"];

export async function renderHeroOgImage(): Promise<ImageResponse> {
  const [
    coverDataUri,
    portraitDataUri,
    logoDataUri,
    montserratBlack,
    poppinsRegular,
    poppinsSemiBold,
  ] = await Promise.all([
    readPublicImageDataUri(HERO_COVER_IMAGE),
    readPublicImageDataUri(HERO_PORTRAIT_IMAGE),
    readPublicImageDataUri("/images/logo.png"),
    loadGoogleFont("Montserrat", 800),
    loadGoogleFont("Poppins", 400),
    loadGoogleFont("Poppins", 600),
  ]);

  const fonts: {
    name: string;
    data: ArrayBuffer;
    weight: 400 | 600 | 800;
    style: "normal";
  }[] = [];

  if (montserratBlack) {
    fonts.push({
      name: "Montserrat",
      data: montserratBlack,
      weight: 800,
      style: "normal",
    });
  }
  if (poppinsRegular) {
    fonts.push({
      name: "Poppins",
      data: poppinsRegular,
      weight: 400,
      style: "normal",
    });
  }
  if (poppinsSemiBold) {
    fonts.push({
      name: "Poppins",
      data: poppinsSemiBold,
      weight: 600,
      style: "normal",
    });
  }

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          position: "relative",
          backgroundColor: "#ffffff",
          overflow: "hidden",
          fontFamily: poppinsRegular ? "Poppins, sans-serif" : "sans-serif",
        }}
      >
        {/* ── Ambient Subtle Gradients (mirroring .hero-orb-1 & .hero-orb-2) ── */}
        <div
          style={{
            position: "absolute",
            top: -120,
            right: -60,
            width: 520,
            height: 520,
            display: "flex",
            backgroundImage:
              "radial-gradient(circle, rgba(99,102,241,0.12) 0%, rgba(99,102,241,0) 70%)",
          }}
        />
        <div
          style={{
            position: "absolute",
            bottom: -140,
            left: -60,
            width: 520,
            height: 520,
            display: "flex",
            backgroundImage:
              "radial-gradient(circle, rgba(14,165,233,0.12) 0%, rgba(14,165,233,0) 70%)",
          }}
        />

        {/* ── Top Cover Banner (exact homepage cover + smooth white melt) ── */}
        <div
          style={{
            position: "absolute",
            top: 52,
            left: 0,
            width: 1200,
            height: 332,
            display: "flex",
            overflow: "hidden",
          }}
        >
          {coverDataUri ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={coverDataUri}
              alt=""
              width={1200}
              height={332}
              style={{
                width: 1200,
                height: 332,
                objectFit: "cover",
                objectPosition: HERO_COVER_POSITION,
              }}
            />
          ) : (
            <div
              style={{
                width: 1200,
                height: 332,
                display: "flex",
                backgroundImage:
                  "linear-gradient(180deg, #e2e8f0 0%, #f8fafc 60%, #ffffff 100%)",
              }}
            />
          )}

          {/* Smooth multi-stop fade into #ffffff */}
          <div
            style={{
              position: "absolute",
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              display: "flex",
              backgroundImage:
                "linear-gradient(to bottom, rgba(255,255,255,0.02) 0%, rgba(255,255,255,0.06) 24%, rgba(255,255,255,0.34) 48%, rgba(255,255,255,0.72) 72%, rgba(255,255,255,0.95) 89%, #ffffff 100%)",
            }}
          />
        </div>

        {/* ── Huge Background Watermark Name (mirroring .hero-bg-text-wrapper) ── */}
        <div
          style={{
            position: "absolute",
            top: 126,
            left: 0,
            width: 1200,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <span
            style={{
              fontFamily: montserratBlack ? "Montserrat, sans-serif" : "sans-serif",
              fontSize: 158,
              fontWeight: 800,
              lineHeight: 0.84,
              letterSpacing: "-0.04em",
              textTransform: "uppercase",
              color: "rgba(15, 23, 42, 0.065)",
            }}
          >
            JOSUA
          </span>
          <span
            style={{
              fontFamily: montserratBlack ? "Montserrat, sans-serif" : "sans-serif",
              fontSize: 158,
              fontWeight: 800,
              lineHeight: 0.84,
              letterSpacing: "-0.04em",
              textTransform: "uppercase",
              color: "rgba(15, 23, 42, 0.045)",
            }}
          >
            RONALDO
          </span>
        </div>

        {/* ── Central Portrait (anchored to bottom, mirroring .hero-character-anchor) ── */}
        {portraitDataUri ? (
          <div
            style={{
              position: "absolute",
              bottom: 0,
              left: 0,
              width: 1200,
              height: 492,
              display: "flex",
              justifyContent: "center",
              alignItems: "flex-end",
            }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={portraitDataUri}
              alt="Josua Ronaldo"
              width={500}
              height={476}
              style={{
                width: 500,
                height: 476,
                objectFit: "contain",
                objectPosition: "center bottom",
              }}
            />
          </div>
        ) : null}

        {/* Subtle bottom edge fade over portrait */}
        <div
          style={{
            position: "absolute",
            bottom: 0,
            left: 0,
            width: 1200,
            height: 76,
            display: "flex",
            backgroundImage:
              "linear-gradient(to top, #ffffff 0%, rgba(255,255,255,0.65) 45%, rgba(255,255,255,0) 100%)",
          }}
        />

        {/* ── Minimal Top Navbar Capture (mirroring Navbar.tsx) ── */}
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            width: 1200,
            height: 54,
            paddingLeft: 44,
            paddingRight: 44,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            backgroundColor: "rgba(255, 255, 255, 0.94)",
            borderBottom: "1px solid rgba(226, 232, 240, 0.9)",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            {logoDataUri ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={logoDataUri}
                alt="JR"
                width={38}
                height={26}
                style={{ width: 38, height: 26, objectFit: "contain" }}
              />
            ) : (
              <span
                style={{
                  fontFamily: montserratBlack ? "Montserrat, sans-serif" : "sans-serif",
                  fontSize: 20,
                  fontWeight: 800,
                  color: "#0f172a",
                }}
              >
                JR
              </span>
            )}
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 26 }}>
            {NAV_ITEMS.map((item) => {
              const isActive = item === "Home";
              return (
                <div
                  key={item}
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    gap: 3,
                  }}
                >
                  <span
                    style={{
                      fontSize: 13,
                      fontWeight: isActive ? 600 : 400,
                      color: isActive ? "#0f172a" : "#64748b",
                    }}
                  >
                    {item}
                  </span>
                  {isActive ? (
                    <div
                      style={{
                        width: 4,
                        height: 4,
                        borderRadius: 999,
                        backgroundColor: "#0f172a",
                      }}
                    />
                  ) : null}
                </div>
              );
            })}
          </div>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              paddingLeft: 12,
              paddingRight: 12,
              height: 30,
              borderRadius: 999,
              border: "1px solid #e2e8f0",
              backgroundColor: "#f8fafc",
              fontSize: 11,
              fontWeight: 600,
              color: "#475569",
            }}
          >
            josuaronaldo.my.id
          </div>
        </div>

        {/* ── Left Panel: / ABOUT Card (mirroring .hero-panel-left) ── */}
        <div
          style={{
            position: "absolute",
            left: 48,
            top: 256,
            width: 378,
            display: "flex",
            flexDirection: "column",
            padding: "24px 26px",
            borderRadius: 26,
            backgroundColor: "rgba(255, 255, 255, 0.88)",
            border: "1px solid rgba(226, 232, 240, 0.95)",
            boxShadow: "0 20px 44px -14px rgba(15, 23, 42, 0.14)",
          }}
        >
          <span
            style={{
              fontSize: 11,
              fontWeight: 600,
              letterSpacing: "0.18em",
              textTransform: "uppercase",
              color: "#64748b",
              marginBottom: 10,
            }}
          >
            / ABOUT
          </span>
          <span
            style={{
              fontFamily: montserratBlack ? "Montserrat, sans-serif" : "sans-serif",
              fontSize: 26,
              fontWeight: 800,
              letterSpacing: "-0.03em",
              lineHeight: 1.15,
              color: "#0f172a",
              marginBottom: 10,
            }}
          >
            Josua Ronaldo
          </span>
          <span
            style={{
              fontSize: 14,
              fontWeight: 400,
              lineHeight: 1.55,
              color: "#475569",
              marginBottom: 16,
            }}
          >
            Transforming business needs into scalable, user-centric digital solutions.
          </span>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
            {DISCIPLINES.map((label) => (
              <div
                key={label}
                style={{
                  display: "flex",
                  padding: "5px 10px",
                  borderRadius: 999,
                  backgroundColor: "#f1f5f9",
                  border: "1px solid #e2e8f0",
                  fontSize: 11,
                  fontWeight: 600,
                  color: "#0f172a",
                }}
              >
                {label}
              </div>
            ))}
          </div>
        </div>

        {/* ── Right Panel: Status Pill & CTA (mirroring .hero-panel-right) ── */}
        <div
          style={{
            position: "absolute",
            right: 48,
            top: 256,
            display: "flex",
            flexDirection: "column",
            alignItems: "flex-end",
            gap: 14,
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 9,
              padding: "10px 18px",
              borderRadius: 999,
              backgroundColor: "rgba(255, 255, 255, 0.92)",
              border: "1px solid rgba(226, 232, 240, 0.95)",
              boxShadow: "0 12px 26px -10px rgba(15, 23, 42, 0.12)",
            }}
          >
            <div
              style={{
                width: 9,
                height: 9,
                borderRadius: 999,
                backgroundColor: "#22c55e",
              }}
            />
            <span
              style={{
                fontSize: 14,
                fontWeight: 600,
                color: "#0f172a",
              }}
            >
              Open to work
            </span>
          </div>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 8,
              padding: "13px 24px",
              borderRadius: 999,
              backgroundColor: "#0f172a",
              boxShadow: "0 16px 32px -10px rgba(15, 23, 42, 0.30)",
            }}
          >
            <span
              style={{
                fontSize: 15,
                fontWeight: 600,
                color: "#ffffff",
              }}
            >
              Get Resume
            </span>
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#ffffff"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M7 17L17 7" />
              <path d="M7 7h10v10" />
            </svg>
          </div>
        </div>

        {/* ── Bottom Floating Dock (mirroring .hero-bottom-dock) ── */}
        <div
          style={{
            position: "absolute",
            bottom: 22,
            left: 0,
            width: 1200,
            display: "flex",
            justifyContent: "center",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 16,
              padding: "10px 22px",
              borderRadius: 999,
              backgroundColor: "rgba(255, 255, 255, 0.94)",
              border: "1px solid rgba(226, 232, 240, 0.95)",
              boxShadow: "0 14px 32px -10px rgba(15, 23, 42, 0.14)",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 7 }}>
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="#3b82f6"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
                <circle cx="12" cy="10" r="3" />
              </svg>
              <span
                style={{
                  fontSize: 13,
                  fontWeight: 600,
                  color: "#0f172a",
                }}
              >
                Jakarta, ID
              </span>
            </div>

            <div
              style={{
                width: 1,
                height: 15,
                backgroundColor: "#cbd5e1",
              }}
            />

            <span
              style={{
                fontSize: 13,
                fontWeight: 600,
                color: "#2563eb",
              }}
            >
              WIB · UTC+7
            </span>

            <div
              style={{
                width: 1,
                height: 15,
                backgroundColor: "#cbd5e1",
              }}
            />

            <span
              style={{
                fontSize: 13,
                fontWeight: 400,
                color: "#475569",
              }}
            >
              Portfolio
            </span>
          </div>
        </div>
      </div>
    ),
    {
      ...OG_IMAGE_SIZE,
      ...(fonts.length > 0 ? { fonts } : {}),
    }
  );
}
