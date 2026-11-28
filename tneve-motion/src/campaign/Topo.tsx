import React from 'react';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import {EASE, mixHex, pr} from './motion';
import {C, H, W} from '../theme/tokens';

/**
 * Curvas de nível orgânicas ("Cartographic Wayfinding" da marca). Desenham-se de
 * dentro para fora (gaps decrescentes) e respondem a eventos com uma onda que
 * percorre os anéis — sempre decoração: só traço e opacidade.
 */
export const Topo: React.FC<{
  cx: number;
  cy: number;
  scale?: number;
  opacity?: number;
  drawAt?: number;
  ripples?: {at: number; color?: string}[];
  rings?: number;
  accent?: string;
}> = ({cx, cy, scale = 1, opacity = 1, drawAt = 0, ripples = [], rings = 10, accent = C.cyan}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const sec = frame / fps;
  const N = 120;
  const paths = Array.from({length: rings}).map((_, i) => {
    const base = (110 + i * 92) * scale;
    let d = '';
    for (let k = 0; k <= N; k++) {
      const a = (k / N) * Math.PI * 2;
      const r = base * (1
        + 0.07 * Math.sin(3 * a + 0.8 + i * 0.42 + sec * 0.22)
        + 0.045 * Math.sin(5 * a - 1.3 - i * 0.31 - sec * 0.17)
        + 0.03 * Math.sin(2 * a + 2.1 + i * 0.2 + sec * 0.11));
      const x = cx + Math.cos(a) * r * 1.08;
      const y = cy + Math.sin(a) * r;
      d += `${k ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`;
    }
    return d + 'Z';
  });
  return (
    <svg width={W} height={H} style={{position: 'absolute', inset: 0, opacity}}>
      {paths.map((d, i) => {
        const start = drawAt + 0.6 * (1 - Math.pow(0.86, i)) / (1 - 0.86) * 0.11; // gaps decrescentes
        const draw = pr(frame, fps, start, start + 0.9, EASE.out);
        let wave = 0;
        let waveColor = accent;
        for (const r of ripples) {
          const pos = (sec - r.at) / 0.09; // anel atingido pela onda
          const w = Math.exp(-Math.pow(pos - i, 2) / 1.6) * (sec >= r.at ? 1 : 0);
          if (w > wave) {
            wave = w;
            waveColor = r.color ?? accent;
          }
        }
        const baseO = 0.34 - i * 0.022;
        return (
          <path key={i} d={d} fill="none" stroke={mixHex(C.lightBlue, waveColor, wave)} strokeWidth={2 + wave * 1.5}
            strokeOpacity={Math.max(0.06, baseO) + wave * 0.45} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - draw} />
        );
      })}
    </svg>
  );
};
