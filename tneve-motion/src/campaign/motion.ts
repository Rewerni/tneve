import {Easing, interpolate, spring, SpringConfig} from 'remotion';

// ============================================================================
// Sistema de movimento das campanhas TNEVE (tempos em SEGUNDOS, independente de fps).
// Curvas e molas seguem a filosofia de Emil Kowalski: ease-out forte p/ entradas,
// ease-in-out forte p/ movimento em tela, molas com bounce discreto (0,1–0,25).
// ============================================================================
export const EASE = {
  out: Easing.bezier(0.23, 1, 0.32, 1), // entradas e saídas de UI
  inOut: Easing.bezier(0.77, 0, 0.175, 1), // câmera e movimento em tela
  drawer: Easing.bezier(0.32, 0.72, 0, 1), // deslocamentos longos, sensação iOS
  linear: (t: number) => t,
};

export const SPRING: Record<'ui' | 'settle' | 'pop' | 'soft', Partial<SpringConfig>> = {
  ui: {damping: 22, stiffness: 190, mass: 1}, // sem overshoot visível
  settle: {damping: 15, stiffness: 175, mass: 0.9}, // overshoot discreto (≈ bounce 0,15)
  pop: {damping: 11, stiffness: 165, mass: 0.8}, // retorno elástico curto (contadores)
  soft: {damping: 26, stiffness: 110, mass: 1}, // cartões e camadas grandes
};

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

/** Progresso 0→1 entre os segundos a e b. */
export const pr = (frame: number, fps: number, a: number, b: number, e: (t: number) => number = EASE.out) =>
  interpolate(frame / fps, [a, b], [0, 1], {...clamp, easing: e});

/** Mola disparada no segundo `at` (0 antes disso). */
export const sp = (frame: number, fps: number, at: number, config: Partial<SpringConfig> = SPRING.ui) => {
  const local = frame - Math.round(at * fps);
  return local <= 0 ? 0 : spring({frame: local, fps, config});
};

export const lerp = (t: number, a: number, b: number) => a + (b - a) * t;

/** Deriva orgânica determinística (câmera "viva"). */
export const wobble = (sec: number, seed: number, amp: number, speed = 1) =>
  amp * (Math.sin(sec * 0.9 * speed + seed * 1.7) * 0.6 + Math.sin(sec * 0.53 * speed + seed * 3.1) * 0.4);

const hex = (h: string) => {
  const n = parseInt(h.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};
/** Mistura duas cores hex. */
export const mixHex = (a: string, b: string, t: number) => {
  const A = hex(a);
  const B = hex(b);
  const c = A.map((v, i) => Math.round(v + (B[i] - v) * Math.min(1, Math.max(0, t))));
  return `rgb(${c[0]},${c[1]},${c[2]})`;
};

/** Keyframes genéricos: valor numérico por segundo, com curva por segmento. */
export type Key<T> = {t: number; v: T; ease?: (t: number) => number};
export const keyed = <T extends Record<string, number>>(sec: number, keys: Key<T>[]): T => {
  if (sec <= keys[0].t) return keys[0].v;
  for (let i = 0; i < keys.length - 1; i++) {
    const a = keys[i];
    const b = keys[i + 1];
    if (sec < b.t) {
      const e = (b.ease ?? EASE.inOut)((sec - a.t) / (b.t - a.t));
      const out = {} as Record<string, number>;
      for (const k of Object.keys(a.v)) out[k] = lerp(e, a.v[k], b.v[k] ?? a.v[k]);
      return out as T;
    }
  }
  return keys[keys.length - 1].v;
};

const ctx = typeof document !== 'undefined' ? document.createElement('canvas').getContext('2d') : null;
export const textWidth = (text: string, font: string, letterSpacingPx = 0) => {
  if (!ctx) return text.length * 10;
  ctx.font = font;
  return ctx.measureText(text).width + letterSpacingPx * Math.max(0, text.length - 1);
};
