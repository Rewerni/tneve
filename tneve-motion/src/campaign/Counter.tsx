import React from 'react';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import {EASE, lerp, mixHex, pr, sp, SPRING} from './motion';

export type CounterChange = {
  at: number; // s
  to: number;
  tone: string; // cor do destaque (relacionada ao estado escolhido)
  emph: number; // escala máxima do destaque (1,35–1,45 p/ o lead; menor p/ efeitos secundários)
};

/** Estado do contador num instante: valor anterior, atual e a mudança em curso. */
export const counterAt = (sec: number, initial: number, changes: CounterChange[]) => {
  let prev = initial;
  let cur = initial;
  let change: CounterChange | null = null;
  for (const c of changes) {
    if (sec >= c.at) {
      prev = cur;
      cur = c.to;
      change = c;
    }
  }
  return {prev, cur, change};
};

/**
 * Animated counter: o número antigo sai pela máscara, o novo entra por mola
 * (sobe quando aumenta, desce quando diminui), cresce ~40%, ganha a cor do estado
 * e volta com retorno elástico discreto. Algarismos tabulares + escala por transform:
 * nada ao redor se desloca.
 */
export const AnimatedCounter: React.FC<{
  initial: number;
  changes: CounterChange[];
  size: number; // px
  color: string;
  weight?: number;
  onHighlight?: (k: number, tone: string) => void;
}> = ({initial, changes, size, color, weight = 700}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const {prev, cur, change} = counterAt(frame / fps, initial, changes);
  const digitStyle: React.CSSProperties = {
    position: 'absolute', left: 0, right: 0, top: 0, textAlign: 'center',
    fontFamily: 'Inter', fontVariantNumeric: 'tabular-nums', lineHeight: 1.25,
  };
  if (!change) {
    return (
      <span style={{position: 'relative', display: 'inline-block', width: '0.68em', height: '1.25em', fontSize: size, fontWeight: weight, color, verticalAlign: 'middle'}}>
        <span style={digitStyle}>{cur}</span>
      </span>
    );
  }
  const a = change.at;
  const dir = cur >= prev ? 1 : -1;
  const outT = pr(frame, fps, a, a + 0.2, EASE.out);
  const inT = sp(frame, fps, a + 0.03, SPRING.settle);
  // destaque: sobe rápido (0,14 s) e volta com mola elástica curta
  const up = pr(frame, fps, a, a + 0.14, EASE.out);
  const back = sp(frame, fps, a + 0.16, SPRING.pop);
  const scale = frame / fps < a + 0.16 ? lerp(up, 1, change.emph) : lerp(back, change.emph, 1);
  const k = pr(frame, fps, a, a + 0.1, EASE.out) * (1 - pr(frame, fps, a + 0.62, a + 1.15, EASE.inOut));
  const ink = mixHex(color, change.tone, k);
  return (
    <span style={{position: 'relative', display: 'inline-block', width: '0.68em', height: '1.25em', fontSize: size, fontWeight: weight, verticalAlign: 'middle'}}>
      {/* brilho radial mínimo */}
      <span style={{position: 'absolute', left: '50%', top: '50%', width: '2.6em', height: '2.6em', marginLeft: '-1.3em', marginTop: '-1.3em', borderRadius: '50%',
        background: `radial-gradient(closest-side, ${change.tone}, rgba(255,255,255,0))`, opacity: 0.2 * k * (change.emph > 1.3 ? 1 : 0.5), transform: `scale(${0.6 + 0.4 * k})`}} />
      <span style={{position: 'absolute', inset: 0, overflow: 'hidden', transform: `scale(${scale})`, transformOrigin: '50% 55%'}}>
        <span style={{...digitStyle, color, transform: `translateY(${-dir * 110 * outT}%)`, opacity: 1 - outT}}>{prev}</span>
        <span style={{...digitStyle, color: ink, transform: `translateY(${dir * 110 * (1 - inT)}%)`, opacity: Math.min(1, inT * 2)}}>{cur}</span>
      </span>
    </span>
  );
};

/** Intensidade do destaque de um contador (para tingir o ícone/rótulo junto). */
export const counterGlow = (sec: number, changes: CounterChange[]) => {
  let best = 0;
  let tone = '#000000';
  for (const c of changes) {
    const k = Math.min(1, Math.max(0, (sec - c.at) / 0.1)) * (1 - Math.min(1, Math.max(0, (sec - c.at - 0.62) / 0.53)));
    if (sec >= c.at && k > best) {
      best = k;
      tone = c.tone;
    }
  }
  return {k: best, tone};
};
