import React from 'react';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import {EASE, pr, sp, SPRING} from './motion';
import {FONT} from '../theme/tokens';

/**
 * Palavra revelada por máscara direcional (mola), com saída mais curta e simultânea.
 * `letters`: atrasos por letra (s) — use gaps DECRESCENTES para soar orgânico.
 */
export const KWord: React.FC<{
  text: string;
  at: number;
  out?: number;
  outDur?: number;
  tilt?: number;
  letters?: number[];
  config?: Parameters<typeof sp>[3];
  style?: React.CSSProperties;
}> = ({text, at, out, outDur = 0.24, tilt = 5, letters, config = SPRING.settle, style}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const pieces = letters ? Array.from(text) : [text];
  const o = out !== undefined ? pr(frame, fps, out, out + outDur, EASE.inOut) : 0;
  return (
    <span style={{display: 'inline-block', overflow: 'hidden', whiteSpace: 'pre', verticalAlign: 'top', padding: '0.22em 0.08em 0.24em', margin: '-0.22em -0.08em -0.24em', ...style}}>
      {pieces.map((ch, i) => {
        const s = sp(frame, fps, at + (letters ? letters[Math.min(i, letters.length - 1)] : 0), config);
        return (
          <span key={i} style={{
            display: 'inline-block', whiteSpace: 'pre', transformOrigin: '0% 100%',
            transform: `translateY(${(1 - s) * 128 - o * 135}%) rotate(${(1 - s) * tilt}deg)`,
            opacity: Math.min(1, s * 2.5) * (1 - o),
          }}>{ch}</span>
        );
      })}
    </span>
  );
};

export type HeadWord = {t: string; color?: string; weight?: number};
export type HeadLine = {size: number; weight: number; words: HeadWord[]};

/**
 * Título de cena: linha 1 = pergunta (lead), linha 2 = apoio.
 * Entrada em onda (palavras com gaps decrescentes, linha 2 sobreposta); saída simultânea.
 */
export const Headline: React.FC<{lines: HeadLine[]; at: number; out: number; x: number; y: number; color: string}> = ({lines, at, out, x, y, color}) => (
  <div style={{position: 'absolute', left: x, top: y, fontFamily: FONT.display, color}}>
    {lines.map((line, li) => (
      <div key={li} style={{fontSize: line.size, fontWeight: line.weight, lineHeight: 1.04, letterSpacing: '-0.035em', whiteSpace: 'nowrap', marginTop: li ? line.size * 0.06 : 0}}>
        {line.words.map((w, wi) => {
          const delay = li * 0.13 + wi * 0.07 * (1 - 0.15 * wi);
          return (
            <React.Fragment key={wi}>
              <KWord text={w.t} at={at + delay} out={out} style={{color: w.color, fontWeight: w.weight}} />
              {wi < line.words.length - 1 ? <span style={{display: 'inline-block', width: '0.26em'}} /> : null}
            </React.Fragment>
          );
        })}
      </div>
    ))}
  </div>
);
