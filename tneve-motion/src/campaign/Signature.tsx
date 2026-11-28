import React from 'react';
import {Img, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {BRAND} from '../data/media';
import {C, FONT, MARGIN_X, W} from '../theme/tokens';
import {KWord} from './Kinetic';
import {EASE, lerp, pr, sp, SPRING, textWidth} from './motion';
import {TONE} from './palette';

export type SignatureProps = {
  at: number; // s — entrada da primeira palavra
  words: {t: string; color?: string}[]; // frase-assinatura (ex.: Descubra. Escolha. Viva.)
  ctaPre: string; // "Baixe o"
  ctaAccent: string; // "app."
  url?: string;
  bigSize?: number; // tamanho da frase empilhada (px)
  tempo?: number; // <1 acelera a assinatura
  leadLater?: boolean; // palavras da direita chegam antes (evita cruzamento com 2 palavras longas)
};

const BIG = 150;
const SMALL = 50;
export const ICON = 440; // ícone do app (quadrado, sem distorção)
export const ICON_TOP = 470;
const ICON_R = 0.235; // cantos bem arredondados, proporção de ícone de app

/**
 * Assinatura reutilizável das campanhas: a frase entra grande, empilhada e à esquerda;
 * depois se recolhe numa linha sob o ÍCONE OFICIAL do app (cantos arredondados de ícone,
 * escala sempre uniforme), e o CTA fecha a peça.
 */
export const Signature: React.FC<SignatureProps> = ({at, words, ctaPre, ctaAccent, url, bigSize = BIG, tempo = 1, leadLater = false}) => {
  const BIGS = bigSize;
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const sec = frame / fps;
  if (sec < at - 0.1) return null;

  const MORPH = at + 1.1 * tempo;
  const font = (px: number) => `700 ${px}px Poppins`;
  const wBig = words.map((w) => textWidth(w.t, font(BIGS), -BIGS * 0.035));
  const k = SMALL / BIGS;
  const gap = SMALL * 0.3;
  const total = wBig.reduce((s, w) => s + w * k, 0) + gap * (words.length - 1);
  let cursor = (W - total) / 2;
  const targets = wBig.map((w) => {
    const x = cursor;
    cursor += w * k + gap;
    return x;
  });
  const lineTop = ICON_TOP + ICON + 64;

  const L0 = MORPH + 0.42 * tempo; // o ícone nasce quando as palavras já liberaram o espaço
  const ic = sp(frame, fps, L0, SPRING.settle);
  const icOp = pr(frame, fps, L0, L0 + 0.22, EASE.out);
  const shine = pr(frame, fps, L0 + 0.35, L0 + 1.05, EASE.inOut);
  const CTA = L0 + 0.62 * tempo;

  return (
    <>
      {/* ícone oficial do app: entra como um app pousando na tela */}
      <div style={{position: 'absolute', left: (W - ICON) / 2, top: ICON_TOP, width: ICON, height: ICON, opacity: icOp,
        transform: `translateY(${lerp(ic, 70, 0)}px) scale(${lerp(ic, 0.86, 1)}) rotate(${lerp(ic, -4, 0)}deg)`, transformOrigin: '50% 60%'}}>
        <div style={{position: 'absolute', inset: 0, borderRadius: `${ICON_R * 100}%`,
          boxShadow: `0 ${34 * ic}px ${80 * ic}px rgba(28,62,82,${0.32 * ic}), 0 ${6 * ic}px ${16 * ic}px rgba(28,62,82,${0.16 * ic})`}} />
        <div style={{position: 'absolute', inset: 0, borderRadius: `${ICON_R * 100}%`, overflow: 'hidden'}}>
          <Img src={staticFile(BRAND.appIconBlue)} style={{display: 'block', width: '100%', height: '100%'}} />
          {/* reflexo de vidro: uma única passada */}
          {shine > 0 && shine < 1 ? (
            <div style={{position: 'absolute', inset: 0,
              background: `linear-gradient(115deg, rgba(255,255,255,0) ${shine * 160 - 40}%, rgba(255,255,255,0.28) ${shine * 160 - 22}%, rgba(255,255,255,0) ${shine * 160 - 4}%)`}} />
          ) : null}
          <div style={{position: 'absolute', inset: 0, borderRadius: `${ICON_R * 100}%`, boxShadow: 'inset 0 0 0 2px rgba(255,255,255,0.14)'}} />
        </div>
      </div>

      {/* frase-assinatura: grande → linha sob a marca */}
      {words.map((w, i) => {
        const lead = leadLater ? i * 0.1 : 0;
        const m = pr(frame, fps, MORPH - lead * 0.5, MORPH + 0.72 - lead, EASE.inOut); // deslocamento
        const ms = pr(frame, fps, MORPH, MORPH + 0.46, EASE.out); // escala encolhe primeiro
        const x = lerp(m, MARGIN_X, targets[i]);
        const y = lerp(m, 700 + i * BIGS * 1.12, lineTop);
        const s = lerp(ms, 1, k);
        return (
          <div key={i} style={{position: 'absolute', left: x, top: y, transform: `scale(${s})`, transformOrigin: '0 0',
            fontFamily: FONT.display, fontSize: BIGS, fontWeight: 700, lineHeight: 1, letterSpacing: '-0.035em', color: w.color ?? C.graphite, whiteSpace: 'nowrap'}}>
            <KWord text={w.t} at={at + i * 0.24 * (1 - 0.12 * i) * tempo} tilt={5} />
          </div>
        );
      })}

      {/* CTA */}
      <div style={{position: 'absolute', left: 0, width: W, top: lineTop + 112, textAlign: 'center', fontFamily: FONT.display, fontSize: 88, fontWeight: 700, letterSpacing: '-0.035em', color: C.graphite, whiteSpace: 'nowrap'}}>
        <KWord text={ctaPre} at={CTA} />
        <span style={{display: 'inline-block', width: '0.26em'}} />
        <KWord text={ctaAccent} at={CTA + 0.08} style={{color: TONE.cyanText}} />
      </div>
      {url ? (
        <div style={{position: 'absolute', left: 0, width: W, top: lineTop + 240, textAlign: 'center', fontFamily: FONT.text, fontSize: 32, fontWeight: 600,
          letterSpacing: '0.04em', color: C.petrol, opacity: 0.75 * pr(frame, fps, CTA + 0.3, CTA + 0.7, EASE.out),
          transform: `translateY(${lerp(pr(frame, fps, CTA + 0.3, CTA + 0.8, EASE.out), 14, 0)}px)`}}>
          {url}
        </div>
      ) : null}
    </>
  );
};

/** Momento em que a logomarca aparece (para sincronizar ondas/efeitos externos). */
export const signatureLogoAt = (at: number, tempo = 1) => at + (1.1 + 0.42) * tempo;
