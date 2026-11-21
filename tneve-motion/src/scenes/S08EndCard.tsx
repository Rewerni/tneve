import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame} from 'remotion';
import {Reveal} from '../components/Reveal';
import {at} from '../data/cues';
import {BRAND} from '../data/media';
import {E, lerp, mix, p} from '../lib/anim';
import {C, FONT, W} from '../theme/tokens';

const LOGO_W = 600; // tamanho nativo do PNG oficial (sem upscale)
const LOGO_H = 556;

/**
 * C08 — Assinatura. Logo OFICIAL sem redesenho/deformação: o símbolo é revelado de baixo
 * para cima (cresce como as raízes/pins) e o wordmark por máscara da esquerda para a direita.
 * Escala sempre uniforme. Quadro final = PNG original intacto.
 */
export const S08EndCard: React.FC = () => {
  const f = useCurrentFrame();
  const A = at('tneve_2') - 10;
  if (f < A) return null;

  const T = at('tneve_2');
  const split = BRAND.logoSplitY * 100;
  const tSym = p(f, T - 4, T + 20, E.out);
  const tWord = p(f, T + 6, T + 22, E.inOutSoft);
  const lift = mix(f, T - 4, T + 30, 34, 0, E.outSoft);
  const scale = mix(f, T - 4, T + 40, 0.96, 1, E.outSoft);
  const cam = mix(f, A, A + 160, 1, 1.03, E.linear); // respiração lenta da câmera
  const sweep = p(f, T + 22, T + 52, E.inOutSoft);
  const glow = p(f, A, T + 30, E.outSoft);

  const logoLeft = (W - LOGO_W) / 2;
  const logoTop = 430;
  const tagY = logoTop + LOGO_H + 70;

  return (
    <AbsoluteFill style={{transform: `scale(${cam})`, transformOrigin: '50% 45%'}}>
      {/* halo suave atrás da marca */}
      <div style={{position: 'absolute', left: W / 2 - 520, top: logoTop - 220, width: 1040, height: 1000, borderRadius: '50%',
        background: `radial-gradient(closest-side, rgba(247,227,181,0.55), rgba(139,169,196,0.18) 60%, rgba(249,250,253,0))`, opacity: glow, transform: `scale(${lerp(glow, 0.7, 1)})`}} />

      <div style={{position: 'absolute', left: logoLeft, top: logoTop, width: LOGO_W, height: LOGO_H, transform: `translateY(${lift}px) scale(${scale})`, transformOrigin: '50% 60%'}}>
        {/* símbolo */}
        <Img src={staticFile(BRAND.logo)} style={{position: 'absolute', inset: 0, width: LOGO_W, height: LOGO_H,
          clipPath: `inset(${(1 - tSym) * split}% -2% ${100 - split}% -2%)`, opacity: Math.min(1, tSym * 1.8),
          filter: `drop-shadow(0 ${18 * tSym}px ${30 * tSym}px rgba(28,62,82,0.16))`}} />
        {/* wordmark */}
        <Img src={staticFile(BRAND.logo)} style={{position: 'absolute', inset: 0, width: LOGO_W, height: LOGO_H,
          clipPath: `inset(${split}% ${(1 - tWord) * 100}% 0% 0%)`, transform: `translateX(${(1 - tWord) * -18}px)`}} />
        {/* brilho único sobre o metal (não altera geometria) */}
        {sweep > 0 && sweep < 1 ? (
          <div style={{position: 'absolute', inset: 0, clipPath: `inset(0 0 ${100 - split}% 0)`,
            WebkitMaskImage: `url(${staticFile(BRAND.logo)})`, WebkitMaskSize: '100% 100%', maskImage: `url(${staticFile(BRAND.logo)})`, maskSize: '100% 100%',
            background: `linear-gradient(105deg, rgba(255,255,255,0) ${sweep * 140 - 30}%, rgba(255,255,255,0.45) ${sweep * 140 - 15}%, rgba(255,255,255,0) ${sweep * 140}%)`,
            mixBlendMode: 'soft-light'}} />
        ) : null}
      </div>

      {/* assinatura */}
      <div style={{position: 'absolute', left: 0, width: W, top: tagY, textAlign: 'center', fontFamily: FONT.display, whiteSpace: 'nowrap'}}>
        <div style={{fontSize: 66, fontWeight: 600, color: C.graphite, letterSpacing: '-0.02em', lineHeight: 1.1}}>
          <Reveal text="Descubra sua próxima" at={at('descubra') - 4} dur={20} />
        </div>
        <div style={{fontSize: 96, fontWeight: 700, color: C.cyan, letterSpacing: '-0.035em', lineHeight: 1.1, marginTop: 2}}>
          <Reveal text="experiência." at={at('experiencia') - 5} dur={20} stagger={1.2} tilt={4} />
        </div>
      </div>
      <div style={{position: 'absolute', left: 0, width: W, top: tagY + 290, textAlign: 'center', fontFamily: FONT.text, fontSize: 34, fontWeight: 600,
        color: C.petrol, letterSpacing: '0.04em', opacity: p(f, at('experiencia') + 8, at('experiencia') + 24, E.linear) * 0.8,
        transform: `translateY(${mix(f, at('experiencia') + 8, at('experiencia') + 30, 16, 0)}px)`}}>
        {BRAND.url}
      </div>
    </AbsoluteFill>
  );
};
