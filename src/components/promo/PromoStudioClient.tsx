"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  Play,
  Pause,
  RotateCcw,
  Download,
  Smartphone,
  Monitor,
  Check,
  Copy,
  Loader2,
  X,
  Film,
  Volume2,
  VolumeX,
  Mic,
  Music,
  Sparkles,
} from "lucide-react";
import {
  PROMO_DURATION_SEC,
  PROMO_FPS,
  PROMO_LOGICAL_DIMENSIONS,
  PROMO_SCENES,
  PROMO_TOTAL_FRAMES,
  VOICEOVER_SCRIPT,
  loadPromoAssets,
  renderPromoFrame,
  type PromoAspect,
  type PromoAssets,
  type PromoQuality,
} from "@/lib/promo/render-promo-frame";
import {
  DEFAULT_BACKSOUND_URL,
  renderPromoAudioBuffer,
} from "@/lib/promo/synth-audio";
import { exportPromoVideo } from "@/lib/promo/mp4-muxer";

const SOCIAL_CAPTIONS = {
  reels: `Website lama bikin calon pelanggan ragu dan pindah ke kompetitor? ⚡

Saatnya tampil beda dengan website & sistem bisnis yang modern, cepat, nyaman dibuka di HP, dan mudah ditemukan di Google.

Mulai dari Website Profil Perusahaan, Katalog Produk, Sistem Kasir & Menu Restoran, Manajemen Stok, hingga Aplikasi Mobile — semua dirancang terima beres sesuai kebutuhan bisnis kamu.

Penasaran lihat contoh website live & detail layanan lengkapnya?
Cek langsung di 👉 josuaronaldo.my.id (link di bio) atau DM untuk konsultasi gratis!

#jasapembuatanwebsite #websitebisnis #companyprofile #digitalisasibisnis #umkmgodigital #jasabuatwebsite #bisnisonline #brandingbisnis`,
  linkedin: `Kesan pertama di dunia digital sering kali menentukan apakah calon klien yakin bekerja sama dengan bisnis Anda — atau justru beralih ke kompetitor.

Saya membantu pemilik bisnis dan perusahaan menghadirkan website serta sistem operasional yang modern, cepat, rapi di semua perangkat (HP, tablet, laptop), dan ramah pencarian Google — tanpa Anda perlu pusing memikirkan urusan teknisnya.

Beberapa solusi yang sudah kami bangun:
• Website Profil Perusahaan & Konstruksi (Live)
• Sistem Kasir, Menu Digital QR & Reservasi Restoran/Kafe
• Sistem Manajemen Stok Gudang, Servis & Operasional Cabang
• Aplikasi Mobile Booking Tiket & Pencatatan Keuangan

Ingin melihat langsung contoh karya live dan mendiskusikan kebutuhan bisnis Anda?
🌐 Jelajahi detail layanan & konsultasi gratis di: https://www.josuaronaldo.my.id

#WebsiteBisnis #DigitalisasiBisnis #CompanyProfile #PengembanganBisnis #UMKMIndonesia #SolusiDigital #BrandingPerusahaan`,
};

function formatTimecode(frame: number): string {
  const sec = frame / PROMO_FPS;
  const whole = Math.floor(sec);
  const tenths = Math.floor((sec - whole) * 10);
  return `00:${String(whole).padStart(2, "0")}.${tenths}`;
}

