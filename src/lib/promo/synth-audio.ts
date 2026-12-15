import { PROMO_BPM, PROMO_DURATION_SEC } from "./render-promo-frame";

export const PROMO_AUDIO_SAMPLE_RATE = 48_000;
export const PROMO_AUDIO_CHANNELS = 2;

/**
 * Opsional: Simpan MP3/WAV favorit Anda di `public/audio/backsound.mp3`
 * lalu isi `export const DEFAULT_BACKSOUND_URL = "/audio/backsound.mp3";`
 */
export const DEFAULT_BACKSOUND_URL: string = "";

export type PromoAudioMixOptions = {
  customBacksound?: AudioBuffer | null;
  backsoundStartSec?: number;
  backsoundVolume?: number;
  includeUiSfx?: boolean;
  voiceoverBuffer?: AudioBuffer | null;
};

function createNoiseBuffer(ctx: BaseAudioContext, durationSec: number): AudioBuffer {
  const len = Math.floor(ctx.sampleRate * durationSec);
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) {
    data[i] = Math.random() * 2 - 1;
  }
  return buf;
}

function scheduleMinimalKick(ctx: OfflineAudioContext, dest: AudioNode, time: number, gainAmt = 0.42) {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = "sine";
  osc.frequency.setValueAtTime(124, time);
  osc.frequency.exponentialRampToValueAtTime(44, time + 0.09);

  gain.gain.setValueAtTime(gainAmt, time);
  gain.gain.exponentialRampToValueAtTime(0.001, time + 0.22);

  osc.connect(gain);
  gain.connect(dest);
  osc.start(time);
  osc.stop(time + 0.24);
}

function scheduleSoftShaker(
  ctx: OfflineAudioContext,
  dest: AudioNode,
  noiseBuf: AudioBuffer,
  time: number,
  gainAmt = 0.045
) {
  const src = ctx.createBufferSource();
  src.buffer = noiseBuf;
  const bp = ctx.createBiquadFilter();
  bp.type = "bandpass";
  bp.frequency.setValueAtTime(6800, time);
  bp.Q.setValueAtTime(1.8, time);

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.001, time);
  gain.gain.linearRampToValueAtTime(gainAmt, time + 0.008);
  gain.gain.exponentialRampToValueAtTime(0.001, time + 0.05);

  src.connect(bp);
  bp.connect(gain);
  gain.connect(dest);
  src.start(time);
  src.stop(time + 0.06);
}

function scheduleWarmSubBass(
  ctx: OfflineAudioContext,
  dest: AudioNode,
  freq: number,
  time: number,
  dur: number,
  gainAmt = 0.22
) {
  const osc = ctx.createOscillator();
  const filter = ctx.createBiquadFilter();
  const gain = ctx.createGain();

  osc.type = "triangle";
  osc.frequency.setValueAtTime(freq, time);

  filter.type = "lowpass";
  filter.frequency.setValueAtTime(240, time);

  gain.gain.setValueAtTime(0.001, time);
  gain.gain.linearRampToValueAtTime(gainAmt, time + 0.025);
  gain.gain.exponentialRampToValueAtTime(0.001, time + dur);

  osc.connect(filter);
  filter.connect(gain);
  gain.connect(dest);
  osc.start(time);
  osc.stop(time + dur + 0.03);
}

// Warm Rhodes / Electric-Piano chord voicing (Apple / Linear minimal product vibe)
function scheduleElectricPianoChord(
  ctx: OfflineAudioContext,
  dest: AudioNode,
  freqs: number[],
  time: number,
  dur: number,
  gainAmt = 0.065
) {
  freqs.forEach((f) => {
    const fund = ctx.createOscillator();
    const overtone = ctx.createOscillator();
    const gain = ctx.createGain();
    const overGain = ctx.createGain();

    fund.type = "sine";
    fund.frequency.setValueAtTime(f, time);

    overtone.type = "sine";
    overtone.frequency.setValueAtTime(f * 2, time);
    overGain.gain.setValueAtTime(0.18, time);
    overGain.gain.exponentialRampToValueAtTime(0.01, time + 0.35);

    gain.gain.setValueAtTime(0.001, time);
    gain.gain.linearRampToValueAtTime(gainAmt, time + 0.018);
    gain.gain.exponentialRampToValueAtTime(0.001, time + dur);

    fund.connect(gain);
    overtone.connect(overGain);
    overGain.connect(gain);
    gain.connect(dest);

    fund.start(time);
    overtone.start(time);
    fund.stop(time + dur + 0.04);
    overtone.stop(time + dur + 0.04);
  });
}

