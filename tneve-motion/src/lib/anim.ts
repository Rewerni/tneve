import {Easing, interpolate} from 'remotion';

// Curvas autorais: entradas com desaceleração longa (inércia), trocas de cena em in-out.
export const E = {
  out: Easing.bezier(0.16, 1, 0.3, 1),
  outSoft: Easing.bezier(0.22, 1, 0.36, 1),
  inOut: Easing.bezier(0.7, 0, 0.25, 1),
  inOutSoft: Easing.bezier(0.45, 0, 0.25, 1),
  in: Easing.bezier(0.55, 0, 0.8, 0.15),
  exit: Easing.bezier(0.6, 0, 0.4, 1), // saída: arranque rápido, sem 'pendurar'
  settle: Easing.bezier(0.25, 1.25, 0.5, 1), // micro-overshoot (sem bounce)
  linear: (t: number) => t,
};

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

/** Progresso 0→1 entre os frames a e b. */
export const p = (f: number, a: number, b: number, e: (t: number) => number = E.out) =>
  interpolate(f, [a, b], [0, 1], {...clamp, easing: e});

export const lerp = (t: number, a: number, b: number) => a + (b - a) * t;

/** Valor animado entre `from` e `to` nos frames a→b. */
export const mix = (f: number, a: number, b: number, from: number, to: number, e?: (t: number) => number) =>
  lerp(p(f, a, b, e), from, to);

export type Box = {x: number; y: number; w: number; h: number; r?: number; rot?: number};

export const lerpBox = (t: number, a: Box, b: Box): Box => ({
  x: lerp(t, a.x, b.x),
  y: lerp(t, a.y, b.y),
  w: lerp(t, a.w, b.w),
  h: lerp(t, a.h, b.h),
  r: lerp(t, a.r ?? 0, b.r ?? 0),
  rot: lerp(t, a.rot ?? 0, b.rot ?? 0),
});

/** Ruído suave determinístico (para drift orgânico, sem aleatoriedade entre renders). */
export const drift = (f: number, seed: number, amp = 1, speed = 1) =>
  amp * (Math.sin(f * 0.031 * speed + seed * 1.7) * 0.6 + Math.sin(f * 0.017 * speed + seed * 3.1) * 0.4);

const ctx = typeof document !== 'undefined' ? document.createElement('canvas').getContext('2d') : null;
/** Largura de texto já com a webfont carregada (FontGate garante isso). */
export const measureText = (text: string, font: string, letterSpacingPx = 0) => {
  if (!ctx) return text.length * 0.6 * 100;
  ctx.font = font;
  return ctx.measureText(text).width + letterSpacingPx * Math.max(0, text.length - 1);
};
