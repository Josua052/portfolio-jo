import { HERO_PORTRAIT_IMAGE } from "@/config/hero";

export type PromoAspect = "9:16" | "16:9";
export type PromoQuality = "1080p" | "4k";

export const PROMO_FPS = 60;
export const PROMO_BPM = 120;
export const PROMO_DURATION_SEC = 30;
export const PROMO_TOTAL_FRAMES = PROMO_FPS * PROMO_DURATION_SEC;

export const PROMO_LOGICAL_DIMENSIONS: Record<
  PromoAspect,
  { width: number; height: number; label: string; platforms: string }
> = {
  "9:16": {
    width: 1080,
    height: 1920,
    label: "9:16 Vertical",
    platforms: "Instagram Reels · TikTok · Shorts · WA Status",
  },
  "16:9": {
    width: 1920,
    height: 1080,
    label: "16:9 Landscape",
    platforms: "LinkedIn · YouTube · X / Twitter",
  },
};

export function getExportDimensions(aspect: PromoAspect, quality: PromoQuality) {
  const base = PROMO_LOGICAL_DIMENSIONS[aspect];
  const mult = quality === "4k" ? 2 : 1;
  return {
    width: base.width * mult,
    height: base.height * mult,
    scale: mult,
  };
}

export const PROMO_SCENES = [
  { id: "problem", label: "01 · Hook (0-5s)", start: 0, end: 5 },
  { id: "transform", label: "02 · Stand Out (5-10s)", start: 5, end: 10 },
  { id: "process", label: "03 · Craft & Works (10-20s)", start: 10, end: 20 },
  { id: "result", label: "04 · Impact (20-26s)", start: 20, end: 26 },
  { id: "cta", label: "05 · Contact (26-30s)", start: 26, end: 30 },
] as const;

export const VOICEOVER_SCRIPT =
  "Website lambat dan ketinggalan zaman? Itu bisa membuat calon pelanggan pergi. Kami hadir membuat website modern, cepat, dan responsif yang mengubah pengunjung menjadi pelanggan. Dari desain hingga SEO, semua kami urus. Konsultasikan website impianmu sekarang!";

export type PromoFonts = {
  display: string;
  body: string;
};

export type PromoProjectShots = {
  degiva: HTMLImageElement | null;
  ssm: HTMLImageElement | null;
  fnb: HTMLImageElement | null;
  jofin: HTMLImageElement | null;
};

export type PromoAssets = {
  portrait: HTMLImageElement | null;
  logo: HTMLImageElement | null;
  shots: PromoProjectShots;
  fonts: PromoFonts;
};

const DEFAULT_FONTS: PromoFonts = {
  display: "Montserrat, sans-serif",
  body: "Poppins, sans-serif",
};

// Editorial Design Tokens (Restrained Monochrome + Single Cobalt Accent)
const INK_DARK = "#09090B";
const SURFACE_DARK = "#0B0C0F";
const CARD_DARK = "#13151A";
const PAPER_LIGHT = "#F5F5F7";
const PAPER_WARM = "#F4F3EF";
const COBALT = "#2563EB";
const EMERALD = "#16A34A";

const SHOWCASE_WORKS = [
  {
    num: "01",
    domain: "degivasukses.com",
    category: "CORPORATE WEBSITE",
    title: "PT. Degiva Sukses Indonesia",
    summary: "Profil perusahaan modern yang membangun kepercayaan klien B2B sejak kesan pertama.",
    shotKey: "degiva" as const,
    variant: "corporate" as const,
  },
  {
    num: "02",
    domain: "operasional-cabang.app",
    category: "BUSINESS OPERATIONS",
    title: "Sistem Stok, Bengkel & Kasir",
    summary: "Stok gudang, nota servis, dan laporan harian tersusun otomatis tanpa rekap manual.",
    shotKey: "ssm" as const,
    variant: "dashboard" as const,
  },
  {
    num: "03",
    domain: "restoran-terpadu.app",
    category: "F&B DIGITAL SYSTEM",
    title: "Menu QR, Reservasi & Kasir",
    summary: "Pemesanan meja lebih praktis, pesanan pelanggan langsung tersinkron ke kasir.",
    shotKey: "fnb" as const,
    variant: "pos" as const,
  },
  {
    num: "04",
    domain: "arthamitraberkarya.com",
    category: "CONSTRUCTION PORTAL",
    title: "PT. Artha Mitra Berkarya",
    summary: "Katalog proyek & layanan konstruksi profesional untuk kredibilitas tender.",
    shotKey: "degiva" as const,
    variant: "corporate" as const,
  },
];

// ── Steep After Effects Graph-Editor Easing Curves ────────────────────────────

function clamp(v: number, min = 0, max = 1): number {
  return Math.max(min, Math.min(max, v));
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function progress(t: number, start: number, end: number): number {
  if (end <= start) return t >= end ? 1 : 0;
  return clamp((t - start) / (end - start));
}

function easeOutQuint(x: number): number {
  const c = clamp(x);
  return 1 - Math.pow(1 - c, 5);
}

function easeInOutQuint(x: number): number {
  const c = clamp(x);
  return c < 0.5 ? 16 * c * c * c * c * c : 1 - Math.pow(-2 * c + 2, 5) / 2;
}

function easeOutExpo(x: number): number {
  const c = clamp(x);
  return c === 1 ? 1 : 1 - Math.pow(2, -10 * c);
}

function easeSpring(x: number): number {
  const c = clamp(x);
  if (c === 0 || c === 1) return c;
  return 1 - Math.exp(-6.5 * c) * Math.cos(9.5 * c);
}

function resolvePromoFonts(): PromoFonts {
  if (typeof window === "undefined") return DEFAULT_FONTS;
  const styles = getComputedStyle(document.documentElement);
  const display = styles.getPropertyValue("--font-montserrat").trim();
  const body = styles.getPropertyValue("--font-poppins").trim();
  return {
    display: display ? `${display}, Montserrat, sans-serif` : DEFAULT_FONTS.display,
    body: body ? `${body}, Poppins, sans-serif` : DEFAULT_FONTS.body,
  };
}

function fontDisplay(fonts: PromoFonts, weight: number, size: number): string {
  return `${weight} ${size}px ${fonts.display}`;
}

function fontBody(fonts: PromoFonts, weight: number, size: number): string {
  return `${weight} ${size}px ${fonts.body}`;
}

function fontEditorialSerif(size: number, italic = true): string {
  return `${italic ? "italic " : ""}400 ${size}px Georgia, "Times New Roman", serif`;
}

// ── Cached Subtle Film Grain Pattern ──────────────────────────────────────────

let cachedGrainPattern: CanvasPattern | null = null;

function drawSubtleGrain(ctx: CanvasRenderingContext2D, w: number, h: number, alpha = 0.024) {
  if (typeof document === "undefined") return;
  if (!cachedGrainPattern) {
    const tile = document.createElement("canvas");
    tile.width = 96;
    tile.height = 96;
    const tCtx = tile.getContext("2d");
    if (tCtx) {
      const img = tCtx.createImageData(96, 96);
      for (let i = 0; i < img.data.length; i += 4) {
        const v = ((Math.sin(i * 12.9898) * 43758.5453) % 1 + 1) % 1 * 255;
        img.data[i] = v;
        img.data[i + 1] = v;
        img.data[i + 2] = v;
        img.data[i + 3] = 255;
      }
      tCtx.putImageData(img, 0, 0);
      cachedGrainPattern = ctx.createPattern(tile, "repeat");
    }
  }
  if (cachedGrainPattern) {
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = cachedGrainPattern;
    ctx.fillRect(0, 0, w, h);
    ctx.restore();
  }
}

// ── Asset Loader (with fast timeout so Studio never stalls) ───────────────────

function loadImageWithTimeout(src: string, timeoutMs = 2800): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    let settled = false;
    const timer = setTimeout(() => {
      if (!settled) {
        settled = true;
        resolve(null);
      }
    }, timeoutMs);

    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      if (!settled) {
        settled = true;
        clearTimeout(timer);
        resolve(img.naturalWidth > 16 ? img : null);
      }
    };
    img.onerror = () => {
      if (!settled) {
        settled = true;
        clearTimeout(timer);
        resolve(null);
      }
    };
    img.src = src;
  });
}

export async function loadPromoAssets(): Promise<PromoAssets> {
  if (typeof document !== "undefined" && document.fonts?.ready) {
    await document.fonts.ready;
  }
  const [portrait, logo, degiva, ssm, fnb, jofin] = await Promise.all([
    loadImageWithTimeout(HERO_PORTRAIT_IMAGE, 4000),
    loadImageWithTimeout("/images/logo.png", 4000),
    loadImageWithTimeout("/api/promo-shot?key=degiva", 3200),
    loadImageWithTimeout("/api/promo-shot?key=ssm", 3200),
    loadImageWithTimeout("/api/promo-shot?key=fnb", 3200),
    loadImageWithTimeout("/api/promo-shot?key=jofin", 3200),
  ]);
  return {
    portrait,
    logo,
    shots: { degiva, ssm, fnb, jofin },
    fonts: resolvePromoFonts(),
  };
}

