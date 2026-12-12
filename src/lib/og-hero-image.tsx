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

const WHATSAPP_SAFE_MAX_BYTES = 260_000;

const MIME_BY_EXT: Record<string, string> = {
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
};

type SharpFactory = typeof import("sharp");

async function loadSharp(): Promise<SharpFactory | null> {
  try {
    const mod = (await import("sharp")) as unknown as {
      default?: SharpFactory;
    } & SharpFactory;
    return typeof mod.default === "function" ? mod.default : mod;
  } catch {
    return null;
  }
}

async function readPublicImageDataUri(
  publicPath: string,
  options?: { maxWidth?: number; asJpeg?: boolean }
): Promise<string | null> {
  try {
    const cleanRel = publicPath.replace(/^\/+/, "");
    const absPath = path.join(process.cwd(), "public", cleanRel);
    const ext = path.extname(absPath).toLowerCase();
    const rawBuffer = await readFile(absPath);

    if (options?.maxWidth) {
      const sharp = await loadSharp();
      if (sharp) {
        const pipeline = sharp(rawBuffer).resize({
          width: options.maxWidth,
          withoutEnlargement: true,
        });
        if (options.asJpeg) {
          const out = await pipeline.jpeg({ quality: 82 }).toBuffer();
          return `data:image/jpeg;base64,${out.toString("base64")}`;
        }
        const out = await pipeline.png({ compressionLevel: 8 }).toBuffer();
        return `data:image/png;base64,${out.toString("base64")}`;
      }
    }

    const mime = MIME_BY_EXT[ext] ?? "image/png";
    return `data:${mime};base64,${rawBuffer.toString("base64")}`;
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

const NAV_ITEMS = ["Home", "About", "Experience", "Project", "Awards", "Gallery", "Contact"];

async function renderHeroPngResponse(): Promise<ImageResponse> {
  const [
    coverDataUri,
    portraitDataUri,
    logoDataUri,
    montserratBlack,
    poppinsRegular,
    poppinsSemiBold,
  ] = await Promise.all([
    readPublicImageDataUri(HERO_COVER_IMAGE, { maxWidth: 1200, asJpeg: true }),
    readPublicImageDataUri(HERO_PORTRAIT_IMAGE, { maxWidth: 640 }),
    readPublicImageDataUri("/images/logo.png", { maxWidth: 120 }),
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
          backgroundColor: "#020617",
          overflow: "hidden",
          fontFamily: poppinsRegular ? "Poppins, sans-serif" : "sans-serif",
        }}
      >
        {/* ── Subtle Ambient Orbs (mirroring dark-mode .hero-orb-1 & .hero-orb-2) ── */}
        <div
          style={{
            position: "absolute",
            top: -120,
            right: -60,
            width: 520,
            height: 520,
            display: "flex",
            backgroundImage:
              "radial-gradient(circle, rgba(99,102,241,0.20) 0%, rgba(99,102,241,0) 70%)",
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
              "radial-gradient(circle, rgba(14,165,233,0.18) 0%, rgba(14,165,233,0) 70%)",
          }}
        />

        {/* ── Top Cover Banner (exact homepage cover melting into #020617) ── */}
        <div
          style={{
            position: "absolute",
            top: 52,
            left: 0,
            width: 1200,
            height: 360,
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
              height={360}
              style={{
                width: 1200,
                height: 360,
                objectFit: "cover",
                objectPosition: HERO_COVER_POSITION,
              }}
            />
          ) : (
            <div
              style={{
                width: 1200,
                height: 360,
                display: "flex",
                backgroundImage:
                  "linear-gradient(180deg, #0f172a 0%, #020617 100%)",
              }}
            />
          )}

          {/* Smooth dark-mode melt into #020617 */}
          <div
            style={{
              position: "absolute",
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              display: "flex",
              backgroundImage:
                "linear-gradient(to bottom, rgba(2,6,23,0.05) 0%, rgba(2,6,23,0.12) 28%, rgba(2,6,23,0.46) 54%, rgba(2,6,23,0.84) 78%, #020617 100%)",
            }}
          />
        </div>

        {/* ── Huge Background Display Name (mirroring .hero-bg-text-wrapper) ── */}
        <div
          style={{
            position: "absolute",
            top: 170,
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
              fontSize: 164,
              fontWeight: 800,
              lineHeight: 0.84,
              letterSpacing: "-0.04em",
              textTransform: "uppercase",
              color: "rgba(226, 232, 240, 0.065)",
            }}
          >
            JOSUA
          </span>
          <span
            style={{
              fontFamily: montserratBlack ? "Montserrat, sans-serif" : "sans-serif",
              fontSize: 164,
              fontWeight: 800,
              lineHeight: 0.84,
              letterSpacing: "-0.04em",
              textTransform: "uppercase",
              color: "rgba(226, 232, 240, 0.045)",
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
              height: 472,
              display: "flex",
              justifyContent: "center",
              alignItems: "flex-end",
            }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={portraitDataUri}
              alt="Josua Ronaldo"
              width={480}
              height={460}
              style={{
                width: 480,
                height: 460,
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
            height: 78,
            display: "flex",
            backgroundImage:
              "linear-gradient(to top, #020617 0%, rgba(2,6,23,0.72) 45%, rgba(2,6,23,0) 100%)",
          }}
        />

        {/* ── Top Navbar Capture (mirroring dark-mode Navbar.tsx) ── */}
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
            backgroundColor: "rgba(2, 6, 23, 0.94)",
            borderBottom: "1px solid rgba(30, 41, 59, 0.85)",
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
                  color: "#38bdf8",
                }}
              >
                JR
              </span>
            )}
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 24 }}>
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
                      color: isActive ? "#f8fafc" : "#94a3b8",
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
                        backgroundColor: "#f8fafc",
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
              width: 32,
              height: 32,
              borderRadius: 10,
              border: "1px solid rgba(51, 65, 85, 0.9)",
              backgroundColor: "rgba(15, 23, 42, 0.85)",
            }}
          >
            <svg
              width="15"
              height="15"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#e2e8f0"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <circle cx="12" cy="12" r="4" />
              <path d="M12 2v2" />
              <path d="M12 20v2" />
              <path d="m4.93 4.93 1.41 1.41" />
              <path d="m17.66 17.66 1.41 1.41" />
              <path d="M2 12h2" />
              <path d="M20 12h2" />
              <path d="m6.34 17.66-1.41 1.41" />
              <path d="m19.07 4.93-1.41 1.41" />
            </svg>
          </div>
        </div>

        {/* ── Left Panel: Dark Glass / ABOUT Card ── */}
        <div
          style={{
            position: "absolute",
            left: 52,
            top: 248,
            width: 390,
            display: "flex",
            flexDirection: "column",
            padding: "26px 28px",
            borderRadius: 26,
            backgroundColor: "rgba(15, 23, 42, 0.82)",
            border: "1px solid rgba(148, 163, 184, 0.18)",
            boxShadow: "0 24px 50px -12px rgba(0, 0, 0, 0.55)",
          }}
        >
          <span
            style={{
              fontSize: 11,
              fontWeight: 600,
              letterSpacing: "0.2em",
              textTransform: "uppercase",
              color: "#94a3b8",
              marginBottom: 14,
            }}
          >
            / ABOUT
          </span>
          <span
            style={{
              fontSize: 16,
              fontWeight: 400,
              lineHeight: 1.65,
              color: "#e2e8f0",
              marginBottom: 14,
            }}
          >
            Transforming business needs into scalable, user-centric digital solutions through Business Analysis, UI/UX Design, and Frontend Development.
          </span>
          <span
            style={{
              fontFamily: montserratBlack ? "Montserrat, sans-serif" : "sans-serif",
              fontSize: 13,
              fontWeight: 800,
              letterSpacing: "0.06em",
              textTransform: "uppercase",
              color: "#38bdf8",
            }}
          >
            JOSUA RONALDO · PORTFOLIO
          </span>
        </div>

        {/* ── Right Panel: Status Pill & White CTA (matching dark-mode Hero) ── */}
        <div
          style={{
            position: "absolute",
            right: 52,
            top: 252,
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
              padding: "11px 20px",
              borderRadius: 999,
              backgroundColor: "rgba(15, 23, 42, 0.86)",
              border: "1px solid rgba(148, 163, 184, 0.22)",
              boxShadow: "0 12px 28px -8px rgba(0, 0, 0, 0.45)",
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
                color: "#f8fafc",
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
              backgroundColor: "#ffffff",
              boxShadow: "0 16px 32px -10px rgba(0, 0, 0, 0.45)",
            }}
          >
            <span
              style={{
                fontSize: 15,
                fontWeight: 600,
                color: "#020617",
              }}
            >
              Get Resume
            </span>
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#020617"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M7 17L17 7" />
              <path d="M7 7h10v10" />
            </svg>
          </div>
        </div>

        {/* ── Bottom Floating Dark Dock (mirroring .hero-bottom-dock) ── */}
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
              backgroundColor: "rgba(15, 23, 42, 0.90)",
              border: "1px solid rgba(148, 163, 184, 0.22)",
              boxShadow: "0 14px 32px -10px rgba(0, 0, 0, 0.5)",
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
                  color: "#f8fafc",
                }}
              >
                Jakarta, ID
              </span>
            </div>

            <div
              style={{
                width: 1,
                height: 15,
                backgroundColor: "rgba(148, 163, 184, 0.35)",
              }}
            />

            <span
              style={{
                fontSize: 13,
                fontWeight: 600,
                color: "#38bdf8",
              }}
            >
              WIB · UTC+7
            </span>

            <div
              style={{
                width: 1,
                height: 15,
                backgroundColor: "rgba(148, 163, 184, 0.35)",
              }}
            />

            <span
              style={{
                fontSize: 13,
                fontWeight: 400,
                color: "#cbd5e1",
              }}
            >
              josuaronaldo.my.id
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

