import {
  PROMO_FPS,
  PROMO_TOTAL_FRAMES,
  getExportDimensions,
  renderPromoFrame,
  type PromoAspect,
  type PromoAssets,
  type PromoQuality,
} from "./render-promo-frame";
import {
  PROMO_AUDIO_CHANNELS,
  PROMO_AUDIO_SAMPLE_RATE,
  renderPromoAudioBuffer,
  type PromoAudioMixOptions,
} from "./synth-audio";

type EncodedVideoSample = {
  data: Uint8Array;
  isKey: boolean;
};

type EncodedAudioTrack = {
  samples: Uint8Array[];
  asc: Uint8Array;
  sampleRate: number;
  channels: number;
};

// ── Binary Helpers ────────────────────────────────────────────────────────────

function asciiBytes(str: string): Uint8Array {
  const out = new Uint8Array(str.length);
  for (let i = 0; i < str.length; i++) {
    out[i] = str.charCodeAt(i) & 0xff;
  }
  return out;
}

function concatBytes(parts: Uint8Array[]): Uint8Array {
  let total = 0;
  for (const p of parts) total += p.byteLength;
  const out = new Uint8Array(total);
  let offset = 0;
  for (const p of parts) {
    out.set(p, offset);
    offset += p.byteLength;
  }
  return out;
}

function u16(val: number): Uint8Array {
  const buf = new Uint8Array(2);
  new DataView(buf.buffer).setUint16(0, val, false);
  return buf;
}

function u32(val: number): Uint8Array {
  const buf = new Uint8Array(4);
  new DataView(buf.buffer).setUint32(0, val >>> 0, false);
  return buf;
}

function box(type: string, ...payloads: Uint8Array[]): Uint8Array {
  let payloadLen = 0;
  for (const p of payloads) payloadLen += p.byteLength;
  const totalLen = 8 + payloadLen;
  const out = new Uint8Array(totalLen);
  const view = new DataView(out.buffer);
  view.setUint32(0, totalLen >>> 0, false);
  out.set(asciiBytes(type), 4);
  let offset = 8;
  for (const p of payloads) {
    out.set(p, offset);
    offset += p.byteLength;
  }
  return out;
}

function fullBox(
  type: string,
  version: number,
  flags: number,
  ...payloads: Uint8Array[]
): Uint8Array {
  const header = new Uint8Array([
    version & 0xff,
    (flags >> 16) & 0xff,
    (flags >> 8) & 0xff,
    flags & 0xff,
  ]);
  return box(type, header, ...payloads);
}

const IDENTITY_MATRIX = concatBytes([
  u32(0x00010000), u32(0), u32(0),
  u32(0), u32(0x00010000), u32(0),
  u32(0), u32(0), u32(0x40000000),
]);

function buildEsdsBox(asc: Uint8Array): Uint8Array {
  const decSpecInfo = concatBytes([
    new Uint8Array([0x05, asc.byteLength]),
    asc,
  ]);
  const decConfigBody = concatBytes([
    new Uint8Array([
      0x40, // MPEG-4 Audio (AAC)
      0x15, // AudioStream
      0x00, 0x00, 0x00, // bufferSizeDB
    ]),
    u32(128_000), // maxBitrate
    u32(128_000), // avgBitrate
    decSpecInfo,
  ]);
  const decConfig = concatBytes([
    new Uint8Array([0x04, decConfigBody.byteLength]),
    decConfigBody,
  ]);
  const slConfig = new Uint8Array([0x06, 0x01, 0x02]);
  const esBody = concatBytes([
    u16(2), // ES_ID
    new Uint8Array([0x00]),
    decConfig,
    slConfig,
  ]);
  const esDesc = concatBytes([
    new Uint8Array([0x03, esBody.byteLength]),
    esBody,
  ]);
  return fullBox("esds", 0, 0, esDesc);
}

// ── Fast-Start ISO-BMFF MP4 Muxer (H.264 Video + Optional AAC Audio) ──────────