// ── Vector Geometry & Editorial Primitives (Zero Emojis!) ─────────────────────

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const radius = Math.min(r, Math.max(0, w / 2), Math.max(0, h / 2));
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function drawCoverImage(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  x: number,
  y: number,
  w: number,
  h: number,
  focusY = 0.08
) {
  const imgRatio = img.naturalWidth / img.naturalHeight;
  const boxRatio = w / h;
  let drawW = w;
  let drawH = h;
  if (imgRatio > boxRatio) {
    drawH = h;
    drawW = drawH * imgRatio;
  } else {
    drawW = w;
    drawH = drawW / imgRatio;
  }
  const dx = x + (w - drawW) / 2;
  const dy = y + (h - drawH) * focusY;

  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();
  ctx.drawImage(img, dx, dy, drawW, drawH);
  ctx.restore();
}

function drawVectorLock(ctx: CanvasRenderingContext2D, cx: number, cy: number, size: number, color: string) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = 1.6;
  const bw = size * 0.78;
  const bh = size * 0.58;
  drawRoundedRect(ctx, cx - bw / 2, cy - bh * 0.15, bw, bh, 2.5);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(cx, cy - bh * 0.18, bw * 0.3, Math.PI, 0, false);
  ctx.stroke();
  ctx.restore();
}

function drawVectorCheck(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number, color: string) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = 2.6;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.beginPath();
  ctx.moveTo(cx - r * 0.45, cy + r * 0.02);
  ctx.lineTo(cx - r * 0.1, cy + r * 0.38);
  ctx.lineTo(cx + r * 0.5, cy - r * 0.34);
  ctx.stroke();
  ctx.restore();
}

function drawVectorArrowUpRight(ctx: CanvasRenderingContext2D, cx: number, cy: number, s: number, color: string) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = 2.8;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.beginPath();
  ctx.moveTo(cx - s * 0.42, cy + s * 0.42);
  ctx.lineTo(cx + s * 0.42, cy - s * 0.42);
  ctx.moveTo(cx - s * 0.12, cy - s * 0.42);
  ctx.lineTo(cx + s * 0.42, cy - s * 0.42);
  ctx.lineTo(cx + s * 0.42, cy + s * 0.12);
  ctx.stroke();
  ctx.restore();
}

function drawStudioCursor(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  scale = 1,
  clickRing = 0,
  pillLabel?: string,
  fonts?: PromoFonts
) {
  ctx.save();
  if (clickRing > 0.01 && clickRing < 0.99) {
    ctx.strokeStyle = `rgba(37, 99, 235, ${(1 - clickRing) * 0.65})`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(x, y, 8 + clickRing * 46, 0, Math.PI * 2);
    ctx.stroke();
  }

  ctx.translate(x, y);
  ctx.scale(scale, scale);

  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(0, 28);
  ctx.lineTo(7.5, 21.5);
  ctx.lineTo(13, 33);
  ctx.lineTo(18, 30.5);
  ctx.lineTo(12.5, 19);
  ctx.lineTo(22, 18.5);
  ctx.closePath();

  ctx.shadowColor = "rgba(0, 0, 0, 0.28)";
  ctx.shadowBlur = 12;
  ctx.shadowOffsetY = 4;
  ctx.fillStyle = "#09090B";
  ctx.fill();
  ctx.shadowColor = "transparent";
  ctx.strokeStyle = "#FFFFFF";
  ctx.lineWidth = 2;
  ctx.stroke();

  // Figma-style designer cursor pill tag
  if (pillLabel && fonts) {
    ctx.font = fontBody(fonts, 600, 14);
    const pw = ctx.measureText(pillLabel).width + 24;
    drawRoundedRect(ctx, 20, 24, pw, 28, 999);
    ctx.fillStyle = COBALT;
    ctx.fill();
    ctx.fillStyle = "#FFFFFF";
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    ctx.fillText(pillLabel, 32, 38.5);
  }
  ctx.restore();
}

// After Effects baseline-clipped kinetic line reveal
function drawMaskedLine(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  font: string,
  color: string,
  reveal: number,
  align: CanvasTextAlign = "left",
  lineHeightMultiplier = 1.22
) {
  if (reveal <= 0.001) return;
  ctx.save();
  ctx.font = font;

  // Auto-shrink font size slightly if wider than maxWidth
  const sizeMatch = font.match(/(\d+(?:\.\d+)?)px/);
  let actualSize = sizeMatch ? Number(sizeMatch[1]) : 64;
  const measured = ctx.measureText(text).width;
  if (measured > maxWidth && measured > 0 && sizeMatch) {
    actualSize = Math.floor((actualSize * maxWidth) / measured);
    ctx.font = font.replace(/(\d+(?:\.\d+)?)px/, `${actualSize}px`);
  }

  const boxH = actualSize * lineHeightMultiplier;
  const clipX = align === "center" ? x - maxWidth / 2 - 20 : x - 10;

  ctx.beginPath();
  ctx.rect(clipX, y - boxH * 0.12, maxWidth + 40, boxH * 1.18);
  ctx.clip();

  const yOffset = (1 - easeOutQuint(reveal)) * boxH * 1.05;
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = "top";
  ctx.fillText(text, x, y + yOffset);
  ctx.restore();
}

function drawWrappedText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number,
  maxLines = 3
): number {
  const words = text.split(" ");
  let line = "";
  let lineCount = 0;

  for (let i = 0; i < words.length; i++) {
    const testLine = line ? `${line} ${words[i]}` : words[i];
    if (ctx.measureText(testLine).width > maxWidth && line) {
      ctx.fillText(line, x, y + lineCount * lineHeight);
      line = words[i];
      lineCount++;
      if (lineCount >= maxLines - 1) {
        let rest = words.slice(i).join(" ");
        while (ctx.measureText(rest + "…").width > maxWidth && rest.length > 4) {
          rest = rest.slice(0, -1);
        }
        ctx.fillText(i < words.length - 1 ? `${rest}…` : rest, x, y + lineCount * lineHeight);
        return y + (lineCount + 1) * lineHeight;
      }
    } else {
      line = testLine;
    }
  }
  if (line) {
    ctx.fillText(line, x, y + lineCount * lineHeight);
    lineCount++;
  }
  return y + lineCount * lineHeight;
}

function drawEditorialCornerHeader(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  leftTag: string,
  rightTag: string,
  isLight: boolean,
  fonts: PromoFonts
) {
  const isVertical = h > w;
  const padX = isVertical ? 72 : 96;
  const topY = isVertical ? 96 : 56;
  const fg = isLight ? "rgba(9, 9, 11, 0.48)" : "rgba(244, 244, 246, 0.45)";
  const rule = isLight ? "rgba(9, 9, 11, 0.08)" : "rgba(255, 255, 255, 0.08)";

  ctx.save();
  ctx.font = fontBody(fonts, 600, isVertical ? 17 : 15);
  ctx.fillStyle = fg;
  ctx.textBaseline = "middle";
  ctx.textAlign = "left";
  ctx.fillText(leftTag, padX, topY);
  ctx.textAlign = "right";
  ctx.fillText(rightTag, w - padX, topY);

  ctx.fillStyle = rule;
  ctx.fillRect(padX, topY + (isVertical ? 28 : 24), w - padX * 2, 1);
  ctx.restore();
}