/**
 * Renders the Homepage Top Hero preview as a WhatsApp-safe compressed JPEG (< 260 KB).
 * WhatsApp drops og:image thumbnails above ~300 KB and falls back to apple-touch-icon,
 * so compressing the Satori PNG into mozjpeg ensures consistent previews across platforms.
 */
export async function renderHeroOgImage(): Promise<Response> {
  const pngResponse = await renderHeroPngResponse();
  const sharp = await loadSharp();

  if (!sharp) {
    return pngResponse;
  }

  try {
    const pngBuffer = Buffer.from(await pngResponse.arrayBuffer());

    let jpegBuffer = await sharp(pngBuffer)
      .flatten({ background: "#020617" })
      .jpeg({ quality: 82, mozjpeg: true, progressive: true })
      .toBuffer();

    if (jpegBuffer.byteLength > WHATSAPP_SAFE_MAX_BYTES) {
      jpegBuffer = await sharp(pngBuffer)
        .flatten({ background: "#020617" })
        .jpeg({ quality: 68, mozjpeg: true, progressive: true })
        .toBuffer();
    }

    return new Response(new Uint8Array(jpegBuffer), {
      headers: {
        "Content-Type": "image/jpeg",
        "Content-Length": String(jpegBuffer.byteLength),
        "Cache-Control": "public, max-age=31536000, immutable",
      },
    });
  } catch {
    return pngResponse;
  }
}