function buildMp4Blob(
  videoSamples: EncodedVideoSample[],
  avcDescription: Uint8Array,
  width: number,
  height: number,
  fps: number,
  audioTrack?: EncodedAudioTrack | null
): Blob {
  const movieTimescale = 90_000;
  const frameDelta = Math.round(movieTimescale / fps);
  const videoDuration = videoSamples.length * frameDelta;

  const ftyp = box(
    "ftyp",
    asciiBytes("isom"),
    u32(512),
    asciiBytes("isom"),
    asciiBytes("iso2"),
    asciiBytes("avc1"),
    asciiBytes("mp41")
  );

  // ── Video Sample Description (avc1 + avcC + BT.709 colr) ──
  const avc1Header = new Uint8Array(78);
  const avc1View = new DataView(avc1Header.buffer);
  avc1View.setUint16(6, 1, false);
  avc1View.setUint16(24, width, false);
  avc1View.setUint16(26, height, false);
  avc1View.setUint32(28, 0x00480000, false);
  avc1View.setUint32(32, 0x00480000, false);
  avc1View.setUint16(40, 1, false);
  avc1View.setUint16(74, 0x0018, false);
  avc1View.setInt16(76, -1, false);

  const avcC = box("avcC", avcDescription);
  const colr = box(
    "colr",
    asciiBytes("nclx"),
    u16(1),
    u16(1),
    u16(1),
    new Uint8Array([0])
  );
  const avc1 = box("avc1", avc1Header, avcC, colr);
  const vStsd = fullBox("stsd", 0, 0, u32(1), avc1);
  const vStts = fullBox("stts", 0, 0, u32(1), u32(videoSamples.length), u32(frameDelta));

  const keyIndices: number[] = [];
  for (let i = 0; i < videoSamples.length; i++) {
    if (videoSamples[i].isKey) keyIndices.push(i + 1);
  }
  const vStssPayload = new Uint8Array(4 + keyIndices.length * 4);
  const vStssView = new DataView(vStssPayload.buffer);
  vStssView.setUint32(0, keyIndices.length, false);
  keyIndices.forEach((idx, i) => vStssView.setUint32(4 + i * 4, idx, false));
  const vStss = fullBox("stss", 0, 0, vStssPayload);

  const vStsc = fullBox("stsc", 0, 0, u32(1), u32(1), u32(1), u32(1));
  const vStszPayload = new Uint8Array(8 + videoSamples.length * 4);
  const vStszView = new DataView(vStszPayload.buffer);
  vStszView.setUint32(0, 0, false);
  vStszView.setUint32(4, videoSamples.length, false);
  let totalVideoBytes = 0;
  for (let i = 0; i < videoSamples.length; i++) {
    const len = videoSamples[i].data.byteLength;
    vStszView.setUint32(8 + i * 4, len, false);
    totalVideoBytes += len;
  }
  const vStsz = fullBox("stsz", 0, 0, vStszPayload);

  // ── Optional Audio Track Static Boxes (mp4a + esds) ──
  let aStsd: Uint8Array | null = null;
  let aStts: Uint8Array | null = null;
  let aStsc: Uint8Array | null = null;
  let aStsz: Uint8Array | null = null;
  let totalAudioBytes = 0;
  let audioMediaDuration = 0;
  let audioMovieDuration = 0;

  if (audioTrack && audioTrack.samples.length > 0) {
    const mp4aHeader = new Uint8Array(28);
    const mp4aView = new DataView(mp4aHeader.buffer);
    mp4aView.setUint16(6, 1, false); // data_reference_index
    mp4aView.setUint16(16, audioTrack.channels, false);
    mp4aView.setUint16(18, 16, false); // 16-bit sample size
    mp4aView.setUint32(24, (audioTrack.sampleRate << 16) >>> 0, false);

    const mp4a = box("mp4a", mp4aHeader, buildEsdsBox(audioTrack.asc));
    aStsd = fullBox("stsd", 0, 0, u32(1), mp4a);
    aStts = fullBox("stts", 0, 0, u32(1), u32(audioTrack.samples.length), u32(1024));
    aStsc = fullBox("stsc", 0, 0, u32(1), u32(1), u32(1), u32(1));

    const aStszPayload = new Uint8Array(8 + audioTrack.samples.length * 4);
    const aStszView = new DataView(aStszPayload.buffer);
    aStszView.setUint32(0, 0, false);
    aStszView.setUint32(4, audioTrack.samples.length, false);
    for (let i = 0; i < audioTrack.samples.length; i++) {
      const len = audioTrack.samples[i].byteLength;
      aStszView.setUint32(8 + i * 4, len, false);
      totalAudioBytes += len;
    }
    aStsz = fullBox("stsz", 0, 0, aStszPayload);

    audioMediaDuration = audioTrack.samples.length * 1024;
    audioMovieDuration = Math.round(
      (audioMediaDuration / audioTrack.sampleRate) * movieTimescale
    );
  }

  const buildMoov = (mdatDataStart: number): Uint8Array => {
    const vStcoPayload = new Uint8Array(4 + videoSamples.length * 4);
    const vStcoView = new DataView(vStcoPayload.buffer);
    vStcoView.setUint32(0, videoSamples.length, false);
    let cursor = mdatDataStart;
    for (let i = 0; i < videoSamples.length; i++) {
      vStcoView.setUint32(4 + i * 4, cursor >>> 0, false);
      cursor += videoSamples[i].data.byteLength;
    }
    const vStco = fullBox("stco", 0, 0, vStcoPayload);

    const vStbl = box("stbl", vStsd, vStts, vStss, vStsc, vStsz, vStco);
    const dref = fullBox("dref", 0, 0, u32(1), fullBox("url ", 0, 1));
    const dinf = box("dinf", dref);
    const vmhd = fullBox("vmhd", 0, 1, new Uint8Array(8));
    const vMinf = box("minf", vmhd, dinf, vStbl);

    const vHdlr = fullBox(
      "hdlr",
      0,
      0,
      u32(0),
      asciiBytes("vide"),
      new Uint8Array(12),
      asciiBytes("VideoHandler\0")
    );
    const vMdhd = fullBox(
      "mdhd",
      0,
      0,
      u32(0),
      u32(0),
      u32(movieTimescale),
      u32(videoDuration),
      u16(0x55c4),
      u16(0)
    );
    const vMdia = box("mdia", vMdhd, vHdlr, vMinf);

    const vTkhd = fullBox(
      "tkhd",
      0,
      3,
      u32(0),
      u32(0),
      u32(1),
      u32(0),
      u32(videoDuration),
      new Uint8Array(8),
      u16(0),
      u16(0),
      u16(0),
      u16(0),
      IDENTITY_MATRIX,
      u32((width << 16) >>> 0),
      u32((height << 16) >>> 0)
    );
    const videoTrak = box("trak", vTkhd, vMdia);

    const tracks: Uint8Array[] = [videoTrak];

    if (audioTrack && aStsd && aStts && aStsc && aStsz) {
      const aStcoPayload = new Uint8Array(4 + audioTrack.samples.length * 4);
      const aStcoView = new DataView(aStcoPayload.buffer);
      aStcoView.setUint32(0, audioTrack.samples.length, false);
      let aCursor = mdatDataStart + totalVideoBytes;
      for (let i = 0; i < audioTrack.samples.length; i++) {
        aStcoView.setUint32(4 + i * 4, aCursor >>> 0, false);
        aCursor += audioTrack.samples[i].byteLength;
      }
      const aStco = fullBox("stco", 0, 0, aStcoPayload);
      const aStbl = box("stbl", aStsd, aStts, aStsc, aStsz, aStco);
      const aDinf = box("dinf", fullBox("dref", 0, 0, u32(1), fullBox("url ", 0, 1)));
      const smhd = fullBox("smhd", 0, 0, new Uint8Array(4));
      const aMinf = box("minf", smhd, aDinf, aStbl);

      const aHdlr = fullBox(
        "hdlr",
        0,
        0,
        u32(0),
        asciiBytes("soun"),
        new Uint8Array(12),
        asciiBytes("SoundHandler\0")
      );
      const aMdhd = fullBox(
        "mdhd",
        0,
        0,
        u32(0),
        u32(0),
        u32(audioTrack.sampleRate),
        u32(audioMediaDuration),
        u16(0x55c4),
        u16(0)
      );
      const aMdia = box("mdia", aMdhd, aHdlr, aMinf);

      const aTkhd = fullBox(
        "tkhd",
        0,
        3,
        u32(0),
        u32(0),
        u32(2),
        u32(0),
        u32(audioMovieDuration),
        new Uint8Array(8),
        u16(0),
        u16(0),
        u16(0x0100), // full audio volume
        u16(0),
        IDENTITY_MATRIX,
        u32(0),
        u32(0)
      );
      tracks.push(box("trak", aTkhd, aMdia));
    }

    const totalMovieDur = Math.max(videoDuration, audioMovieDuration);
    const mvhd = fullBox(
      "mvhd",
      0,
      0,
      u32(0),
      u32(0),
      u32(movieTimescale),
      u32(totalMovieDur),
      u32(0x00010000),
      u16(0x0100),
      new Uint8Array(10),
      IDENTITY_MATRIX,
      new Uint8Array(24),
      u32(tracks.length + 1)
    );

    return box("moov", mvhd, ...tracks);
  };

  // Pass 1 & 2: Fast-Start placement (ftyp -> moov -> mdat)
  const dummyMoov = buildMoov(0);
  const mdatDataStart = ftyp.byteLength + dummyMoov.byteLength + 8;
  const moov = buildMoov(mdatDataStart);

  const mdatHeader = new Uint8Array(8);
  new DataView(mdatHeader.buffer).setUint32(
    0,
    (8 + totalVideoBytes + totalAudioBytes) >>> 0,
    false
  );
  mdatHeader.set(asciiBytes("mdat"), 4);

  const blobParts: BlobPart[] = [
    new Uint8Array(ftyp),
    new Uint8Array(moov),
    new Uint8Array(mdatHeader),
  ];
  for (const s of videoSamples) {
    blobParts.push(new Uint8Array(s.data));
  }
  if (audioTrack) {
    for (const a of audioTrack.samples) {
      blobParts.push(new Uint8Array(a));
    }
  }

  return new Blob(blobParts, { type: "video/mp4" });
}