function scheduleAirSwoosh(
  ctx: OfflineAudioContext,
  dest: AudioNode,
  noiseBuf: AudioBuffer,
  time: number,
  dur = 0.34,
  gainAmt = 0.11
) {
  const src = ctx.createBufferSource();
  src.buffer = noiseBuf;
  const bp = ctx.createBiquadFilter();
  bp.type = "bandpass";
  bp.frequency.setValueAtTime(320, time);
  bp.frequency.exponentialRampToValueAtTime(1650, time + dur * 0.45);
  bp.frequency.exponentialRampToValueAtTime(380, time + dur);
  bp.Q.setValueAtTime(1.4, time);

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.001, time);
  gain.gain.linearRampToValueAtTime(gainAmt, time + dur * 0.42);
  gain.gain.exponentialRampToValueAtTime(0.001, time + dur);

  src.connect(bp);
  bp.connect(gain);
  gain.connect(dest);
  src.start(time);
  src.stop(time + dur + 0.02);
}

function scheduleTactileTap(ctx: OfflineAudioContext, dest: AudioNode, time: number, pitch = 920) {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = "sine";
  osc.frequency.setValueAtTime(pitch, time);
  osc.frequency.exponentialRampToValueAtTime(pitch * 0.38, time + 0.024);

  gain.gain.setValueAtTime(0.065, time);
  gain.gain.exponentialRampToValueAtTime(0.001, time + 0.028);

  osc.connect(gain);
  gain.connect(dest);
  osc.start(time);
  osc.stop(time + 0.035);
}

function scheduleSoftChime(ctx: OfflineAudioContext, dest: AudioNode, time: number) {
  [659.25, 987.77].forEach((f, i) => {
    const t0 = time + i * 0.065;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(f, t0);

    gain.gain.setValueAtTime(0.001, t0);
    gain.gain.linearRampToValueAtTime(0.11, t0 + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.001, t0 + 0.36);

    osc.connect(gain);
    gain.connect(dest);
    osc.start(t0);
    osc.stop(t0 + 0.38);
  });
}