// High-craft architectural macOS browser window (renders real live screenshot OR bespoke UI)
function drawStudioBrowserWindow(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  domain: string,
  shot: HTMLImageElement | null,
  variant: "corporate" | "dashboard" | "pos",
  fonts: PromoFonts,
  onLightStage: boolean
) {
  ctx.save();

  // Studio elevation shadow
  drawRoundedRect(ctx, x, y, w, h, 22);
  ctx.shadowColor = onLightStage ? "rgba(9, 9, 11, 0.16)" : "rgba(0, 0, 0, 0.55)";
  ctx.shadowBlur = onLightStage ? 54 : 64;
  ctx.shadowOffsetY = 24;
  ctx.fillStyle = "#FFFFFF";
  ctx.fill();
  ctx.shadowColor = "transparent";

  // Crisp outer border
  drawRoundedRect(ctx, x, y, w, h, 22);
  ctx.clip();
  ctx.fillStyle = "#FFFFFF";
  ctx.fillRect(x, y, w, h);

  // Minimal macOS Safari/Arc top bar
  const barH = 46;
  ctx.fillStyle = "#F8FAFC";
  ctx.fillRect(x, y, w, barH);
  ctx.fillStyle = "#E2E8F0";
  ctx.fillRect(x, y + barH - 1, w, 1);

  // Muted traffic dots
  [0, 1, 2].forEach((i) => {
    ctx.fillStyle = i === 0 ? "#CBD5E1" : i === 1 ? "#CBD5E1" : "#CBD5E1";
    ctx.beginPath();
    ctx.arc(x + 24 + i * 16, y + barH / 2, 5, 0, Math.PI * 2);
    ctx.fill();
  });

  // Clean URL pill with geometric vector lock
  const pillW = Math.min(w * 0.54, 340);
  const pillX = x + (w - pillW) / 2;
  drawRoundedRect(ctx, pillX, y + 9, pillW, 28, 8);
  ctx.fillStyle = "#EFF2F6";
  ctx.fill();

  drawVectorLock(ctx, pillX + 20, y + 23, 12, "#64748B");
  ctx.fillStyle = "#334155";
  ctx.font = fontBody(fonts, 500, 13);
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(domain, x + w / 2 + 6, y + 23.5);

  const bodyY = y + barH;
  const bodyH = h - barH;

  if (shot) {
    drawCoverImage(ctx, shot, x, bodyY, w, bodyH, 0.04);
  } else if (variant === "corporate") {
    // High-craft editorial corporate landing page mockup
    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(x, bodyY, w, bodyH);

    // Top nav inside page
    ctx.fillStyle = "#0F172A";
    ctx.font = fontDisplay(fonts, 800, 15);
    ctx.textAlign = "left";
    ctx.fillText("BRAND.", x + 36, bodyY + 30);

    ctx.fillStyle = "#64748B";
    ctx.font = fontBody(fonts, 500, 12);
    ["Tentang", "Layanan", "Proyek", "Kontak"].forEach((nav, idx) => {
      ctx.fillText(nav, x + w - 280 + idx * 62, bodyY + 30);
    });

    // Editorial split hero
    ctx.fillStyle = COBALT;
    ctx.font = fontBody(fonts, 600, 11);
    ctx.fillText("SOLUSI TERPERCAYA", x + 36, bodyY + 78);

    ctx.fillStyle = "#09090B";
    ctx.font = fontDisplay(fonts, 800, Math.min(30, w * 0.042));
    ctx.fillText("Mitra Profesional untuk", x + 36, bodyY + 108);
    ctx.fillText("Pertumbuhan Bisnis Anda.", x + 36, bodyY + 144);

    ctx.fillStyle = "#64748B";
    ctx.font = fontBody(fonts, 400, 13);
    ctx.fillText("Profil korporat modern, cepat, dan meyakinkan calon klien.", x + 36, bodyY + 178);

    drawRoundedRect(ctx, x + 36, bodyY + 204, 148, 38, 999);
    ctx.fillStyle = "#09090B";
    ctx.fill();
    ctx.fillStyle = "#FFFFFF";
    ctx.font = fontBody(fonts, 600, 12);
    ctx.textAlign = "center";
    ctx.fillText("Hubungi Kami", x + 110, bodyY + 223.5);

    // Architectural image card on right
    if (w > 520) {
      const imgW = w * 0.36;
      const imgX = x + w - imgW - 36;
      drawRoundedRect(ctx, imgX, bodyY + 68, imgW, bodyH - 96, 16);
      const g = ctx.createLinearGradient(imgX, bodyY + 68, imgX + imgW, bodyY + bodyH);
      g.addColorStop(0, "#0F172A");
      g.addColorStop(1, "#1E293B");
      ctx.fillStyle = g;
      ctx.fill();

      ctx.fillStyle = "rgba(255,255,255,0.12)";
      drawRoundedRect(ctx, imgX + 20, bodyY + 96, imgW - 40, 68, 10);
      ctx.fill();
      drawRoundedRect(ctx, imgX + 20, bodyY + 178, (imgW - 52) / 2, 74, 10);
      ctx.fill();
      drawRoundedRect(ctx, imgX + 32 + (imgW - 52) / 2, bodyY + 178, (imgW - 52) / 2, 74, 10);
      ctx.fill();
    }
  } else {
    // High-craft clean SaaS Operations / POS Dashboard UI
    ctx.fillStyle = "#F8FAFC";
    ctx.fillRect(x, bodyY, w, bodyH);

    // Sidebar
    const sideW = Math.min(165, w * 0.23);
    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(x, bodyY, sideW, bodyH);
    ctx.fillStyle = "#E2E8F0";
    ctx.fillRect(x + sideW, bodyY, 1, bodyH);

    const menus = ["Ringkasan", "Pesanan Aktif", "Stok & Gudang", "Laporan"];
    menus.forEach((m, i) => {
      const my = bodyY + 28 + i * 38;
      if (i === 0) {
        drawRoundedRect(ctx, x + 12, my - 12, sideW - 24, 30, 8);
        ctx.fillStyle = "#EFF6FF";
        ctx.fill();
      }
      ctx.fillStyle = i === 0 ? COBALT : "#64748B";
      ctx.font = fontBody(fonts, i === 0 ? 600 : 500, 12);
      ctx.textAlign = "left";
      ctx.fillText(m, x + 24, my + 3);
    });

    // Main content KPI cards + clean table rows
    const mainX = x + sideW + 24;
    const mainW = w - sideW - 48;
    const kpiCount = 3;
    const kpiGap = 14;
    const kpiW = (mainW - kpiGap * (kpiCount - 1)) / kpiCount;
    const kpis = [
      { label: "Status Operasional", val: "Aktif · Rapi" },
      { label: "Stok & Katalog", val: "Tersinkron" },
      { label: "Laporan Harian", val: "Otomatis" },
    ];
    kpis.forEach((k, i) => {
      const kx = mainX + i * (kpiW + kpiGap);
      drawRoundedRect(ctx, kx, bodyY + 22, kpiW, 76, 12);
      ctx.fillStyle = "#FFFFFF";
      ctx.fill();
      ctx.strokeStyle = "#E2E8F0";
      ctx.lineWidth = 1;
      ctx.stroke();

      ctx.fillStyle = "#64748B";
      ctx.font = fontBody(fonts, 500, 11);
      ctx.textAlign = "left";
      ctx.fillText(k.label, kx + 14, bodyY + 44);
      ctx.fillStyle = "#09090B";
      ctx.font = fontDisplay(fonts, 700, 15);
      ctx.fillText(k.val, kx + 14, bodyY + 72);
    });

    // Clean Data Table Card
    const tblY = bodyY + 114;
    const tblH = Math.max(90, bodyH - 134);
    drawRoundedRect(ctx, mainX, tblY, mainW, tblH, 12);
    ctx.fillStyle = "#FFFFFF";
    ctx.fill();
    ctx.strokeStyle = "#E2E8F0";
    ctx.stroke();

    for (let r = 0; r < 3; r++) {
      const ry = tblY + 26 + r * 36;
      if (ry + 18 > tblY + tblH) break;
      ctx.fillStyle = "#F1F5F9";
      drawRoundedRect(ctx, mainX + 16, ry, mainW * 0.34, 12, 4);
      ctx.fill();
      drawRoundedRect(ctx, mainX + mainW * 0.44, ry, mainW * 0.24, 12, 4);
      ctx.fill();
      ctx.fillStyle = "#DCFCE7";
      drawRoundedRect(ctx, mainX + mainW - 84, ry - 4, 66, 20, 999);
      ctx.fill();
    }
  }

  ctx.restore();

  // Outer 1px border over clipped content
  ctx.save();
  drawRoundedRect(ctx, x, y, w, h, 22);
  ctx.strokeStyle = onLightStage ? "rgba(9, 9, 11, 0.10)" : "rgba(255, 255, 255, 0.14)";
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.restore();
}

// High-craft Titanium iPhone mockup
function drawStudioPhoneMockup(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  shot: HTMLImageElement | null,
  fonts: PromoFonts
) {
  ctx.save();
  drawRoundedRect(ctx, x, y, w, h, 42);
  ctx.shadowColor = "rgba(9, 9, 11, 0.24)";
  ctx.shadowBlur = 50;
  ctx.shadowOffsetY = 24;
  ctx.fillStyle = "#09090B";
  ctx.fill();
  ctx.shadowColor = "transparent";

  // Inner screen
  const pad = 11;
  const sx = x + pad;
  const sy = y + pad;
  const sw = w - pad * 2;
  const sh = h - pad * 2;

  drawRoundedRect(ctx, sx, sy, sw, sh, 32);
  ctx.clip();
  ctx.fillStyle = "#FFFFFF";
  ctx.fillRect(sx, sy, sw, sh);

  if (shot) {
    drawCoverImage(ctx, shot, sx, sy, sw, sh, 0.05);
  } else {
    // Clean minimal mobile app UI
    ctx.fillStyle = "#09090B";
    ctx.fillRect(sx, sy, sw, sh * 0.36);
    ctx.fillStyle = "#94A3B8";
    ctx.font = fontBody(fonts, 500, 12);
    ctx.textAlign = "left";
    ctx.fillText("Tampilan Mobile Responsif", sx + 22, sy + 58);
    ctx.fillStyle = "#FFFFFF";
    ctx.font = fontDisplay(fonts, 800, 22);
    ctx.fillText("Nyaman di HP", sx + 22, sy + 88);

    [0, 1, 2].forEach((i) => {
      const cy = sy + sh * 0.40 + i * 78;
      drawRoundedRect(ctx, sx + 18, cy, sw - 36, 64, 14);
      ctx.fillStyle = "#F1F5F9";
      ctx.fill();
      ctx.fillStyle = "#0F172A";
      ctx.fillRect(sx + 34, cy + 20, sw * 0.45, 9);
      ctx.fillStyle = "#94A3B8";
      ctx.fillRect(sx + 34, cy + 38, sw * 0.3, 7);
    });
  }

  // Dynamic Island pill
  drawRoundedRect(ctx, x + w / 2 - 42, y + 20, 84, 20, 999);
  ctx.fillStyle = "#09090B";
  ctx.fill();
  ctx.restore();

  ctx.save();
  drawRoundedRect(ctx, x, y, w, h, 42);
  ctx.strokeStyle = "rgba(255,255,255,0.22)";
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.restore();
}

// ── SCENE 1 (0 – 5s): EDITORIAL DARK HOOK ─────────────────────────────────────