// ── WebCodecs AAC-LC Audio Encoder ────────────────────────────────────────────

async function encodeAudioBufferToAac(
  audioBuffer: AudioBuffer
): Promise<EncodedAudioTrack | null> {
  if (typeof AudioEncoder === "undefined" || typeof AudioData === "undefined") {
    return null;
  }

  const sampleRate = audioBuffer.sampleRate;
  const channels = Math.min(2, audioBuffer.numberOfChannels);
  const config: AudioEncoderConfig = {
    codec: "mp4a.40.2",
    sampleRate,
    numberOfChannels: channels,
    bitrate: 128_000,
  };

  try {
    const support = await AudioEncoder.isConfigSupported(config);
    if (!support.supported) return null;
  } catch {
    return null;
  }

  const samples: Uint8Array[] = [];
  // Default AAC-LC 48kHz Stereo AudioSpecificConfig ([0x11, 0x90])
  let asc: Uint8Array = new Uint8Array([0x11, 0x90]);
  let failed = false;

  const encoder = new AudioEncoder({
    output: (chunk, metadata) => {
      if (metadata?.decoderConfig?.description) {
        const desc = metadata.decoderConfig.description;
        const view = ArrayBuffer.isView(desc)
          ? new Uint8Array(desc.buffer, desc.byteOffset, desc.byteLength)
          : new Uint8Array(desc);
        const copy = new Uint8Array(view.byteLength);
        copy.set(view);
        asc = copy;
      }
      const buf = new Uint8Array(chunk.byteLength);
      chunk.copyTo(buf);
      samples.push(buf);
    },
    error: () => {
      failed = true;
    },
  });

  try {
    encoder.configure(config);
    const frameSize = 1024;
    const totalFrames = audioBuffer.length;
    const ch0 = audioBuffer.getChannelData(0);
    const ch1 = channels > 1 ? audioBuffer.getChannelData(1) : ch0;

    for (let offset = 0; offset < totalFrames; offset += frameSize) {
      if (failed) break;
      const count = Math.min(frameSize, totalFrames - offset);
      // Pad final partial frame with zeros to keep exact 1024-sample AAC framing
      const planar = new Float32Array(frameSize * channels);
      planar.set(ch0.subarray(offset, offset + count), 0);
      if (channels > 1) {
        planar.set(ch1.subarray(offset, offset + count), frameSize);
      }

      const audioData = new AudioData({
        format: "f32-planar",
        sampleRate,
        numberOfFrames: frameSize,
        numberOfChannels: channels,
        timestamp: Math.round((offset / sampleRate) * 1_000_000),
        data: planar,
      });
      encoder.encode(audioData);
      audioData.close();
    }

    await encoder.flush();
    encoder.close();

    if (failed || samples.length === 0) return null;
    return {
      samples,
      asc,
      sampleRate: PROMO_AUDIO_SAMPLE_RATE,
      channels: PROMO_AUDIO_CHANNELS,
    };
  } catch {
    try {
      encoder.close();
    } catch {
      // ignore
    }
    return null;
  }
}

