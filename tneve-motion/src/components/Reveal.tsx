import React from 'react';
import {useCurrentFrame} from 'remotion';
import {E, p} from '../lib/anim';

type Props = {
  text: string;
  /** frame de entrada (absoluto) */
  at: number;
  dur?: number;
  /** frame de saída (absoluto) — a linha sai pela máscara no sentido do movimento */
  out?: number;
  outDur?: number;
  /** atraso entre caracteres (frames); 0 = linha inteira */
  stagger?: number;
  /** inclinação inicial (graus) — dá direção ao gesto */
  tilt?: number;
  /** direção do gesto: 1 = de baixo para cima */
  dir?: 1 | -1;
  style?: React.CSSProperties;
  pieceStyle?: (i: number) => React.CSSProperties | undefined;
};

/**
 * Revelação tipográfica por máscara direcional. A máscara tem folga vertical para
 * acentos (Ê, Í, Ó) e descendentes não serem cortados.
 */
export const Reveal: React.FC<Props> = ({text, at, dur = 16, out, outDur = 12, stagger = 0, tilt = 0, dir = 1, style, pieceStyle}) => {
  const f = useCurrentFrame();
  const pieces = stagger > 0 ? Array.from(text) : [text];
  const n = pieces.length;
  return (
    <span
      style={{
        display: 'inline-block', overflow: 'hidden', whiteSpace: 'pre',
        padding: '0.2em 0.06em 0.22em', margin: '-0.2em -0.06em -0.22em', verticalAlign: 'top',
        ...style,
      }}
    >
      {pieces.map((ch, i) => {
        const a = at + i * stagger;
        const tIn = p(f, a, a + dur, E.out);
        const o = out !== undefined ? out + (stagger > 0 ? (i * stagger) / 2 : 0) : Infinity;
        const tOut = out !== undefined ? p(f, o, o + outDur, E.exit) : 0;
        // curso > 1 linha: ascendentes/acentos e descendentes (g, ç, p) saem inteiros da máscara
        const y = (1 - tIn) * 140 * dir - tOut * 155 * dir;
        const r = (1 - tIn) * tilt;
        return (
          <span
            key={i}
            style={{
              display: 'inline-block', whiteSpace: 'pre',
              transform: `translateY(${y}%) rotate(${r}deg)`, transformOrigin: '0% 100%',
              opacity: Math.min(1, tIn * 2.2) * (1 - tOut),
              ...(pieceStyle?.(i) ?? {}),
            }}
          >
            {ch}
          </span>
        );
      })}
    </span>
  );
};