function drawScene1Hook(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  t: number,
  assets: PromoAssets
) {
  const isVertical = h > w;
  const padX = isVertical ? 72 : 96;

  ctx.fillStyle = SURFACE_DARK;
  ctx.fillRect(0, 0, w, h);

  // Subtle top studio spotlight (monochrome, no neon)
  const spot = ctx.createRadialGradient(w * 0.5, h * 0.25, 10, w * 0.5, h * 0.25, Math.max(w, h) * 0.6);
  spot.addColorStop(0, "rgba(255, 255, 255, 0.045)");
  spot.addColorStop(1, "rgba(0, 0, 0, 0)");
  ctx.fillStyle = spot;
  ctx.fillRect(0, 0, w, h);

  drawEditorialCornerHeader(ctx, w, h, "01 / 05  —  MASALAH UMUM BISNIS", "JOSUA RONALDO STUDIO", false, assets.fonts);

  // Subtle camera push + micro handheld tension
  const camScale = 1 + t * 0.015;
  const jitterX = Math.sin(t * 17) * 2.2;
  const jitterY = Math.cos(t * 21) * 1.8;

  ctx.save();
  ctx.translate(w / 2 + jitterX, h / 2 + jitterY);
  ctx.scale(camScale, camScale);
  ctx.translate(-w / 2, -h / 2);

  // Outdated sluggish window card (muted desaturated slate, clean editorial realism)
  const winW = isVertical ? w - padX * 2 : 940;
  const winH = isVertical ? 520 : 450;
  const winX = isVertical ? padX : w - padX - winW;
  const winY = isVertical ? 235 : (h - winH) / 2 + 24;
  const winIn = easeOutQuint(progress(t, 0.05, 0.9));

  ctx.save();
  ctx.globalAlpha = winIn;
  ctx.translate(0, (1 - winIn) * 36);

  drawRoundedRect(ctx, winX, winY, winW, winH, 20);
  ctx.fillStyle = CARD_DARK;
  ctx.fill();
  ctx.strokeStyle = "rgba(255, 255, 255, 0.08)";
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // Old browser bar
  ctx.fillStyle = "#1A1D24";
  drawRoundedRect(ctx, winX + 1, winY + 1, winW - 2, 44, 19);
  ctx.fill();
  ctx.fillStyle = "#71717A";
  ctx.font = fontBody(assets.fonts, 500, 14);
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("website-lama-lambat.com", winX + winW / 2, winY + 23);

  // Faded skeleton placeholders stalling
  ctx.fillStyle = "rgba(255,255,255,0.04)";
  drawRoundedRect(ctx, winX + 32, winY + 74, winW - 64, 58, 10);
  ctx.fill();
  drawRoundedRect(ctx, winX + 32, winY + 150, (winW - 84) * 0.45, winH - 186, 10);
  ctx.fill();
  drawRoundedRect(ctx, winX + 52 + (winW - 84) * 0.45, winY + 150, (winW - 84) * 0.55, (winH - 206) / 2, 10);
  ctx.fill();
  drawRoundedRect(ctx, winX + 52 + (winW - 84) * 0.45, winY + 170 + (winH - 206) / 2, (winW - 84) * 0.55, (winH - 206) / 2, 10);
  ctx.fill();

  // Minimal stalling spinner center
  const cx = winX + winW / 2;
  const cy = winY + winH / 2 + 16;
  const ang = t * 3.8 + Math.sin(t * 6.5) * 0.55;

  drawRoundedRect(ctx, cx - 155, cy - 58, 310, 116, 16);
  ctx.fillStyle = "rgba(9, 9, 11, 0.88)";
  ctx.fill();
  ctx.strokeStyle = "rgba(255, 255, 255, 0.10)";
  ctx.stroke();

  ctx.strokeStyle = "rgba(255, 255, 255, 0.16)";
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.arc(cx, cy - 16, 18, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = "#EF4444";
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.arc(cx, cy - 16, 18, ang, ang + Math.PI * 0.9);
  ctx.stroke();

  ctx.fillStyle = "#E4E4E7";
  ctx.font = fontBody(assets.fonts, 500, 17);
  ctx.textAlign = "center";
  ctx.fillText("Memuat halaman...", cx, cy + 28);
  ctx.restore();
  ctx.restore();

  // Masked Editorial Typography: "Website Lama Bikin Pelanggan Kabur?"
  const r1 = progress(t, 0.25, 1.05);
  const r2 = progress(t, 0.42, 1.22);
  const r3 = progress(t, 0.60, 1.40);
  const rSub = easeOutQuint(progress(t, 0.95, 1.75));

  if (isVertical) {
    const ty = 850;
    const maxW = w - padX * 2;
    drawMaskedLine(ctx, "Website Lama", padX, ty, maxW, fontDisplay(assets.fonts, 800, 84), "#F4F4F6", r1);
    drawMaskedLine(ctx, "Bikin Pelanggan", padX, ty + 98, maxW, fontDisplay(assets.fonts, 800, 84), "#F4F4F6", r2);
    drawMaskedLine(ctx, "Kabur?", padX, ty + 196, maxW, fontEditorialSerif(94, true), "#EF4444", r3);

    ctx.save();
    ctx.globalAlpha = rSub;
    ctx.fillStyle = "#8E929F";
    ctx.font = fontBody(assets.fonts, 400, 27);
    ctx.textAlign = "left";
    ctx.textBaseline = "top";
    drawWrappedText(
      ctx,
      "Tampilan kusam, lambat dibuka, dan membingungkan di HP membuat calon klien ragu sebelum sempat menghubungi Anda.",
      padX,
      ty + 332 + (1 - rSub) * 20,
      maxW,
      42,
      3
    );
    ctx.restore();
  } else {
    const ty = 310;
    const maxW = 720;
    drawMaskedLine(ctx, "Website Lama", padX, ty, maxW, fontDisplay(assets.fonts, 800, 74), "#F4F4F6", r1);
    drawMaskedLine(ctx, "Bikin Pelanggan", padX, ty + 86, maxW, fontDisplay(assets.fonts, 800, 74), "#F4F4F6", r2);
    drawMaskedLine(ctx, "Kabur?", padX, ty + 172, maxW, fontEditorialSerif(84, true), "#EF4444", r3);

    ctx.save();
    ctx.globalAlpha = rSub;
    ctx.fillStyle = "#8E929F";
    ctx.font = fontBody(assets.fonts, 400, 22);
    ctx.textAlign = "left";
    ctx.textBaseline = "top";
    drawWrappedText(
      ctx,
      "Kesan pertama menentukan apakah calon klien percaya pada bisnis Anda — atau langsung berpindah ke kompetitor.",
      padX,
      ty + 292 + (1 - rSub) * 18,
      maxW - 40,
      34,
      3
    );
    ctx.restore();
  }

  drawSubtleGrain(ctx, w, h);
}

// ── SCENE 2 (5 – 10s): STARK STUDIO WHITE CHAPTER ("Saatnya Tampil Beda.") ────

function drawScene2StandOut(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  t: number,
  assets: PromoAssets
) {
  const localT = Math.max(0, t - 4.65);
  const isVertical = h > w;
  const padX = isVertical ? 72 : 96;

  // Stark Apple/Linear Studio Paper White
  ctx.fillStyle = PAPER_LIGHT;
  ctx.fillRect(0, 0, w, h);

  drawEditorialCornerHeader(ctx, w, h, "02 / 05  —  STANDAR BARU BISNIS", "WEB & SYSTEM DESIGN", true, assets.fonts);

  const r1 = progress(localT, 0.25, 1.05);
  const r2 = progress(localT, 0.42, 1.25);
  const winRise = easeOutQuint(progress(localT, 0.45, 1.55));

  if (isVertical) {
    drawMaskedLine(ctx, "Saatnya", padX, 200, w - padX * 2, fontDisplay(assets.fonts, 800, 92), INK_DARK, r1);
    drawMaskedLine(ctx, "Tampil Beda.", padX, 304, w - padX * 2, fontEditorialSerif(98, true), COBALT, r2);

    const winW = w - padX * 2;
    const winH = 740;
    const winY = 475 + (1 - winRise) * 90;
    drawStudioBrowserWindow(
      ctx,
      padX,
      winY,
      winW,
      winH,
      "degivasukses.com",
      assets.shots.degiva,
      "corporate",
      assets.fonts,
      true
    );

    // Minimal clean caption below window
    ctx.save();
    ctx.globalAlpha = winRise;
    ctx.fillStyle = "#52525B";
    ctx.font = fontBody(assets.fonts, 500, 26);
    ctx.textAlign = "left";
    ctx.textBaseline = "top";
    drawWrappedText(
      ctx,
      "Dirancang bersih, meyakinkan, dan merepresentasikan kualitas bisnis Anda yang sesungguhnya.",
      padX,
      winY + winH + 54,
      winW,
      40,
      3
    );
    ctx.restore();

    const curT = easeInOutQuint(progress(localT, 1.4, 3.2));
    drawStudioCursor(
      ctx,
      lerp(w * 0.78, w * 0.48, curT),
      lerp(winY + 520, winY + 280, curT),
      1.15,
      progress(localT, 2.7, 3.4),
      "Josua Studio",
      assets.fonts
    );
  } else {
    // 16:9 Editorial Centered Headline + Rising Wide Studio Browser Showcase
    drawMaskedLine(ctx, "Saatnya Tampil Beda.", w / 2, 128, w - 220, fontDisplay(assets.fonts, 800, 82), INK_DARK, r1, "center");

    ctx.save();
    ctx.globalAlpha = easeOutQuint(r2);
    ctx.fillStyle = "#52525B";
    ctx.font = fontBody(assets.fonts, 400, 24);
    ctx.textAlign = "center";
    ctx.textBaseline = "top";
    ctx.fillText(
      "Hadirkan wajah digital yang bersih, cepat, dan langsung membangun kepercayaan klien.",
      w / 2,
      232
    );
    ctx.restore();

    const winW = 1220;
    const winH = 660;
    const winX = (w - winW) / 2;
    const winY = 316 + (1 - winRise) * 110;
    drawStudioBrowserWindow(
      ctx,
      winX,
      winY,
      winW,
      winH,
      "degivasukses.com",
      assets.shots.degiva,
      "corporate",
      assets.fonts,
      true
    );

    const curT = easeInOutQuint(progress(localT, 1.4, 3.2));
    drawStudioCursor(
      ctx,
      lerp(winX + 960, winX + 420, curT),
      lerp(winY + 420, winY + 240, curT),
      1.15,
      progress(localT, 2.7, 3.4),
      "Josua Studio",
      assets.fonts
    );
  }

  drawSubtleGrain(ctx, w, h, 0.018);
}

// ── SCENE 3 (10 – 20s): 4 UNHURRIED 2.5s STARTUP CRAFT & REAL WORK BEATS ─────

function drawScene3FooterPill(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  isLight: boolean,
  fonts: PromoFonts
) {
  const isVertical = h > w;
  const barY = isVertical ? h - 140 : h - 68;
  const pillW = isVertical ? w - 144 : 880;
  const pillH = isVertical ? 74 : 54;
  const px = (w - pillW) / 2;
  const py = barY - pillH / 2;

  ctx.save();
  drawRoundedRect(ctx, px, py, pillW, pillH, 999);
  ctx.fillStyle = isLight ? "#FFFFFF" : "#14161C";
  ctx.shadowColor = isLight ? "rgba(0,0,0,0.08)" : "rgba(0,0,0,0.4)";
  ctx.shadowBlur = 24;
  ctx.fill();
  ctx.shadowColor = "transparent";
  ctx.strokeStyle = isLight ? "rgba(9,9,11,0.08)" : "rgba(255,255,255,0.10)";
  ctx.lineWidth = 1;
  ctx.stroke();

  ctx.fillStyle = isLight ? INK_DARK : "#F4F4F6";
  ctx.font = fontBody(fonts, 600, isVertical ? 22 : 18);
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("Desain Modern   ·   Cepat   ·   Responsif   ·   SEO Friendly", w / 2, barY + 1);
  ctx.restore();
}

// Beat 3.1 (10.0 – 12.5s): Precision Figma/Framer Selection Canvas
function drawBeat31PrecisionDesign(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  t: number,
  assets: PromoAssets
) {
  const localT = Math.max(0, t - 9.45);
  const isVertical = h > w;
  const padX = isVertical ? 72 : 96;

  ctx.fillStyle = SURFACE_DARK;
  ctx.fillRect(0, 0, w, h);
  drawEditorialCornerHeader(ctx, w, h, "03 / 05  —  PROSES KREATIF", "TAILORED UI ARCHITECTURE", false, assets.fonts);

  // Subtle architectural dot grid (Framer/Figma canvas feel)
  ctx.fillStyle = "rgba(255,255,255,0.07)";
  for (let gx = 48; gx < w; gx += 48) {
    for (let gy = 140; gy < h - 140; gy += 48) {
      ctx.fillRect(gx, gy, 1.5, 1.5);
    }
  }

  const r1 = progress(localT, 0.2, 0.95);
  drawMaskedLine(
    ctx,
    "Dirancang Khusus Sesuai Karakter Bisnis.",
    padX,
    isVertical ? 188 : 124,
    w - padX * 2,
    fontDisplay(assets.fonts, 800, isVertical ? 54 : 52),
    "#F4F4F6",
    r1
  );

  // Artboard card being precision-aligned with Cobalt Figma bounding box + 4 handles!
  const snapP = easeSpring(progress(localT, 0.35, 1.65));
  const artW = isVertical ? w - padX * 2 : 1140;
  const artH = isVertical ? 780 : 540;
  const artX = (w - artW) / 2 + (1 - snapP) * 48;
  const artY = (isVertical ? 440 : 248) + (1 - snapP) * 32;

  drawStudioBrowserWindow(
    ctx,
    artX,
    artY,
    artW,
    artH,
    "sistem-operasional.app",
    assets.shots.ssm,
    "dashboard",
    assets.fonts,
    false
  );

  // Crisp 1.5px Cobalt Figma selection frame + corner squares + pixel dimension readout
  ctx.save();
  ctx.strokeStyle = COBALT;
  ctx.lineWidth = 2;
  ctx.strokeRect(artX - 2, artY - 2, artW + 4, artH + 4);

  const corners = [
    [artX - 7, artY - 7],
    [artX + artW - 3, artY - 7],
    [artX - 7, artY + artH - 3],
    [artX + artW - 3, artY + artH - 3],
  ];
  corners.forEach(([cx, cy]) => {
    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(cx, cy, 10, 10);
    ctx.strokeRect(cx, cy, 10, 10);
  });

  // Dimension badge underneath selection frame
  drawRoundedRect(ctx, artX + artW / 2 - 74, artY + artH + 14, 148, 30, 6);
  ctx.fillStyle = COBALT;
  ctx.fill();
  ctx.fillStyle = "#FFFFFF";
  ctx.font = fontBody(assets.fonts, 600, 13);
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("Custom Layout", artX + artW / 2, artY + artH + 29.5);
  ctx.restore();

  drawStudioCursor(ctx, artX + artW - 4, artY + artH - 4, 1.1, 0, "Layout Precision", assets.fonts);
  drawScene3FooterPill(ctx, w, h, false, assets.fonts);
  drawSubtleGrain(ctx, w, h);
}

// Beat 3.2 (12.5 – 15.0s): Light Multi-Device Pairing (macOS Window + Titanium iPhone)
function drawBeat32ResponsiveDevices(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  t: number,
  assets: PromoAssets
) {
  const localT = Math.max(0, t - 12.2);
  const isVertical = h > w;
  const padX = isVertical ? 72 : 96;

  ctx.fillStyle = PAPER_LIGHT;
  ctx.fillRect(0, 0, w, h);
  drawEditorialCornerHeader(ctx, w, h, "03 / 05  —  MULTI-PERANGKAT", "DESKTOP · TABLET · MOBILE", true, assets.fonts);

  const r1 = progress(localT, 0.15, 0.85);
  drawMaskedLine(
    ctx,
    "Nyaman Diakses di Laptop Maupun HP.",
    padX,
    isVertical ? 188 : 120,
    w - padX * 2,
    fontDisplay(assets.fonts, 800, isVertical ? 54 : 52),
    INK_DARK,
    r1
  );

  const deskIn = easeOutQuint(progress(localT, 0.2, 1.1));
  const phoneIn = easeSpring(progress(localT, 0.4, 1.4));

  if (isVertical) {
    const winW = w - padX * 2;
    const winH = 540;
    const winY = 390 + (1 - deskIn) * 50;
    drawStudioBrowserWindow(
      ctx,
      padX,
      winY,
      winW,
      winH,
      "restoran-terpadu.app",
      assets.shots.fnb,
      "pos",
      assets.fonts,
      true
    );

    // Overlapping Titanium iPhone bottom-right
    const phW = 360;
    const phH = 690;
    const phX = w - padX - phW - 16;
    const phY = 820 + (1 - phoneIn) * 80;
    drawStudioPhoneMockup(ctx, phX, phY, phW, phH, assets.shots.jofin, assets.fonts);
  } else {
    const winW = 1080;
    const winH = 610;
    const winX = padX + 40;
    const winY = 238 + (1 - deskIn) * 54;
    drawStudioBrowserWindow(
      ctx,
      winX,
      winY,
      winW,
      winH,
      "restoran-terpadu.app",
      assets.shots.fnb,
      "pos",
      assets.fonts,
      true
    );

    const phW = 310;
    const phH = 610;
    const phX = w - padX - phW - 48;
    const phY = 262 + (1 - phoneIn) * 85;
    drawStudioPhoneMockup(ctx, phX, phY, phW, phH, assets.shots.jofin, assets.fonts);
  }

  drawScene3FooterPill(ctx, w, h, true, assets.fonts);
  drawSubtleGrain(ctx, w, h, 0.018);
}

// Beat 3.3 (15.0 – 17.5s): Kinematic Portfolio Showcase Filmstrip (Real Built Projects!)
function drawBeat33RealWorksReel(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  t: number,
  assets: PromoAssets
) {
  const localT = Math.max(0, t - 14.7);
  const isVertical = h > w;
  const padX = isVertical ? 72 : 96;

  ctx.fillStyle = SURFACE_DARK;
  ctx.fillRect(0, 0, w, h);
  drawEditorialCornerHeader(ctx, w, h, "03 / 05  —  PORTOFOLIO KARYA NYATA", "BUILT & DEPLOYED", false, assets.fonts);

  const r1 = progress(localT, 0.15, 0.85);
  drawMaskedLine(
    ctx,
    "Solusi Nyata yang Sudah Kami Bangun.",
    padX,
    isVertical ? 188 : 118,
    w - padX * 2,
    fontDisplay(assets.fonts, 800, isVertical ? 54 : 52),
    "#F4F4F6",
    r1
  );

  if (isVertical) {
    // 3 stacked crisp editorial work cards with live preview thumbnail on left
    const startY = 380;
    const cardW = w - padX * 2;
    const cardH = 365;
    const gap = 30;

    SHOWCASE_WORKS.slice(0, 3).forEach((work, i) => {
      const cIn = easeOutQuint(progress(localT, 0.2 + i * 0.18, 1.0 + i * 0.18));
      const cy = startY + i * (cardH + gap) + (1 - cIn) * 44;

      ctx.save();
      ctx.globalAlpha = cIn;
      drawRoundedRect(ctx, padX, cy, cardW, cardH, 24);
      ctx.fillStyle = CARD_DARK;
      ctx.fill();
      ctx.strokeStyle = "rgba(255,255,255,0.09)";
      ctx.lineWidth = 1.5;
      ctx.stroke();

      ctx.fillStyle = "#8E929F";
      ctx.font = fontBody(assets.fonts, 600, 16);
      ctx.textAlign = "left";
      ctx.textBaseline = "top";
      ctx.fillText(`${work.num}   —   ${work.category}`, padX + 34, cy + 32);

      ctx.fillStyle = "#F4F4F6";
      ctx.font = fontDisplay(assets.fonts, 800, 34);
      ctx.fillText(work.title, padX + 34, cy + 70);

      ctx.fillStyle = "#A1A1AA";
      ctx.font = fontBody(assets.fonts, 400, 23);
      drawWrappedText(ctx, work.summary, padX + 34, cy + 126, cardW - 68, 34, 2);

      // Clean preview strip inside card bottom
      drawStudioBrowserWindow(
        ctx,
        padX + 34,
        cy + 208,
        cardW - 68,
        134,
        work.domain,
        assets.shots[work.shotKey],
        work.variant,
        assets.fonts,
        false
      );
      ctx.restore();
    });
  } else {
    // Smooth gliding horizontal 3-card studio showcase
    const glide = (localT * 38);
    const cardW = 580;
    const cardH = 610;
    const gap = 36;
    const startX = padX - glide * 0.6;
    const cy = 232;

    SHOWCASE_WORKS.forEach((work, i) => {
      const cIn = easeOutQuint(progress(localT, 0.15 + i * 0.14, 0.95 + i * 0.14));
      const cx = startX + i * (cardW + gap);
      if (cx + cardW < -40 || cx > w + 40) return;

      ctx.save();
      ctx.globalAlpha = cIn;
      const yPos = cy + (1 - cIn) * 40;
      drawRoundedRect(ctx, cx, yPos, cardW, cardH, 24);
      ctx.fillStyle = CARD_DARK;
      ctx.fill();
      ctx.strokeStyle = "rgba(255,255,255,0.09)";
      ctx.lineWidth = 1.5;
      ctx.stroke();

      ctx.fillStyle = "#8E929F";
      ctx.font = fontBody(assets.fonts, 600, 14);
      ctx.textAlign = "left";
      ctx.textBaseline = "top";
      ctx.fillText(`${work.num}   —   ${work.category}`, cx + 32, yPos + 28);

      ctx.fillStyle = "#F4F4F6";
      drawMaskedLine(ctx, work.title, cx + 32, yPos + 60, cardW - 64, fontDisplay(assets.fonts, 800, 28), "#F4F4F6", 1);

      ctx.fillStyle = "#A1A1AA";
      ctx.font = fontBody(assets.fonts, 400, 18);
      drawWrappedText(ctx, work.summary, cx + 32, yPos + 106, cardW - 64, 27, 2);

      drawStudioBrowserWindow(
        ctx,
        cx + 28,
        yPos + 184,
        cardW - 56,
        398,
        work.domain,
        assets.shots[work.shotKey],
        work.variant,
        assets.fonts,
        false
      );
      ctx.restore();
    });
  }

  drawScene3FooterPill(ctx, w, h, false, assets.fonts);
  drawSubtleGrain(ctx, w, h);
}

// Beat 3.4 (17.5 – 20.0s): Architectural Value Bento + Interactive Cursor Trigger
function drawBeat34BusinessPillars(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  t: number,
  assets: PromoAssets
) {
  const localT = Math.max(0, t - 17.25);
  const isVertical = h > w;
  const padX = isVertical ? 72 : 96;

  ctx.fillStyle = SURFACE_DARK;
  ctx.fillRect(0, 0, w, h);
  drawEditorialCornerHeader(ctx, w, h, "03 / 05  —  STANDAR KUALITAS", "END-TO-END DELIVERY", false, assets.fonts);

  const r1 = progress(localT, 0.12, 0.8);
  drawMaskedLine(
    ctx,
    "Terima Beres, Fokus Kembangkan Bisnis.",
    padX,
    isVertical ? 188 : 118,
    w - padX * 2,
    fontDisplay(assets.fonts, 800, isVertical ? 52 : 52),
    "#F4F4F6",
    r1
  );

  const items = [
    {
      num: "01",
      title: "Citra Brand Naik Kelas",
      desc: "Desain eksklusif dan bersih yang langsung meningkatkan kredibilitas perusahaan Anda.",
    },
    {
      num: "02",
      title: "Alur Pelanggan Praktis",
      desc: "Pengunjung mudah melihat layanan, memesan, atau langsung terhubung ke WhatsApp Anda.",
    },
    {
      num: "03",
      title: "Mudah Dicari di Google",
      desc: "Struktur halaman cepat dan teroptimasi SEO agar bisnis lebih mudah ditemukan calon klien.",
    },
  ];

  if (isVertical) {
    const startY = 390;
    const cardW = w - padX * 2;
    const cardH = 315;
    const gap = 28;
    items.forEach((it, idx) => {
      const cIn = easeOutQuint(progress(localT, 0.18 + idx * 0.15, 0.9 + idx * 0.15));
      const cy = startY + idx * (cardH + gap) + (1 - cIn) * 38;
      ctx.save();
      ctx.globalAlpha = cIn;
      drawRoundedRect(ctx, padX, cy, cardW, cardH, 24);
      ctx.fillStyle = CARD_DARK;
      ctx.fill();
      ctx.strokeStyle = "rgba(255,255,255,0.09)";
      ctx.lineWidth = 1.5;
      ctx.stroke();

      ctx.fillStyle = COBALT;
      ctx.font = fontDisplay(assets.fonts, 800, 22);
      ctx.textAlign = "left";
      ctx.textBaseline = "top";
      ctx.fillText(it.num, padX + 40, cy + 40);

      ctx.fillStyle = "#F4F4F6";
      ctx.font = fontDisplay(assets.fonts, 800, 38);
      ctx.fillText(it.title, padX + 40, cy + 92);

      ctx.fillStyle = "#A1A1AA";
      ctx.font = fontBody(assets.fonts, 400, 26);
      drawWrappedText(ctx, it.desc, padX + 40, cy + 158, cardW - 80, 40, 3);
      ctx.restore();
    });
  } else {
    const gap = 32;
    const cardW = (w - padX * 2 - gap * 2) / 3;
    const cardH = 480;
    const cy = 248;
    items.forEach((it, idx) => {
      const cIn = easeOutQuint(progress(localT, 0.16 + idx * 0.14, 0.88 + idx * 0.14));
      const cx = padX + idx * (cardW + gap);
      const yPos = cy + (1 - cIn) * 40;
      ctx.save();
      ctx.globalAlpha = cIn;
      drawRoundedRect(ctx, cx, yPos, cardW, cardH, 24);
      ctx.fillStyle = CARD_DARK;
      ctx.fill();
      ctx.strokeStyle = "rgba(255,255,255,0.09)";
      ctx.lineWidth = 1.5;
      ctx.stroke();

      ctx.fillStyle = COBALT;
      ctx.font = fontDisplay(assets.fonts, 800, 20);
      ctx.textAlign = "left";
      ctx.textBaseline = "top";
      ctx.fillText(it.num, cx + 38, yPos + 42);

      ctx.fillStyle = "#F4F4F6";
      ctx.font = fontDisplay(assets.fonts, 800, 34);
      drawWrappedText(ctx, it.title, cx + 38, yPos + 114, cardW - 76, 44, 2);

      ctx.fillStyle = "#A1A1AA";
      ctx.font = fontBody(assets.fonts, 400, 22);
      drawWrappedText(ctx, it.desc, cx + 38, yPos + 232, cardW - 76, 35, 4);
      ctx.restore();
    });
  }

  // Interactive white studio pill button clicked by cursor at t = 19.52s
  const btnW = isVertical ? 380 : 320;
  const btnH = isVertical ? 70 : 60;
  const btnX = w / 2 - btnW / 2;
  const btnY = isVertical ? 1485 : 805;
  const clicked = t >= 19.5;

  drawRoundedRect(ctx, btnX, btnY, btnW, btnH, 999);
  ctx.fillStyle = clicked ? COBALT : "#FFFFFF";
  ctx.fill();
  ctx.fillStyle = clicked ? "#FFFFFF" : INK_DARK;
  ctx.font = fontBody(assets.fonts, 600, isVertical ? 23 : 20);
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("Lihat Dampak Bisnis   →", w / 2, btnY + btnH / 2 + 1);

  const curP = easeInOutQuint(progress(t, 18.7, 19.5));
  drawStudioCursor(
    ctx,
    lerp(w * 0.78, w / 2 + 64, curP),
    lerp(btnY + 140, btnY + btnH * 0.58, curP),
    clicked ? 0.88 : 1.15,
    progress(t, 19.5, 19.9)
  );

  drawSubtleGrain(ctx, w, h);
}

// ── SCENE 4 (20 – 26s): WARM EDITORIAL STONE CHAPTER ("Bisnismu Layak...") ────

function drawScene4Impact(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  t: number,
  assets: PromoAssets
) {
  const localT = Math.max(0, t - 19.65);
  const isVertical = h > w;
  const padX = isVertical ? 72 : 96;

  // Warm editorial stone paper (Stripe / Notion / Apple human chapter)
  ctx.fillStyle = PAPER_WARM;
  ctx.fillRect(0, 0, w, h);
  drawEditorialCornerHeader(ctx, w, h, "04 / 05  —  DAMPAK NYATA", "PARTNER DIGITAL ANDA", true, assets.fonts);

  const r1 = progress(localT, 0.25, 1.05);
  const r2 = progress(localT, 0.42, 1.25);
  const portraitIn = easeOutQuint(progress(localT, 0.2, 1.35));

  // Josua Portrait cleanly anchored with warm editorial framing
  if (assets.portrait) {
    const pxCenter = isVertical ? w * 0.5 : w * 0.27;
    const pH = isVertical ? h * 0.41 : h * 0.82;
    const pW = pH * (assets.portrait.naturalWidth / assets.portrait.naturalHeight);
    const pX = pxCenter - pW / 2;
    const pY = (isVertical ? 1020 : h + 14) - pH + (1 - portraitIn) * 60;

    ctx.save();
    ctx.globalAlpha = portraitIn;
    ctx.drawImage(assets.portrait, pX, pY, pW, pH);

    const fadeH = 150;
    const fade = ctx.createLinearGradient(0, pY + pH - fadeH, 0, pY + pH + 8);
    fade.addColorStop(0, "rgba(244, 243, 239, 0)");
    fade.addColorStop(1, PAPER_WARM);
    ctx.fillStyle = fade;
    ctx.fillRect(pX - 30, pY + pH - fadeH, pW + 60, fadeH + 20);
    ctx.restore();
  }

  // Headline
  const headX = isVertical ? padX : w * 0.48;
  const headW = isVertical ? w - padX * 2 : w * 0.45;
  const headY = isVertical ? 176 : 148;

  drawMaskedLine(
    ctx,
    "Bisnismu Layak Punya",
    headX,
    headY,
    headW,
    fontDisplay(assets.fonts, 800, isVertical ? 68 : 60),
    INK_DARK,
    r1
  );
  drawMaskedLine(
    ctx,
    "Website Terbaik.",
    headX,
    headY + (isVertical ? 80 : 72),
    headW,
    fontEditorialSerif(isVertical ? 78 : 70, true),
    COBALT,
    r2
  );

  // Clean macOS/iOS Notification Cards with soft real elevation shadows
  const notifications = [
    {
      time: 0.95,
      tag: "PESAN BARU",
      title: "Permintaan Konsultasi Klien Masuk",
      sub: "Calon pelanggan menghubungi langsung melalui halaman website Anda.",
    },
    {
      time: 1.95,
      tag: "OPERASIONAL",
      title: "Pesanan & Jadwal Tercatat Rapi",
      sub: "Semua transaksi bisnis tersimpan otomatis tanpa perlu rekap manual.",
    },
    {
      time: 2.95,
      tag: "KREDIBILITAS",
      title: "Profil Bisnis Tampil Meyakinkan",
      sub: "Katalog layanan & portofolio siap diakses klien kapan saja.",
    },
  ];

  const listX = isVertical ? padX : w * 0.48;
  const listW = isVertical ? w - padX * 2 : w * 0.44;
  const listY = isVertical ? 1045 : 356;
  const cardH = isVertical ? 210 : 184;
  const gap = 24;

  notifications.forEach((n, idx) => {
    const pop = easeSpring(progress(localT, n.time, n.time + 0.85));
    if (pop <= 0.01) return;
    const ny = listY + idx * (cardH + gap) + (1 - pop) * 44;

    ctx.save();
    ctx.globalAlpha = clamp(pop);

    drawRoundedRect(ctx, listX, ny, listW, cardH, 22);
    ctx.shadowColor = "rgba(9, 9, 11, 0.08)";
    ctx.shadowBlur = 32;
    ctx.shadowOffsetY = 12;
    ctx.fillStyle = "#FFFFFF";
    ctx.fill();
    ctx.shadowColor = "transparent";
    ctx.strokeStyle = "rgba(9, 9, 11, 0.07)";
    ctx.lineWidth = 1;
    ctx.stroke();

    // Minimal emerald check circle
    ctx.fillStyle = "rgba(22, 163, 74, 0.12)";
    ctx.beginPath();
    ctx.arc(listX + 46, ny + 54, 20, 0, Math.PI * 2);
    ctx.fill();
    drawVectorCheck(ctx, listX + 46, ny + 54, 15, EMERALD);

    ctx.textAlign = "left";
    ctx.textBaseline = "top";
    ctx.fillStyle = "#71717A";
    ctx.font = fontBody(assets.fonts, 600, 14);
    ctx.fillText(n.tag, listX + 82, ny + 30);

    ctx.fillStyle = INK_DARK;
    ctx.font = fontDisplay(assets.fonts, 700, isVertical ? 28 : 25);
    ctx.fillText(n.title, listX + 82, ny + 54);

    ctx.fillStyle = "#52525B";
    ctx.font = fontBody(assets.fonts, 400, isVertical ? 22 : 19);
    drawWrappedText(ctx, n.sub, listX + 82, ny + 102, listW - 114, isVertical ? 32 : 28, 2);
    ctx.restore();
  });

  drawSubtleGrain(ctx, w, h, 0.018);
}

// ── SCENE 5 (26 – 30s): MINIMAL MATTE-OBSIDIAN BRAND FINALE ───────────────────

function drawScene5Cta(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  t: number,
  assets: PromoAssets
) {
  const localT = Math.max(0, t - 25.6);
  const isVertical = h > w;
  const padX = isVertical ? 72 : 120;

  ctx.fillStyle = INK_DARK;
  ctx.fillRect(0, 0, w, h);

  // Subtle refined studio overhead glow
  const glow = ctx.createRadialGradient(w / 2, h * 0.42, 10, w / 2, h * 0.42, Math.max(w, h) * 0.52);
  glow.addColorStop(0, "rgba(37, 99, 235, 0.16)");
  glow.addColorStop(1, "rgba(9, 9, 11, 0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, w, h);

  drawEditorialCornerHeader(ctx, w, h, "05 / 05  —  MULAI DISKUSI", "JAKARTA, INDONESIA", false, assets.fonts);

  const logoIn = easeSpring(progress(localT, 0.2, 1.1));
  const r1 = progress(localT, 0.35, 1.15);
  const r2 = progress(localT, 0.50, 1.30);
  const btnIn = easeOutQuint(progress(localT, 0.72, 1.5));
  const gentleBreath = 0.5 + 0.5 * Math.sin(localT * Math.PI * 2);

  const cy = h * 0.47;

  // Apple App-Icon style matte glass badge for JR Logo (zero cheesy spinning neon arcs!)
  const badgeSize = isVertical ? 124 : 106;
  const badgeY = cy - (isVertical ? 320 : 230);
  ctx.save();
  ctx.globalAlpha = clamp(logoIn);
  ctx.translate(w / 2, badgeY);
  ctx.scale(0.86 + 0.14 * clamp(logoIn), 0.86 + 0.14 * clamp(logoIn));

  drawRoundedRect(ctx, -badgeSize / 2, -badgeSize / 2, badgeSize, badgeSize, 30);
  ctx.fillStyle = "#14161D";
  ctx.shadowColor = "rgba(0,0,0,0.5)";
  ctx.shadowBlur = 40;
  ctx.shadowOffsetY = 16;
  ctx.fill();
  ctx.shadowColor = "transparent";
  ctx.strokeStyle = "rgba(255,255,255,0.14)";
  ctx.lineWidth = 1.5;
  ctx.stroke();

  if (assets.logo) {
    const lh = badgeSize * 0.54;
    const lw = (assets.logo.naturalWidth / assets.logo.naturalHeight) * lh;
    ctx.drawImage(assets.logo, -lw / 2, -lh / 2, lw, lh);
  }
  ctx.restore();

  // Editorial Headline: "Konsultasi Gratis Sekarang!"
  if (isVertical) {
    drawMaskedLine(
      ctx,
      "Konsultasi Gratis",
      w / 2,
      cy - 135,
      w - padX * 2,
      fontDisplay(assets.fonts, 800, 84),
      "#F4F4F6",
      r1,
      "center"
    );
    drawMaskedLine(
      ctx,
      "Sekarang.",
      w / 2,
      cy - 36,
      w - padX * 2,
      fontEditorialSerif(94, true),
      "#F4F4F6",
      r2,
      "center"
    );
  } else {
    drawMaskedLine(
      ctx,
      "Konsultasi Gratis Sekarang.",
      w / 2,
      cy - 88,
      w - padX * 2,
      fontDisplay(assets.fonts, 800, 78),
      "#F4F4F6",
      r1,
      "center"
    );
  }

  // Sub-hook inviting them to explore live demos & services
  ctx.save();
  ctx.globalAlpha = btnIn;
  ctx.fillStyle = "#A1A1AA";
  ctx.font = fontBody(assets.fonts, 400, isVertical ? 26 : 23);
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(
    "Lihat contoh website live & detail layanan lengkap di portofolio kami:",
    w / 2,
    cy + (isVertical ? 105 : 44)
  );

  // High-contrast Pure White Studio Pill CTA ("Hubungi Kami")
  const btnW = isVertical ? 480 : 410;
  const btnH = isVertical ? 98 : 84;
  const btnY = cy + (isVertical ? 215 : 138) + (1 - btnIn) * 24;

  ctx.save();
  ctx.translate(w / 2, btnY);
  const s = 1 + gentleBreath * 0.02;
  ctx.scale(s, s);

  drawRoundedRect(ctx, -btnW / 2, -btnH / 2, btnW, btnH, 999);
  ctx.shadowColor = `rgba(255, 255, 255, ${0.12 + gentleBreath * 0.12})`;
  ctx.shadowBlur = 36;
  ctx.fillStyle = "#FFFFFF";
  ctx.fill();
  ctx.shadowColor = "transparent";

  ctx.fillStyle = INK_DARK;
  ctx.font = fontDisplay(assets.fonts, 800, isVertical ? 32 : 28);
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("Hubungi Kami", -18, 1);
  drawVectorArrowUpRight(ctx, btnW / 2 - 58, 0, 20, INK_DARK);
  ctx.restore();

  // Clean URL & Socials
  ctx.fillStyle = "#F4F4F6";
  ctx.font = fontDisplay(assets.fonts, 700, isVertical ? 32 : 26);
  ctx.fillText("www.josuaronaldo.my.id", w / 2, btnY + (isVertical ? 108 : 84));

  ctx.fillStyle = "#71717A";
  ctx.font = fontBody(assets.fonts, 500, isVertical ? 21 : 18);
  ctx.fillText(
    "Instagram @josua_ronaldo_   ·   LinkedIn josua-ronaldo",
    w / 2,
    btnY + (isVertical ? 158 : 126)
  );
  ctx.restore();

  drawSubtleGrain(ctx, w, h);
}

// ── Pro Editorial Transition Director (Varied, Clean, Zero Neon Lasers) ──────

function composeEditorialTimeline(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  t: number,
  assets: PromoAssets
) {
  const maxDiag = Math.hypot(w, h);

  if (t < 4.65) {
    drawScene1Hook(ctx, w, h, t, assets);
    return;
  }

  // TRANSITION 1 (4.65 – 5.25s): Stark Studio Paper-White Architectural Wipe Upward
  if (t < 5.25) {
    const p = easeInOutQuint(progress(t, 4.65, 5.25));
    ctx.save();
    ctx.translate(0, -p * h * 0.22);
    drawScene1Hook(ctx, w, h, t, assets);
    ctx.restore();

    const revealY = (1 - p) * h;
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, revealY, w, h - revealY);
    ctx.clip();
    ctx.translate(0, (1 - p) * 60);
    drawScene2StandOut(ctx, w, h, t, assets);
    ctx.restore();
    return;
  }

  if (t < 9.45) {
    drawScene2StandOut(ctx, w, h, t, assets);
    return;
  }

  // TRANSITION 2 (9.45 – 10.10s): Seamless Camera Zoom-Through Browser Viewport
  if (t < 10.10) {
    const p = easeInOutQuint(progress(t, 9.45, 10.10));

    ctx.save();
    const zoom = 1 + p * 3.2;
    ctx.translate(w / 2, h * 0.56);
    ctx.scale(zoom, zoom);
    ctx.translate(-w / 2, -h * 0.56);
    drawScene2StandOut(ctx, w, h, t, assets);
    ctx.restore();

    const inP = easeOutExpo(progress(p, 0.22, 1.0));
    if (inP > 0.01) {
      const pw = lerp(w * 0.36, w, inP);
      const ph = lerp(h * 0.36, h, inP);
      ctx.save();
      drawRoundedRect(ctx, (w - pw) / 2, (h - ph) / 2, pw, ph, lerp(28, 0, inP));
      ctx.clip();
      drawBeat31PrecisionDesign(ctx, w, h, t, assets);
      ctx.restore();
    }
    return;
  }

  if (t < 12.20) {
    drawBeat31PrecisionDesign(ctx, w, h, t, assets);
    return;
  }

  // TRANSITION 3 (12.20 – 12.80s): Parallax Horizontal Editorial Card Push-Over (Dark -> Light)
  if (t < 12.80) {
    const p = easeInOutQuint(progress(t, 12.20, 12.80));
    ctx.save();
    ctx.translate(-p * w * 0.28, 0);
    drawBeat31PrecisionDesign(ctx, w, h, t, assets);
    ctx.restore();

    // Subtle drop shadow under incoming light sheet
    const inX = (1 - p) * w;
    ctx.fillStyle = "rgba(0, 0, 0, 0.45)";
    ctx.fillRect(inX - 36, 0, 36, h);

    ctx.save();
    ctx.beginPath();
    ctx.rect(inX, 0, w - inX, h);
    ctx.clip();
    ctx.translate(inX * 0.15, 0);
    drawBeat32ResponsiveDevices(ctx, w, h, t, assets);
    ctx.restore();
    return;
  }

  if (t < 14.70) {
    drawBeat32ResponsiveDevices(ctx, w, h, t, assets);
    return;
  }

  // TRANSITION 4 (14.70 – 15.30s): Clean Matte Center Split Reveal (Light -> Dark)
  if (t < 15.30) {
    const p = easeInOutQuint(progress(t, 14.70, 15.30));
    drawBeat33RealWorksReel(ctx, w, h, t, assets);

    const slide = p * (w * 0.52);
    const doorW = Math.max(0, w / 2 - slide);

    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, doorW, h);
    ctx.clip();
    ctx.translate(-slide, 0);
    drawBeat32ResponsiveDevices(ctx, w, h, t, assets);
    ctx.restore();

    ctx.save();
    ctx.beginPath();
    ctx.rect(w / 2 + slide, 0, doorW, h);
    ctx.clip();
    ctx.translate(slide, 0);
    drawBeat32ResponsiveDevices(ctx, w, h, t, assets);
    ctx.restore();
    return;
  }

  if (t < 17.20) {
    drawBeat33RealWorksReel(ctx, w, h, t, assets);
    return;
  }

  // TRANSITION 5 (17.20 – 17.80s): 3-Column Staggered Architectural Step Wipe
  if (t < 17.80) {
    const p = progress(t, 17.20, 17.80);
    drawBeat33RealWorksReel(ctx, w, h, t, assets);

    const cols = 3;
    const colW = Math.ceil(w / cols) + 2;
    ctx.save();
    ctx.beginPath();
    for (let c = 0; c < cols; c++) {
      const cp = easeInOutQuint(clamp((p - c * 0.1) / 0.8));
      const ch = cp * h;
      ctx.rect(c * (w / cols), h - ch, colW, ch);
    }
    ctx.clip();
    drawBeat34BusinessPillars(ctx, w, h, t, assets);
    ctx.restore();
    return;
  }

  if (t < 19.52) {
    drawBeat34BusinessPillars(ctx, w, h, t, assets);
    return;
  }

  // TRANSITION 6 (19.52 – 20.25s): Tactile Cursor-Click Circular Iris -> Warm Stone Scene 4
  if (t < 20.25) {
    const p = easeInOutQuint(progress(t, 19.52, 20.25));
    drawBeat34BusinessPillars(ctx, w, h, t, assets);

    const originX = w / 2 + 64;
    const originY = h > w ? 1520 : 835;
    const r = p * maxDiag * 1.05;

    ctx.save();
    ctx.beginPath();
    ctx.arc(originX, originY, Math.max(2, r), 0, Math.PI * 2);
    ctx.clip();
    drawScene4Impact(ctx, w, h, t, assets);
    ctx.restore();
    return;
  }

  if (t < 25.55) {
    drawScene4Impact(ctx, w, h, t, assets);
    return;
  }

  // TRANSITION 7 (25.55 – 26.20s): Dual Matte Obsidian Architectural Shutters Closing Inward -> CTA
  if (t < 26.20) {
    const p = easeInOutQuint(progress(t, 25.55, 26.20));
    drawScene4Impact(ctx, w, h, t, assets);

    const panelH = Math.ceil((h / 2) * p) + 2;
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, w, panelH);
    ctx.rect(0, h - panelH, w, panelH);
    ctx.clip();
    drawScene5Cta(ctx, w, h, t, assets);
    ctx.restore();
    return;
  }

  drawScene5Cta(ctx, w, h, t, assets);
}

// ── Main Frame Entry Point ────────────────────────────────────────────────────

export function renderPromoFrame(
  ctx: CanvasRenderingContext2D,
  aspect: PromoAspect,
  frameIndex: number,
  assets: PromoAssets,
  quality: PromoQuality = "1080p"
) {
  const logical = PROMO_LOGICAL_DIMENSIONS[aspect];
  const { scale } = getExportDimensions(aspect, quality);
  const t = clamp(frameIndex / PROMO_FPS, 0, PROMO_DURATION_SEC);

  ctx.save();
  ctx.scale(scale, scale);

  composeEditorialTimeline(ctx, logical.width, logical.height, t, assets);

  ctx.restore();
}