// ── Deterministic WebCodecs Video + Audio Exporter ────────────────────────────

export type ExportResult = {
  blob: Blob;
  extension: "mp4" | "webm";
  hasAudio: boolean;
};

export type ExportOptions = {
  aspect: PromoAspect;
  quality: PromoQuality;
  includeAudio: boolean;
  audioMix?: PromoAudioMixOptions;
};

type AvcVideoEncoderConfig = VideoEncoderConfig & {
  avc?: { format: "avc" | "annexb" };
};

async function pickSupportedVideoConfig(
  width: number,
  height: number,
  quality: PromoQuality
): Promise<AvcVideoEncoderConfig | null> {
  if (typeof VideoEncoder === "undefined" || typeof VideoFrame === "undefined") {
    return null;
  }

  const codecs =
    quality === "4k"
      ? ["avc1.640034", "avc1.640033", "avc1.4d0034", "avc1.64002a"]
      : ["avc1.64002a", "avc1.4d002a", "avc1.42e02a", "avc1.42001f"];

  const bitrate = quality === "4k" ? 22_000_000 : 10_000_000;

  for (const codec of codecs) {
    const config: AvcVideoEncoderConfig = {
      codec,
      width,
      height,
      bitrate,
      framerate: PROMO_FPS,
      latencyMode: "realtime",
      avc: { format: "avc" },
    };
    try {
      const support = await VideoEncoder.isConfigSupported(config);
      if (support.supported) {
        return (support.config as AvcVideoEncoderConfig) ?? config;
      }
    } catch {
      // Try next codec
    }
  }
  return null;
}

