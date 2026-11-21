import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {Phone, PHONE} from '../components/Phone';
import {Pin} from '../components/Pin';
import {Reveal} from '../components/Reveal';
import {at, end} from '../data/cues';
import {drift, E, lerp, mix, p} from '../lib/anim';
import {C, FONT, MARGIN_X} from '../theme/tokens';

/**
 * C06 — "Tudo pra facilitar seu próximo programa."
 * Celular 2,5D entra em 3/4, a câmera faz um travelling lateral (parallax por profundidade)
 * e a tipografia é revelada abaixo. Card conceitual (NÃO é notificação do sistema).
 */
export const S06App: React.FC = () => {
  const f = useCurrentFrame();
  const A = at('tudo') - 1;
  const Z = at('baixe') + 8;
  if (f < A || f > Z) return null;

  const tIn = p(f, A, A + 30, E.out);
  const truck = p(f, A, at('baixe'), E.inOutSoft); // travelling lateral contínuo
  const tOut = p(f, end('programa') - 8, at('baixe') - 2, E.in); // câmera passa pelo celular

  const camX = lerp(truck, 36, -36);
  const phoneX = 600 + camX * 1.6 - tOut * 980;
  const phoneY = 690 + (1 - tIn) * 1250 + drift(f, 2, 6, 1) - tOut * 60;
  const phoneScale = lerp(tIn, 0.92, 1) * (1 + tOut * 0.55);
  const ry = lerp(tIn, -34, -16) + truck * 6 - tOut * 26;
  const rx = lerp(tIn, 14, 5) + drift(f, 4, 0.8, 1.2);
  const rz = lerp(tIn, 9, 3) - truck * 1.5;
  const scroll = p(f, at('facilitar'), end('programa'), E.inOutSoft);

  // sombra de contato acompanha a altura do aparelho
  const shadowO = 0.32 * tIn * (1 - tOut);

  // card conceitual sai de dentro da tela em "próximo"
  const tCard = p(f, at('proximo') - 4, at('proximo') + 18, E.out);
  const cardX = lerp(tCard, phoneX - 120, MARGIN_X - 6) + camX * 2.4 - tOut * 1200;
  const cardY = lerp(tCard, 690, 500) + drift(f, 9, 7, 1.4);

  const textOut = end('programa') - 2;

  return (
    <AbsoluteFill>
      {/* sombra de contato */}
      <div style={{
        position: 'absolute', left: phoneX - 230, top: phoneY + PHONE.h / 2 - 10, width: 460, height: 70, borderRadius: '50%',
        background: 'radial-gradient(closest-side, rgba(28,62,82,0.55), rgba(28,62,82,0))', opacity: shadowO, filter: 'blur(10px)',
        transform: `scaleX(${1 - truck * 0.15})`,
      }} />
      {/* celular */}
      <div style={{position: 'absolute', left: phoneX - PHONE.w / 2, top: phoneY - PHONE.h / 2, perspective: 2600, transform: `scale(${phoneScale})`, opacity: 1 - p(f, at('baixe') - 10, at('baixe') - 2, E.linear)}}>
        <Phone rx={rx} ry={ry} rz={rz} scroll={scroll} glare={0.4 + truck * 0.6} />
      </div>

      {/* card conceitual de descoberta (visual demonstrativo) */}
      {tCard > 0 ? (
        <div style={{
          position: 'absolute', left: cardX, top: cardY, width: 470, padding: '28px 30px', borderRadius: 30,
          background: 'rgba(255,255,255,0.94)', boxShadow: '0 30px 70px rgba(28,62,82,0.22), 0 6px 16px rgba(28,62,82,0.10)',
          display: 'flex', alignItems: 'center', gap: 22, opacity: Math.min(1, tCard * 2.5),
          transform: `perspective(1600px) rotateY(${lerp(tCard, 28, 8)}deg) rotateZ(${lerp(tCard, 6, -2)}deg) scale(${lerp(tCard, 0.6, 1)})`,
          transformOrigin: '100% 50%',
        }}>
          <div style={{width: 76, height: 76, borderRadius: 22, background: `linear-gradient(150deg, ${C.cyan}, ${C.petrol})`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0}}>
            <Pin size={30} color={C.white} dot={C.petrol} />
          </div>
          <div style={{fontFamily: FONT.text, fontSize: 33, fontWeight: 600, color: C.graphite, lineHeight: 1.18, letterSpacing: '-0.01em'}}>
            Explore novas
            <br />
            possibilidades
          </div>
        </div>
      ) : null}

      {/* tipografia */}
      <div style={{position: 'absolute', left: MARGIN_X, top: 1250, color: C.graphite}}>
        <div style={{fontFamily: FONT.text, fontSize: 46, fontWeight: 500, color: 'rgba(43,52,61,0.78)', letterSpacing: '-0.005em', whiteSpace: 'nowrap'}}>
          <Reveal text="Tudo pra facilitar" at={at('tudo') - 3} dur={16} out={textOut} outDur={10} />
        </div>
        <div style={{fontFamily: FONT.display, fontSize: 92, fontWeight: 700, lineHeight: 1.02, letterSpacing: '-0.03em', marginTop: 10, whiteSpace: 'nowrap'}}>
          <Reveal text="seu próximo" at={at('seu') - 3} dur={18} tilt={3} out={textOut + 2} outDur={10} />
          <br />
          <Reveal text="programa." at={at('programa') - 4} dur={18} tilt={3} out={textOut + 4} outDur={10} style={{color: C.petrol}} />
        </div>
      </div>
      {/* linha ciano de apoio, cresce com "facilitar" */}
      <div style={{position: 'absolute', left: MARGIN_X, top: 1226, height: 5, borderRadius: 3, background: C.cyan,
        width: mix(f, at('facilitar') - 4, at('facilitar') + 14, 0, 56) * (1 - p(f, textOut, textOut + 10, E.in))}} />
    </AbsoluteFill>
  );
};