export async function renderPromoAudioBuffer(
  mix: PromoAudioMixOptions = {}
): Promise<AudioBuffer> {
  const {
    customBacksound = null,
    backsoundStartSec = 0,
    backsoundVolume = 0.85,
    includeUiSfx = true,
    voiceoverBuffer = null,
  } = mix;

  const totalSamples = PROMO_AUDIO_SAMPLE_RATE * PROMO_DURATION_SEC;
  const ctx = new OfflineAudioContext(
    PROMO_AUDIO_CHANNELS,
    totalSamples,
    PROMO_AUDIO_SAMPLE_RATE
  );

  const master = ctx.createGain();
  master.gain.setValueAtTime(0.95, 0);
  master.gain.setValueAtTime(0.95, PROMO_DURATION_SEC - 0.9);
  master.gain.linearRampToValueAtTime(0.001, PROMO_DURATION_SEC);
  master.connect(ctx.destination);

  const duckFactor = voiceoverBuffer ? 0.42 : 1.0;
  const musicBus = ctx.createGain();
  musicBus.gain.setValueAtTime(Math.max(0, Math.min(1.2, backsoundVolume)) * duckFactor, 0);
  musicBus.connect(master);

  const noiseBuf = createNoiseBuffer(ctx, 1.0);

  if (customBacksound) {
    const bgSrc = ctx.createBufferSource();
    bgSrc.buffer = customBacksound;
    bgSrc.loop = true;

    const fadeGain = ctx.createGain();
    fadeGain.gain.setValueAtTime(0.001, 0);
    fadeGain.gain.linearRampToValueAtTime(1.0, 0.25);

    bgSrc.connect(fadeGain);
    fadeGain.connect(musicBus);

    const safeOffset =
      customBacksound.duration > 0
        ? Math.max(0, Math.min(backsoundStartSec, Math.max(0, customBacksound.duration - 0.05)))
        : 0;
    bgSrc.start(0, safeOffset);
  } else {
    // Refined Minimal Startup Product Score (Warm Rhodes + Deep Sub + Tight 120 BPM Pulse)
    const beatDur = 60 / PROMO_BPM; // 0.5s
    const chords = [
      { root: 55.0, notes: [220.0, 261.63, 329.63, 392.0] }, // Am7
      { root: 43.65, notes: [174.61, 220.0, 261.63, 329.63] }, // Fmaj7
      { root: 65.41, notes: [261.63, 329.63, 392.0, 493.88] }, // Cmaj7
      { root: 49.0, notes: [196.0, 246.94, 293.66, 392.0] }, // G6
    ];

    // Intro muted tension pulse (0 – 4.65s)
    scheduleElectricPianoChord(ctx, musicBus, [220.0, 261.63, 329.63], 0.1, 4.4, 0.045);

    // Main groove (5.0 – 26.0s)
    for (let beat = 10; beat < 52; beat++) {
      const t = beat * beatDur;
      const barIdx = Math.floor((beat - 10) / 4) % 4;
      const beatInBar = (beat - 10) % 4;
      const c = chords[barIdx];

      scheduleMinimalKick(ctx, musicBus, t, 0.38);
      scheduleSoftShaker(ctx, musicBus, noiseBuf, t + beatDur * 0.5, 0.042);

      if (beatInBar === 0) {
        scheduleElectricPianoChord(ctx, musicBus, c.notes, t, 1.9, 0.062);
      }
      if (beatInBar === 2) {
        // Subtle syncopated pluck on beat 3
        scheduleElectricPianoChord(ctx, musicBus, [c.notes[1], c.notes[3]], t + 0.25, 0.7, 0.04);
      }

      scheduleWarmSubBass(ctx, musicBus, c.root, t + 0.015, beatDur * 0.82, 0.2);
    }

    // Warm resolving Cmaj9 chord in CTA finale (26.0 – 30.0s)
    scheduleElectricPianoChord(ctx, musicBus, [261.63, 329.63, 392.0, 493.88, 587.33], 25.9, 3.9, 0.068);
  }

  // Subtle Tactile Foley & Air Swooshes
  if (includeUiSfx) {
    const sfxBus = ctx.createGain();
    sfxBus.gain.setValueAtTime(voiceoverBuffer ? 0.6 : 0.85, 0);
    sfxBus.connect(master);

    scheduleAirSwoosh(ctx, sfxBus, noiseBuf, 4.65, 0.48, 0.14); // T1 Paper wipe
    scheduleTactileTap(ctx, sfxBus, 7.35, 1150); // Scene 2 cursor click
    scheduleAirSwoosh(ctx, sfxBus, noiseBuf, 9.48, 0.5, 0.13); // T2 Viewport dive
    scheduleAirSwoosh(ctx, sfxBus, noiseBuf, 12.22, 0.42, 0.12); // T3 Horizontal sheet push
    scheduleAirSwoosh(ctx, sfxBus, noiseBuf, 14.72, 0.42, 0.12); // T4 Matte split
    scheduleAirSwoosh(ctx, sfxBus, noiseBuf, 17.22, 0.42, 0.11); // T5 Column step

    scheduleTactileTap(ctx, sfxBus, 19.5, 1250); // T6 Cursor click
    scheduleAirSwoosh(ctx, sfxBus, noiseBuf, 19.54, 0.48, 0.13);

    // Scene 4 notification chimes
    [20.6, 21.6, 22.6].forEach((pt) => scheduleSoftChime(ctx, sfxBus, pt));

    scheduleAirSwoosh(ctx, sfxBus, noiseBuf, 25.58, 0.48, 0.13); // T7 Dual shutter close
  }

  if (voiceoverBuffer) {
    const voSrc = ctx.createBufferSource();
    voSrc.buffer = voiceoverBuffer;
    const voGain = ctx.createGain();
    voGain.gain.setValueAtTime(1.05, 0);
    voSrc.connect(voGain);
    voGain.connect(master);
    voSrc.start(0);
  }

  return await ctx.startRendering();
}