export async function exportPromoVideo(
  options: ExportOptions,
  assets: PromoAssets,
  onProgress: (ratio: number, statusText: string) => void,
  signal?: AbortSignal
): Promise<ExportResult> {
  const { aspect, quality, includeAudio, audioMix } = options;
  const { width, height } = getExportDimensions(aspect, quality);

  if (typeof document !== "undefined" && document.fonts?.ready) {
    await document.fonts.ready;
  }

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d", { alpha: false });
  if (!ctx) {
    throw new Error("Browser failed to initialize 2D canvas context.");
  }

  const encoderConfig = await pickSupportedVideoConfig(width, height, quality);

  if (encoderConfig) {
    const videoSamples: EncodedVideoSample[] = [];
    let avcDescription: Uint8Array | null = null;
    let encoderError: Error | null = null;

    const encoder = new VideoEncoder({
      output: (chunk, metadata) => {
        if (!avcDescription && metadata?.decoderConfig?.description) {
          const desc = metadata.decoderConfig.description;
          const view = ArrayBuffer.isView(desc)
            ? new Uint8Array(desc.buffer, desc.byteOffset, desc.byteLength)
            : new Uint8Array(desc);
          const copy = new Uint8Array(view.byteLength);
          copy.set(view);
          avcDescription = copy;
        }
        const buf = new Uint8Array(chunk.byteLength);
        chunk.copyTo(buf);
        videoSamples.push({ data: buf, isKey: chunk.type === "key" });
      },
      error: (err) => {
        encoderError = err instanceof Error ? err : new Error(String(err));
      },
    });

    encoder.configure(encoderConfig);
    const frameDurationUs = Math.round(1_000_000 / PROMO_FPS);

    try {
      for (let frame = 0; frame < PROMO_TOTAL_FRAMES; frame++) {
        if (signal?.aborted) {
          encoder.close();
          throw new DOMException("Export cancelled", "AbortError");
        }
        if (encoderError) throw encoderError;

        renderPromoFrame(ctx, aspect, frame, assets, quality);

        const videoFrame = new VideoFrame(canvas, {
          timestamp: frame * frameDurationUs,
          duration: frameDurationUs,
        });

        encoder.encode(videoFrame, { keyFrame: frame % PROMO_FPS === 0 });
        videoFrame.close();

        while (encoder.encodeQueueSize > 8) {
          await new Promise((r) => setTimeout(r, 8));
        }
        if (frame % 4 === 0) {
          onProgress(
            (frame / PROMO_TOTAL_FRAMES) * 0.88,
            `Rendering frame ${frame + 1} / ${PROMO_TOTAL_FRAMES} (${width}×${height} @ 60fps)`
          );
          await new Promise((r) => setTimeout(r, 0));
        }
      }

      onProgress(0.9, "Finalizing H.264 video stream…");
      await encoder.flush();
      encoder.close();
    } catch (err) {
      try {
        encoder.close();
      } catch {
        // ignore
      }
      throw err;
    }

    if (encoderError) throw encoderError;
    if (!avcDescription || videoSamples.length === 0) {
      throw new Error("H.264 encoder did not return valid video frames.");
    }

    let audioTrack: EncodedAudioTrack | null = null;
    if (includeAudio) {
      onProgress(0.94, "Mixing backsound + SFX & encoding AAC audio…");
      const audioBuffer = await renderPromoAudioBuffer(audioMix);
      audioTrack = await encodeAudioBufferToAac(audioBuffer);
    }

    onProgress(0.98, "Muxing Fast-Start MP4 container…");
    const blob = buildMp4Blob(
      videoSamples,
      avcDescription,
      width,
      height,
      PROMO_FPS,
      audioTrack
    );
    onProgress(1, audioTrack ? "MP4 + 120 BPM Audio ready!" : "MP4 ready!");
    return { blob, extension: "mp4", hasAudio: Boolean(audioTrack) };
  }

  // Fallback: Realtime MediaRecorder
  const mimeCandidates = [
    { mime: "video/mp4;codecs=avc1.42E01E", ext: "mp4" as const },
    { mime: "video/mp4", ext: "mp4" as const },
    { mime: "video/webm;codecs=vp9", ext: "webm" as const },
    { mime: "video/webm", ext: "webm" as const },
  ];
  const chosen = mimeCandidates.find(
    (c) => typeof MediaRecorder !== "undefined" && MediaRecorder.isTypeSupported(c.mime)
  );
  if (!chosen) {
    throw new Error(
      "Browser ini belum mendukung WebCodecs MP4 atau MediaRecorder. Gunakan Google Chrome atau Microsoft Edge versi terbaru."
    );
  }

  const stream = canvas.captureStream(PROMO_FPS);
  const recorder = new MediaRecorder(stream, {
    mimeType: chosen.mime,
    videoBitsPerSecond: 10_000_000,
  });

  const chunks: Blob[] = [];
  recorder.ondataavailable = (e) => {
    if (e.data.size > 0) chunks.push(e.data);
  };
  const stopped = new Promise<Blob>((resolve) => {
    recorder.onstop = () => resolve(new Blob(chunks, { type: chosen.mime }));
  });

  recorder.start();
  const startMs = performance.now();

  await new Promise<void>((resolve, reject) => {
    const step = (now: number) => {
      if (signal?.aborted) {
        recorder.stop();
        reject(new DOMException("Export cancelled", "AbortError"));
        return;
      }
      const elapsedSec = (now - startMs) / 1000;
      const frame = Math.min(PROMO_TOTAL_FRAMES - 1, Math.floor(elapsedSec * PROMO_FPS));
      renderPromoFrame(ctx, aspect, frame, assets, quality);
      onProgress(
        Math.min(0.98, frame / PROMO_TOTAL_FRAMES),
        `Recording ${Math.min(30, Math.floor(elapsedSec))}s / 30s…`
      );
      if (elapsedSec >= PROMO_TOTAL_FRAMES / PROMO_FPS) {
        recorder.stop();
        resolve();
        return;
      }
      requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  });

  const blob = await stopped;
  onProgress(1, "Video ready!");
  return { blob, extension: chosen.ext, hasAudio: false };
}
