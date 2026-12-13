import { useCallback, useEffect, useState } from "react";

const MUTE_STORAGE_KEY = "medanat.sound.muted";
const MUTE_EVENT = "medanat:sound-change";

const INTERACTIVE_SELECTOR = [
  "a",
  "button",
  "input",
  "select",
  "textarea",
  "label",
  "summary",
  "[role='button']",
  "[role='tab']",
  "[role='menuitem']",
  "[role='option']",
  "[role='switch']",
  "[role='checkbox']",
  "canvas",
  ".ma-unit-card",
  ".ma-tier-btn",
  ".ma-sys-pill",
  ".ma-flex-badge",
  ".ma-dash-region-btn",
].join(",");

let sharedAudioCtx: AudioContext | null = null;
let noiseBufferCache: AudioBuffer | null = null;
let lastClickMs = 0;

/** Returns the shared Web Audio context, creating and resuming it on demand. */
export function getSharedAudioCtx(): AudioContext | null {
  if (typeof window === "undefined") return null;
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;
    if (!sharedAudioCtx || sharedAudioCtx.state === "closed") {
      sharedAudioCtx = new AudioCtx();
      noiseBufferCache = null;
    }
    if (sharedAudioCtx.state === "suspended") {
      sharedAudioCtx.resume().catch(() => {});
    }
    return sharedAudioCtx;
  } catch {
    return null;
  }
}

/** Reads the persisted global UI sound mute setting (default unmuted). */
export function isSoundMuted(): boolean {
  if (typeof window === "undefined") return false;
  try {
    return window.localStorage.getItem(MUTE_STORAGE_KEY) === "1";
  } catch {
    return false;
  }
}

/** Persists the global UI sound mute setting and notifies active subscribers. */
export function setSoundMuted(muted: boolean): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(MUTE_STORAGE_KEY, muted ? "1" : "0");
    window.dispatchEvent(new CustomEvent(MUTE_EVENT, { detail: muted }));
  } catch {
    // ignore storage errors
  }
}

/** React hook keeping components synchronized with the global sound mute toggle. */
export function useSoundMuted(): readonly [boolean, (next: boolean | ((prev: boolean) => boolean)) => void] {
  const [muted, setMutedState] = useState<boolean>(() => isSoundMuted());

  useEffect(() => {
    const onSync = () => setMutedState(isSoundMuted());
    window.addEventListener(MUTE_EVENT, onSync);
    window.addEventListener("storage", onSync);
    return () => {
      window.removeEventListener(MUTE_EVENT, onSync);
      window.removeEventListener("storage", onSync);
    };
  }, []);

  const updateMuted = useCallback((next: boolean | ((prev: boolean) => boolean)) => {
    const resolved = typeof next === "function" ? next(isSoundMuted()) : next;
    setSoundMuted(resolved);
    setMutedState(resolved);
  }, []);

  return [muted, updateMuted] as const;
}

function getClickNoiseBuffer(ctx: AudioContext): AudioBuffer {
  if (noiseBufferCache && noiseBufferCache.sampleRate === ctx.sampleRate) {
    return noiseBufferCache;
  }
  const dur = 0.014;
  const length = Math.max(1, Math.floor(ctx.sampleRate * dur));
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const channel = buffer.getChannelData(0);
  for (let i = 0; i < length; i++) {
    channel[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / length, 1.8);
  }
  noiseBufferCache = buffer;
  return buffer;
}

function triggerClickSynth(ctx: AudioContext, isInteractive: boolean): void {
  const now = ctx.currentTime;

  // Low-mid ceramic body thump
  const bodyOsc = ctx.createOscillator();
  const bodyGain = ctx.createGain();
  bodyOsc.type = "sine";
  bodyOsc.frequency.setValueAtTime(isInteractive ? 310 : 215, now);
  bodyOsc.frequency.exponentialRampToValueAtTime(isInteractive ? 95 : 82, now + (isInteractive ? 0.026 : 0.019));
  bodyGain.gain.setValueAtTime(isInteractive ? 0.14 : 0.085, now);
  bodyGain.gain.exponentialRampToValueAtTime(0.001, now + (isInteractive ? 0.028 : 0.021));
  bodyOsc.connect(bodyGain).connect(ctx.destination);
  bodyOsc.start(now);
  bodyOsc.stop(now + 0.032);

  // Crisp micro-transient click snap
  const noiseSrc = ctx.createBufferSource();
  noiseSrc.buffer = getClickNoiseBuffer(ctx);
  const filter = ctx.createBiquadFilter();
  filter.type = "bandpass";
  filter.frequency.setValueAtTime(isInteractive ? 2450 : 1850, now);
  filter.Q.setValueAtTime(1.6, now);
  const noiseGain = ctx.createGain();
  noiseGain.gain.setValueAtTime(isInteractive ? 0.11 : 0.065, now);
  noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 0.014);
  noiseSrc.connect(filter).connect(noiseGain).connect(ctx.destination);
  noiseSrc.start(now);

  // Subtle upper overtone when clicking interactive controls
  if (isInteractive) {
    const pingOsc = ctx.createOscillator();
    const pingGain = ctx.createGain();
    pingOsc.type = "triangle";
    pingOsc.frequency.setValueAtTime(760, now);
    pingOsc.frequency.exponentialRampToValueAtTime(420, now + 0.016);
    pingGain.gain.setValueAtTime(0.045, now);
    pingGain.gain.exponentialRampToValueAtTime(0.001, now + 0.017);
    pingOsc.connect(pingGain).connect(ctx.destination);
    pingOsc.start(now);
    pingOsc.stop(now + 0.02);
  }
}

/** Plays an immediate tactile UI click sound on cursor press. */
export function playCursorClick(isInteractive = true): void {
  if (isSoundMuted()) return;
  const nowMs = performance.now();
  if (nowMs - lastClickMs < 28) return;
  lastClickMs = nowMs;

  try {
    const ctx = getSharedAudioCtx();
    if (!ctx) return;
    if (ctx.state === "suspended") {
      ctx
        .resume()
        .then(() => {
          if (!isSoundMuted()) triggerClickSynth(ctx, isInteractive);
        })
        .catch(() => {});
      return;
    }
    triggerClickSynth(ctx, isInteractive);
  } catch {
    // ignore Web Audio errors
  }
}

/** Global listener mounted inside BrowserRouter so every cursor click plays tactile audio feedback. */
export function CursorClickSound(): null {
  useEffect(() => {
    const onPointerDown = (e: PointerEvent) => {
      if (e.button !== 0 && e.pointerType === "mouse") return;
      const target = e.target instanceof Element ? e.target : null;
      const isInteractive = Boolean(target?.closest(INTERACTIVE_SELECTOR));
      playCursorClick(isInteractive);
    };
    window.addEventListener("pointerdown", onPointerDown, true);
    return () => window.removeEventListener("pointerdown", onPointerDown, true);
  }, []);

  return null;
}