export default function PromoStudioClient() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const assetsRef = useRef<PromoAssets>({
    portrait: null,
    logo: null,
    shots: { degiva: null, ssm: null, fnb: null, jofin: null },
    fonts: { display: "Montserrat, sans-serif", body: "Poppins, sans-serif" },
  });
  const abortRef = useRef<AbortController | null>(null);
  const frameRef = useRef(0);

  // Web Audio live preview refs
  const audioCtxRef = useRef<AudioContext | null>(null);
  const audioSourceRef = useRef<AudioBufferSourceNode | null>(null);
  const renderedAudioRef = useRef<AudioBuffer | null>(null);

  const [aspect, setAspect] = useState<PromoAspect>("9:16");
  const [quality, setQuality] = useState<PromoQuality>("1080p");
  const [includeAudio, setIncludeAudio] = useState(true);
  const [includeUiSfx, setIncludeUiSfx] = useState(true);
  const [previewAudioOn, setPreviewAudioOn] = useState(false);

  const [bgBuffer, setBgBuffer] = useState<AudioBuffer | null>(null);
  const [bgFileName, setBgFileName] = useState("");
  const [bgStartSec, setBgStartSec] = useState(0);
  const [bgVolume, setBgVolume] = useState(0.85);

  const [voBuffer, setVoBuffer] = useState<AudioBuffer | null>(null);
  const [voFileName, setVoFileName] = useState("");

  const [assetsReady, setAssetsReady] = useState(false);
  const [isPlaying, setIsPlaying] = useState(true);
  const [currentFrame, setCurrentFrame] = useState(0);

  const [isExporting, setIsExporting] = useState(false);
  const [exportProgress, setExportProgress] = useState(0);
  const [exportStatus, setExportStatus] = useState("");
  const [exportError, setExportError] = useState("");
  const [lastExportInfo, setLastExportInfo] = useState("");

  const [copiedKey, setCopiedKey] = useState<"reels" | "linkedin" | "vo" | null>(null);

  const logicalDims = PROMO_LOGICAL_DIMENSIONS[aspect];

  // Load real portfolio assets
  useEffect(() => {
    let active = true;
    loadPromoAssets().then((loaded) => {
      if (!active) return;
      assetsRef.current = loaded;
      setAssetsReady(true);
    });
    return () => {
      active = false;
    };
  }, []);

  // Load optional default backsound from public/ if DEFAULT_BACKSOUND_URL is set
  useEffect(() => {
    if (!DEFAULT_BACKSOUND_URL) return;
    let active = true;
    (async () => {
      try {
        const res = await fetch(DEFAULT_BACKSOUND_URL);
        if (!res.ok) return;
        const arr = await res.arrayBuffer();
        const decCtx = new AudioContext();
        const decoded = await decCtx.decodeAudioData(arr);
        await decCtx.close();
        if (!active) return;
        setBgBuffer(decoded);
        setBgFileName(DEFAULT_BACKSOUND_URL.split("/").pop() || "default-backsound");
      } catch {
        // ignore missing default file
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  // Invalidate cached mixed audio whenever any audio mix setting changes
  useEffect(() => {
    renderedAudioRef.current = null;
  }, [bgBuffer, bgStartSec, bgVolume, includeUiSfx, voBuffer]);

  const stopPreviewAudio = useCallback(() => {
    try {
      audioSourceRef.current?.stop();
    } catch {
      // ignore already stopped
    }
    audioSourceRef.current = null;
  }, []);

  const startPreviewAudioAt = useCallback(
    async (offsetSec: number) => {
      stopPreviewAudio();
      if (!previewAudioOn || !includeAudio) return;

      if (!audioCtxRef.current) {
        audioCtxRef.current = new AudioContext();
      }
      if (audioCtxRef.current.state === "suspended") {
        await audioCtxRef.current.resume();
      }
      if (!renderedAudioRef.current) {
        renderedAudioRef.current = await renderPromoAudioBuffer({
          customBacksound: bgBuffer,
          backsoundStartSec: bgStartSec,
          backsoundVolume: bgVolume,
          includeUiSfx,
          voiceoverBuffer: voBuffer,
        });
      }

      const src = audioCtxRef.current.createBufferSource();
      src.buffer = renderedAudioRef.current;
      src.loop = true;
      src.connect(audioCtxRef.current.destination);
      const safeOffset = ((offsetSec % PROMO_DURATION_SEC) + PROMO_DURATION_SEC) % PROMO_DURATION_SEC;
      src.start(0, safeOffset);
      audioSourceRef.current = src;
    },
    [
      previewAudioOn,
      includeAudio,
      bgBuffer,
      bgStartSec,
      bgVolume,
      includeUiSfx,
      voBuffer,
      stopPreviewAudio,
    ]
  );

  // Stop audio on unmount
  useEffect(() => {
    return () => {
      stopPreviewAudio();
      audioCtxRef.current?.close().catch(() => {});
    };
  }, [stopPreviewAudio]);

  // Keep live audio synced with play/pause & mute toggle
  useEffect(() => {
    if (isPlaying && previewAudioOn && includeAudio && !isExporting) {
      startPreviewAudioAt(frameRef.current / PROMO_FPS);
    } else {
      stopPreviewAudio();
    }
  }, [isPlaying, previewAudioOn, includeAudio, isExporting, startPreviewAudioAt, stopPreviewAudio]);

  // Draw frame at 1080p logical resolution for silky-smooth live preview
  const drawFrame = useCallback(
    (frame: number) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext("2d", { alpha: false });
      if (!ctx) return;
      renderPromoFrame(ctx, aspect, frame, assetsRef.current, "1080p");
    },
    [aspect]
  );

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.width = logicalDims.width;
    canvas.height = logicalDims.height;
    drawFrame(frameRef.current);
  }, [logicalDims.width, logicalDims.height, assetsReady, drawFrame]);

  // 60fps playback loop
  useEffect(() => {
    if (!isPlaying || isExporting) return;

    let rafId = 0;
    let lastTime = performance.now();
    let accMs = 0;
    const frameMs = 1000 / PROMO_FPS;

    const tick = (now: number) => {
      const delta = Math.min(100, now - lastTime);
      lastTime = now;
      accMs += delta;

      let stepped = false;
      while (accMs >= frameMs) {
        frameRef.current = (frameRef.current + 1) % PROMO_TOTAL_FRAMES;
        accMs -= frameMs;
        stepped = true;
      }

      if (stepped) {
        drawFrame(frameRef.current);
        setCurrentFrame(frameRef.current);
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [isPlaying, isExporting, drawFrame]);

  const handleSeekFrame = (frame: number) => {
    const clamped = Math.max(0, Math.min(PROMO_TOTAL_FRAMES - 1, frame));
    frameRef.current = clamped;
    setCurrentFrame(clamped);
    drawFrame(clamped);
    if (isPlaying && previewAudioOn && includeAudio) {
      startPreviewAudioAt(clamped / PROMO_FPS);
    }
  };

  const handleBacksoundUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const arr = await file.arrayBuffer();
      const decCtx = new AudioContext();
      const decoded = await decCtx.decodeAudioData(arr);
      await decCtx.close();
      setBgBuffer(decoded);
      setBgFileName(file.name);
      setBgStartSec(0);
      setIncludeAudio(true);
      setExportError("");
    } catch {
      setExportError("File backsound tidak terbaca. Gunakan MP3, WAV, atau M4A.");
    }
  };

  const handleVoiceoverUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const arr = await file.arrayBuffer();
      const decCtx = new AudioContext();
      const decoded = await decCtx.decodeAudioData(arr);
      await decCtx.close();
      setVoBuffer(decoded);
      setVoFileName(file.name);
      setIncludeAudio(true);
    } catch {
      setExportError("File audio voiceover tidak terbaca. Gunakan format MP3 atau WAV.");
    }
  };

  const handleExport = async () => {
    if (isExporting) return;
    stopPreviewAudio();
    setIsPlaying(false);
    setIsExporting(true);
    setExportError("");
    setLastExportInfo("");
    setExportProgress(0);
    setExportStatus("Menyiapkan encoder H.264 60fps…");

    const controller = new AbortController();
    abortRef.current = controller;

    try {
      const result = await exportPromoVideo(
        {
          aspect,
          quality,
          includeAudio,
          audioMix: {
            customBacksound: bgBuffer,
            backsoundStartSec: bgStartSec,
            backsoundVolume: bgVolume,
            includeUiSfx,
            voiceoverBuffer: voBuffer,
          },
        },
        assetsRef.current,
        (ratio, status) => {
          setExportProgress(ratio);
          setExportStatus(status);
        },
        controller.signal
      );

      const tag = aspect === "9:16" ? "9x16" : "16x9";
      const fileName = `josua-web-promo-${tag}-${quality}.${result.extension}`;

      const url = URL.createObjectURL(result.blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = fileName;
      document.body.appendChild(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 10_000);

      setLastExportInfo(
        `${fileName}${
          result.hasAudio
            ? bgBuffer
              ? " (dengan Backsound Custom)"
              : " (dengan Audio Synthwave + SFX)"
            : " (Video Only)"
        }`
      );
    } catch (err) {
      if (!(err instanceof DOMException && err.name === "AbortError")) {
        setExportError(
          err instanceof Error ? err.message : "Gagal mengekspor video MP4."
        );
      }
    } finally {
      abortRef.current = null;
      setIsExporting(false);
    }
  };

  const handleCopy = async (key: "reels" | "linkedin" | "vo", text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 2000);
    } catch {
      // ignore
    }
  };

  const currentSec = currentFrame / PROMO_FPS;

  return (
    <section className="ps-page">
      <div className="ps-shell">
        <header className="ps-header">
          <div>
            <p className="ps-eyebrow">/ EDITORIAL MOTION STUDIO · 30s COMMERCIAL</p>
            <h1 className="ps-title">Startup Promo MP4 Studio</h1>
            <p className="ps-subtitle">
              Gaya editorial startup (monokrom kontras gelap-terang, tipografi baseline-masked, preview karya live asli, tanpa elemen generik).
            </p>
          </div>
          <div className="ps-meta-pill">
            <Film className="w-4 h-4 text-slate-300" />
            <span>30s · 60fps · H.264 + AAC</span>
          </div>
        </header>

        <div className="ps-grid">
          {/* Left: Live 60fps Preview Stage */}
          <div className="ps-stage-col">
            <div className="ps-stage-card">
              <div
                className={`ps-canvas-wrap ${
                  aspect === "9:16" ? "ps-canvas-vertical" : "ps-canvas-landscape"
                }`}
              >
                <canvas ref={canvasRef} className="ps-canvas" />
                {!assetsReady && (
                  <div className="ps-loading-overlay">
                    <Loader2 className="w-6 h-6 animate-spin text-cyan-400" />
                    <span>Memuat aset & font…</span>
                  </div>
                )}
              </div>

              <div className="ps-controls">
                <div className="ps-controls-row">
                  <div className="ps-btn-group">
                    <button
                      type="button"
                      onClick={() => setIsPlaying((p) => !p)}
                      disabled={isExporting}
                      className="ps-icon-btn"
                      aria-label={isPlaying ? "Pause" : "Play"}
                    >
                      {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        handleSeekFrame(0);
                        setIsPlaying(true);
                      }}
                      disabled={isExporting}
                      className="ps-icon-btn"
                      aria-label="Restart"
                    >
                      <RotateCcw className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setPreviewAudioOn((v) => !v)}
                      disabled={isExporting || !includeAudio}
                      className={`ps-icon-btn ${previewAudioOn && includeAudio ? "ps-icon-btn-active" : ""}`}
                      aria-label={previewAudioOn ? "Mute preview audio" : "Unmute preview audio"}
                      title={previewAudioOn ? "Matikan suara preview" : "Dengarkan audio 120 BPM di preview"}
                    >
                      {previewAudioOn && includeAudio ? (
                        <Volume2 className="w-4 h-4 text-cyan-400" />
                      ) : (
                        <VolumeX className="w-4 h-4" />
                      )}
                    </button>
                  </div>

                  <input
                    type="range"
                    min={0}
                    max={PROMO_TOTAL_FRAMES - 1}
                    value={currentFrame}
                    disabled={isExporting}
                    onChange={(e) => handleSeekFrame(Number(e.target.value))}
                    className="ps-scrubber"
                    aria-label="Timeline scrubber"
                  />

                  <span className="ps-timecode">
                    {formatTimecode(currentFrame)} / 00:{PROMO_DURATION_SEC}.0
                  </span>
                </div>

                <div className="ps-scenes-row">
                  {PROMO_SCENES.map((scene) => {
                    const active =
                      currentSec >= scene.start &&
                      (currentSec < scene.end ||
                        (scene.end === PROMO_DURATION_SEC && currentSec <= scene.end));
                    return (
                      <button
                        key={scene.id}
                        type="button"
                        disabled={isExporting}
                        onClick={() => handleSeekFrame(Math.round(scene.start * PROMO_FPS))}
                        className={`ps-scene-chip ${active ? "ps-scene-chip-active" : ""}`}
                      >
                        {scene.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>

          {/* Right: Controls, Audio/VO, Export & Copywriting */}
          <aside className="ps-sidebar">
            {/* 1. Format & Resolution */}
            <div className="ps-panel">
              <p className="ps-panel-label">1 · Rasio & Resolusi</p>
              <div className="ps-aspect-grid">
                <button
                  type="button"
                  disabled={isExporting}
                  onClick={() => setAspect("9:16")}
                  className={`ps-aspect-btn ${aspect === "9:16" ? "ps-aspect-active" : ""}`}
                >
                  <Smartphone className="w-5 h-5" />
                  <div className="ps-aspect-text">
                    <strong>9:16 Vertical</strong>
                    <span>Reels · TikTok · Shorts</span>
                  </div>
                </button>

                <button
                  type="button"
                  disabled={isExporting}
                  onClick={() => setAspect("16:9")}
                  className={`ps-aspect-btn ${aspect === "16:9" ? "ps-aspect-active" : ""}`}
                >
                  <Monitor className="w-5 h-5" />
                  <div className="ps-aspect-text">
                    <strong>16:9 Landscape</strong>
                    <span>LinkedIn · YouTube</span>
                  </div>
                </button>
              </div>

              <div className="ps-aspect-grid">
                <button
                  type="button"
                  disabled={isExporting}
                  onClick={() => setQuality("1080p")}
                  className={`ps-aspect-btn ${quality === "1080p" ? "ps-aspect-active" : ""}`}
                >
                  <div className="ps-aspect-text">
                    <strong>1080p Full HD</strong>
                    <span>Render cepat · Sosmed</span>
                  </div>
                </button>

                <button
                  type="button"
                  disabled={isExporting}
                  onClick={() => setQuality("4k")}
                  className={`ps-aspect-btn ${quality === "4k" ? "ps-aspect-active" : ""}`}
                >
                  <Sparkles className="w-4 h-4 text-violet-400 shrink-0" />
                  <div className="ps-aspect-text">
                    <strong>4K Ultra HD</strong>
                    <span>2160×3840 / 3840×2160</span>
                  </div>
                </button>
              </div>
            </div>

            {/* 2. Custom Backsound, SFX & Optional Voiceover */}
            <div className="ps-panel">
              <p className="ps-panel-label">2 · Backsound Musik & Voiceover</p>

              <label className="ps-toggle-row">
                <input
                  type="checkbox"
                  checked={includeAudio}
                  disabled={isExporting}
                  onChange={(e) => setIncludeAudio(e.target.checked)}
                />
                <span>Sertakan Audio di File MP4</span>
              </label>

              {/* Custom Backsound Uploader */}
              <div className="ps-vo-box">
                <div className="ps-caption-head">
                  <span className="inline-flex items-center gap-1.5">
                    <Music className="w-3.5 h-3.5 text-cyan-400" />
                    Backsound Musik
                  </span>
                  <span className="text-xs text-slate-400">
                    {bgBuffer ? "Custom MP3/WAV" : "Default Synthwave 120 BPM"}
                  </span>
                </div>

                <div className="ps-vo-upload-row">
                  <label className="ps-upload-label">
                    <input
                      type="file"
                      accept="audio/*"
                      disabled={isExporting || !includeAudio}
                      onChange={handleBacksoundUpload}
                      className="hidden"
                    />
                    <span>
                      {bgFileName
                        ? `🎵 ${bgFileName}`
                        : "+ Ganti Backsound Sendiri (Upload MP3 / WAV / M4A)"}
                    </span>
                  </label>
                  {bgFileName && (
                    <button
                      type="button"
                      onClick={() => {
                        setBgBuffer(null);
                        setBgFileName("");
                        setBgStartSec(0);
                      }}
                      className="ps-clear-vo"
                      title="Kembali ke musik bawaan"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                {bgBuffer && bgBuffer.duration > 5 && (
                  <div className="ps-slider-group">
                    <div className="ps-slider-label">
                      <span>Mulai dari bagian lagu (detik)</span>
                      <strong>{bgStartSec.toFixed(1)}s / {Math.floor(bgBuffer.duration)}s</strong>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={Math.max(0, Math.floor(bgBuffer.duration - 2))}
                      step={0.5}
                      value={bgStartSec}
                      disabled={isExporting || !includeAudio}
                      onChange={(e) => setBgStartSec(Number(e.target.value))}
                      className="ps-scrubber"
                    />
                  </div>
                )}

                <div className="ps-slider-group">
                  <div className="ps-slider-label">
                    <span>Volume Musik</span>
                    <strong>{Math.round(bgVolume * 100)}%</strong>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={1}
                    step={0.05}
                    value={bgVolume}
                    disabled={isExporting || !includeAudio}
                    onChange={(e) => setBgVolume(Number(e.target.value))}
                    className="ps-scrubber"
                  />
                </div>

                <label className="ps-toggle-row">
                  <input
                    type="checkbox"
                    checked={includeUiSfx}
                    disabled={isExporting || !includeAudio}
                    onChange={(e) => setIncludeUiSfx(e.target.checked)}
                  />
                  <span>Tambahkan Efek Transisi (Whoosh, Click & Ping)</span>
                </label>
              </div>

              {/* Optional Voiceover */}
              <div className="ps-vo-box">
                <div className="ps-caption-head">
                  <span className="inline-flex items-center gap-1.5">
                    <Mic className="w-3.5 h-3.5 text-cyan-400" />
                    Naskah Voiceover (ID)
                  </span>
                  <button
                    type="button"
                    onClick={() => handleCopy("vo", VOICEOVER_SCRIPT)}
                    className="ps-copy-btn"
                  >
                    {copiedKey === "vo" ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-400" /> Tersalin
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" /> Copy Script
                      </>
                    )}
                  </button>
                </div>
                <p className="ps-vo-script">&ldquo;{VOICEOVER_SCRIPT}&rdquo;</p>

                <div className="ps-vo-upload-row">
                  <label className="ps-upload-label">
                    <input
                      type="file"
                      accept="audio/*"
                      disabled={isExporting}
                      onChange={handleVoiceoverUpload}
                      className="hidden"
                    />
                    <span>
                      {voFileName
                        ? `VO Terpasang: ${voFileName}`
                        : "+ Upload Rekaman Voiceover (MP3/WAV, Opsional)"}
                    </span>
                  </label>
                  {voFileName && (
                    <button
                      type="button"
                      onClick={() => {
                        setVoBuffer(null);
                        setVoFileName("");
                      }}
                      className="ps-clear-vo"
                      title="Hapus voiceover"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* 3. Export MP4 */}
            <div className="ps-panel">
              <p className="ps-panel-label">3 · Render & Download MP4</p>
              {!isExporting ? (
                <button
                  type="button"
                  disabled={!assetsReady}
                  onClick={handleExport}
                  className="ps-export-btn"
                >
                  <Download className="w-4 h-4" />
                  <span>
                    Export {aspect} · {quality.toUpperCase()} MP4 (60fps)
                  </span>
                </button>
              ) : (
                <div className="ps-progress-box">
                  <div className="ps-progress-head">
                    <span className="ps-progress-status">
                      <Loader2 className="w-4 h-4 animate-spin text-cyan-400" />
                      {Math.round(exportProgress * 100)}%
                    </span>
                    <button
                      type="button"
                      onClick={() => abortRef.current?.abort()}
                      className="ps-cancel-btn"
                    >
                      <X className="w-3.5 h-3.5" />
                      Batal
                    </button>
                  </div>
                  <div className="ps-progress-track">
                    <div
                      className="ps-progress-fill"
                      style={{ width: `${Math.round(exportProgress * 100)}%` }}
                    />
                  </div>
                  <p className="ps-progress-detail">{exportStatus}</p>
                </div>
              )}

              {lastExportInfo && !isExporting && (
                <p className="ps-success-msg">
                  <Check className="w-4 h-4 shrink-0" />
                  <span>Berhasil diunduh: {lastExportInfo}</span>
                </p>
              )}
              {exportError && <p className="ps-error-msg">{exportError}</p>}
            </div>

            {/* 4. Ready-to-Post Captions */}
            <div className="ps-panel">
              <p className="ps-panel-label">4 · Caption Promosi Siap Pakai</p>

              <div className="ps-caption-block">
                <div className="ps-caption-head">
                  <span>Instagram Reels / TikTok (9:16)</span>
                  <button
                    type="button"
                    onClick={() => handleCopy("reels", SOCIAL_CAPTIONS.reels)}
                    className="ps-copy-btn"
                  >
                    {copiedKey === "reels" ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-400" /> Tersalin
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" /> Copy
                      </>
                    )}
                  </button>
                </div>
                <pre className="ps-caption-text">{SOCIAL_CAPTIONS.reels}</pre>
              </div>

              <div className="ps-caption-block">
                <div className="ps-caption-head">
                  <span>LinkedIn (16:9)</span>
                  <button
                    type="button"
                    onClick={() => handleCopy("linkedin", SOCIAL_CAPTIONS.linkedin)}
                    className="ps-copy-btn"
                  >
                    {copiedKey === "linkedin" ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-400" /> Tersalin
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" /> Copy
                      </>
                    )}
                  </button>
                </div>
                <pre className="ps-caption-text">{SOCIAL_CAPTIONS.linkedin}</pre>
              </div>
            </div>
          </aside>
        </div>
      </div>

      <style>{`
        .ps-page {
          min-height: calc(100vh - 64px);
          background: #09090b;
          color: #f4f4f6;
          padding: 2.25rem 1.5rem 4rem;
        }
        .ps-shell {
          max-width: 1340px;
          margin: 0 auto;
        }
        .ps-header {
          display: flex;
          flex-wrap: wrap;
          justify-content: space-between;
          align-items: flex-end;
          gap: 1.25rem;
          margin-bottom: 1.75rem;
          padding-bottom: 1.35rem;
          border-bottom: 1px solid rgba(148, 163, 184, 0.14);
        }
        .ps-eyebrow {
          font-size: 0.72rem;
          font-weight: 700;
          letter-spacing: 0.16em;
          color: #a1a1aa;
          margin-bottom: 0.45rem;
        }
        .ps-title {
          font-family: var(--font-montserrat), sans-serif;
          font-size: clamp(1.6rem, 2.6vw, 2.3rem);
          font-weight: 800;
          color: #f8fafc;
          letter-spacing: -0.03em;
          margin: 0 0 0.4rem;
        }
        .ps-subtitle {
          font-size: 0.88rem;
          color: #94a3b8;
          max-width: 680px;
          margin: 0;
        }
        .ps-meta-pill {
          display: inline-flex;
          align-items: center;
          gap: 0.5rem;
          padding: 0.5rem 0.95rem;
          border-radius: 999px;
          background: rgba(15, 23, 42, 0.9);
          border: 1px solid rgba(56, 189, 248, 0.28);
          font-size: 0.78rem;
          font-weight: 600;
          color: #e2e8f0;
        }
        .ps-grid {
          display: grid;
          grid-template-columns: minmax(0, 1.32fr) minmax(330px, 0.88fr);
          gap: 1.65rem;
          align-items: start;
        }
        @media (max-width: 1024px) {
          .ps-grid {
            grid-template-columns: minmax(0, 1fr);
          }
        }
        .ps-stage-card {
          background: rgba(15, 23, 42, 0.65);
          border: 1px solid rgba(148, 163, 184, 0.16);
          border-radius: 24px;
          padding: 1.25rem;
          display: flex;
          flex-direction: column;
          gap: 1rem;
        }
        .ps-canvas-wrap {
          position: relative;
          width: 100%;
          display: flex;
          justify-content: center;
          align-items: center;
          background: #020617;
          border-radius: 16px;
          overflow: hidden;
          border: 1px solid rgba(148, 163, 184, 0.12);
          padding: 0.75rem;
        }
        .ps-canvas-vertical .ps-canvas {
          height: min(68vh, 650px);
          width: auto;
          aspect-ratio: 9 / 16;
          border-radius: 12px;
          box-shadow: 0 20px 50px rgba(0, 0, 0, 0.65);
        }
        .ps-canvas-landscape .ps-canvas {
          width: 100%;
          height: auto;
          aspect-ratio: 16 / 9;
          border-radius: 12px;
          box-shadow: 0 20px 50px rgba(0, 0, 0, 0.65);
        }
        .ps-loading-overlay {
          position: absolute;
          inset: 0;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 0.6rem;
          background: rgba(2, 6, 23, 0.85);
          font-size: 0.85rem;
          color: #cbd5e1;
        }
        .ps-controls {
          display: flex;
          flex-direction: column;
          gap: 0.8rem;
        }
        .ps-controls-row {
          display: flex;
          align-items: center;
          gap: 0.8rem;
        }
        .ps-btn-group {
          display: flex;
          gap: 0.45rem;
        }
        .ps-icon-btn {
          width: 38px;
          height: 38px;
          border-radius: 10px;
          border: 1px solid rgba(148, 163, 184, 0.22);
          background: rgba(30, 41, 59, 0.8);
          color: #f8fafc;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          transition: background 0.15s ease, border-color 0.15s ease;
        }
        .ps-icon-btn:hover:not(:disabled) {
          background: rgba(51, 65, 85, 0.9);
          border-color: rgba(6, 182, 212, 0.55);
        }
        .ps-icon-btn-active {
          border-color: rgba(6, 182, 212, 0.6);
          background: rgba(6, 182, 212, 0.14);
        }
        .ps-icon-btn:disabled {
          opacity: 0.45;
          cursor: not-allowed;
        }
        .ps-scrubber {
          flex: 1;
          accent-color: #06b6d4;
          cursor: pointer;
        }
        .ps-timecode {
          font-size: 0.78rem;
          font-variant-numeric: tabular-nums;
          color: #94a3b8;
          min-width: 104px;
          text-align: right;
        }
        .ps-scenes-row {
          display: flex;
          flex-wrap: wrap;
          gap: 0.45rem;
        }
        .ps-scene-chip {
          font-size: 0.71rem;
          font-weight: 600;
          padding: 0.36rem 0.7rem;
          border-radius: 999px;
          border: 1px solid rgba(148, 163, 184, 0.18);
          background: rgba(15, 23, 42, 0.8);
          color: #94a3b8;
          cursor: pointer;
          transition: all 0.15s ease;
        }
        .ps-scene-chip:hover:not(:disabled) {
          color: #f8fafc;
          border-color: rgba(148, 163, 184, 0.4);
        }
        .ps-scene-chip-active {
          background: rgba(59, 130, 246, 0.18);
          border-color: rgba(6, 182, 212, 0.65);
          color: #22d3ee;
        }
        .ps-sidebar {
          display: flex;
          flex-direction: column;
          gap: 1.1rem;
        }
        .ps-panel {
          background: rgba(15, 23, 42, 0.65);
          border: 1px solid rgba(148, 163, 184, 0.16);
          border-radius: 20px;
          padding: 1.15rem;
          display: flex;
          flex-direction: column;
          gap: 0.85rem;
        }
        .ps-panel-label {
          font-size: 0.73rem;
          font-weight: 700;
          letter-spacing: 0.12em;
          text-transform: uppercase;
          color: #94a3b8;
          margin: 0;
        }
        .ps-aspect-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 0.7rem;
        }
        .ps-aspect-btn {
          display: flex;
          align-items: center;
          gap: 0.65rem;
          padding: 0.8rem 0.85rem;
          border-radius: 14px;
          border: 1px solid rgba(148, 163, 184, 0.18);
          background: rgba(2, 6, 23, 0.68);
          color: #cbd5e1;
          text-align: left;
          cursor: pointer;
          transition: all 0.15s ease;
        }
        .ps-aspect-btn:hover:not(:disabled) {
          border-color: rgba(148, 163, 184, 0.4);
        }
        .ps-aspect-active {
          border-color: #f4f4f6;
          background: rgba(255, 255, 255, 0.08);
          color: #f8fafc;
        }
        .ps-aspect-text {
          display: flex;
          flex-direction: column;
          gap: 0.12rem;
        }
        .ps-aspect-text strong {
          font-size: 0.82rem;
          font-weight: 700;
          color: #f8fafc;
        }
        .ps-aspect-text span {
          font-size: 0.69rem;
          color: #94a3b8;
        }
        .ps-toggle-row {
          display: flex;
          align-items: center;
          gap: 0.6rem;
          font-size: 0.8rem;
          color: #e2e8f0;
          cursor: pointer;
        }
        .ps-toggle-row input {
          accent-color: #06b6d4;
          width: 16px;
          height: 16px;
        }
        .ps-vo-box {
          background: rgba(2, 6, 23, 0.68);
          border: 1px solid rgba(148, 163, 184, 0.15);
          border-radius: 14px;
          padding: 0.8rem;
          display: flex;
          flex-direction: column;
          gap: 0.55rem;
        }
        .ps-vo-script {
          font-size: 0.74rem;
          line-height: 1.55;
          color: #94a3b8;
          margin: 0;
        }
        .ps-slider-group {
          display: flex;
          flex-direction: column;
          gap: 0.25rem;
          padding-top: 0.2rem;
        }
        .ps-slider-label {
          display: flex;
          justify-content: space-between;
          align-items: center;
          font-size: 0.72rem;
          color: #94a3b8;
        }
        .ps-slider-label strong {
          color: #e2e8f0;
          font-variant-numeric: tabular-nums;
        }
        .ps-vo-upload-row {
          display: flex;
          align-items: center;
          gap: 0.5rem;
        }
        .ps-upload-label {
          flex: 1;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          padding: 0.5rem 0.75rem;
          border-radius: 10px;
          border: 1px dashed rgba(6, 182, 212, 0.45);
          background: rgba(6, 182, 212, 0.08);
          color: #22d3ee;
          font-size: 0.74rem;
          font-weight: 600;
          cursor: pointer;
          text-align: center;
        }
        .ps-clear-vo {
          width: 32px;
          height: 32px;
          border-radius: 8px;
          border: 1px solid rgba(248, 113, 113, 0.35);
          background: rgba(239, 68, 68, 0.12);
          color: #fca5a5;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
        }
        .ps-export-btn {
          width: 100%;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 0.55rem;
          padding: 0.92rem 1.25rem;
          border-radius: 14px;
          border: none;
          background: #ffffff;
          color: #09090b;
          font-size: 0.9rem;
          font-weight: 700;
          cursor: pointer;
          transition: opacity 0.15s ease;
        }
        .ps-export-btn:hover:not(:disabled) {
          opacity: 0.92;
        }
        .ps-export-btn:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }
        .ps-progress-box {
          display: flex;
          flex-direction: column;
          gap: 0.55rem;
          padding: 0.9rem;
          border-radius: 14px;
          background: rgba(2, 6, 23, 0.75);
          border: 1px solid rgba(6, 182, 212, 0.38);
        }
        .ps-progress-head {
          display: flex;
          justify-content: space-between;
          align-items: center;
        }
        .ps-progress-status {
          display: inline-flex;
          align-items: center;
          gap: 0.45rem;
          font-size: 0.86rem;
          font-weight: 700;
          color: #f8fafc;
        }
        .ps-cancel-btn {
          display: inline-flex;
          align-items: center;
          gap: 0.25rem;
          font-size: 0.75rem;
          font-weight: 600;
          color: #fca5a5;
          background: transparent;
          border: none;
          cursor: pointer;
        }
        .ps-progress-track {
          height: 8px;
          border-radius: 999px;
          background: rgba(148, 163, 184, 0.2);
          overflow: hidden;
        }
        .ps-progress-fill {
          height: 100%;
          border-radius: 999px;
          background: #ffffff;
          transition: width 0.12s linear;
        }
        .ps-progress-detail {
          font-size: 0.74rem;
          color: #94a3b8;
          margin: 0;
        }
        .ps-success-msg {
          display: flex;
          align-items: center;
          gap: 0.45rem;
          font-size: 0.77rem;
          color: #4ade80;
          background: rgba(34, 197, 94, 0.1);
          border: 1px solid rgba(34, 197, 94, 0.28);
          padding: 0.65rem 0.8rem;
          border-radius: 10px;
          margin: 0;
        }
        .ps-error-msg {
          font-size: 0.77rem;
          color: #fca5a5;
          background: rgba(239, 68, 68, 0.1);
          border: 1px solid rgba(239, 68, 68, 0.28);
          padding: 0.65rem 0.8rem;
          border-radius: 10px;
          margin: 0;
        }
        .ps-caption-block {
          background: rgba(2, 6, 23, 0.65);
          border: 1px solid rgba(148, 163, 184, 0.14);
          border-radius: 12px;
          padding: 0.75rem;
          display: flex;
          flex-direction: column;
          gap: 0.5rem;
        }
        .ps-caption-head {
          display: flex;
          justify-content: space-between;
          align-items: center;
          font-size: 0.76rem;
          font-weight: 600;
          color: #e2e8f0;
        }
        .ps-copy-btn {
          display: inline-flex;
          align-items: center;
          gap: 0.3rem;
          font-size: 0.72rem;
          font-weight: 600;
          padding: 0.28rem 0.6rem;
          border-radius: 8px;
          border: 1px solid rgba(148, 163, 184, 0.22);
          background: rgba(30, 41, 59, 0.85);
          color: #e2e8f0;
          cursor: pointer;
        }
        .ps-copy-btn:hover {
          border-color: rgba(6, 182, 212, 0.55);
        }
        .ps-caption-text {
          font-family: var(--font-poppins), sans-serif;
          font-size: 0.72rem;
          line-height: 1.55;
          color: #94a3b8;
          white-space: pre-wrap;
          margin: 0;
          max-height: 112px;
          overflow-y: auto;
        }
      `}</style>
    </section>
  );
}
