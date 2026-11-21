import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame} from 'remotion';
import {Pin} from '../components/Pin';
import {Reveal} from '../components/Reveal';
import {at, end} from '../data/cues';
import {BRAND} from '../data/media';
import {drift, E, lerp, measureText, mix, p} from '../lib/anim';
import {C, FONT, MARGIN_X, W} from '../theme/tokens';

/** C07 — "Baixe o app e comece a explorar." Primeiro momento hero, fundo claro. */
export const S07Cta: React.FC = () => {
  const f = useCurrentFrame();
  const A = at('baixe') - 6;
  const Z = at('tneve_2') + 4;
  if (f < A || f > Z) return null;

  const OUT = end('explorar') - 2; // saída escalonada antes de "TNEVE"
  const APP_SIZE = 250;
  const appW = measureText('app', `800 ${APP_SIZE}px Poppins`, -APP_SIZE * 0.04);
  const tIcon = p(f, at('app') + 1, at('app') + 19, E.settle);
  const iconOut = p(f, OUT + 2, OUT + 10, E.exit);

  // rota sinuosa nasce sob "explorar" e conduz para o end card
  const tRoute = p(f, at('explorar') - 6, end('explorar') + 6, E.inOutSoft);
  const routeOut = p(f, OUT + 8, OUT + 16, E.linear);
  const tPin = p(f, end('explorar') - 6, end('explorar') + 8, E.settle);

  const glow = p(f, at('app') - 4, at('app') + 30, E.outSoft);

  return (
    <AbsoluteFill>
      {/* luz ciano que "acende" com app */}
      <div style={{position: 'absolute', left: -200, top: 560, width: 1100, height: 900, borderRadius: '50%',
        background: 'radial-gradient(closest-side, rgba(78,178,201,0.20), rgba(78,178,201,0))',
        transform: `scale(${lerp(glow, 0.6, 1.05)}) translate(${drift(f, 3, 10, 1)}px, 0)`, opacity: glow * (1 - routeOut)}} />

      <div style={{position: 'absolute', left: MARGIN_X - 6, top: 640, fontFamily: FONT.display, color: C.graphite, whiteSpace: 'nowrap'}}>
        <div style={{fontSize: 150, fontWeight: 700, lineHeight: 1, letterSpacing: '-0.035em'}}>
          <Reveal text="Baixe" at={at('baixe') - 4} dur={18} tilt={4} out={OUT} outDur={10} />
          <Reveal text=" o" at={at('o_3') - 3} dur={16} tilt={4} out={OUT + 1} outDur={10} />
        </div>
        <div style={{position: 'relative', fontSize: APP_SIZE, fontWeight: 800, lineHeight: 1, letterSpacing: '-0.04em', color: C.cyan, marginTop: -6}}>
          <span style={{display: 'inline-block', transform: `scale(${mix(f, at('app') - 3, at('app') + 22, 1.06, 1, E.outSoft)})`, transformOrigin: '0% 80%'}}>
            <Reveal text="app" at={at('app') - 3} dur={18} stagger={1.5} tilt={5} out={OUT + 2} outDur={10} />
          </span>
          {/* ícone OFICIAL do app ao lado da palavra */}
          <div style={{
            position: 'absolute', left: appW + 34, top: 64, width: 150, height: 150, borderRadius: 36, overflow: 'hidden',
            boxShadow: '0 26px 50px rgba(28,62,82,0.28), 0 6px 14px rgba(28,62,82,0.14)',
            opacity: Math.min(1, tIcon * 2) * (1 - iconOut),
            transform: `translateY(${(1 - tIcon) * 60 - iconOut * 80}px) rotate(${(1 - tIcon) * -10}deg) scale(${lerp(tIcon, 0.8, 1)})`,
          }}>
            <Img src={staticFile(BRAND.appIcon)} style={{display: 'block', width: '100%', height: '100%'}} />
          </div>
        </div>
        <div style={{fontFamily: FONT.text, fontSize: 56, fontWeight: 500, color: 'rgba(43,52,61,0.82)', letterSpacing: '-0.01em', marginTop: 34}}>
          <Reveal text="e comece a " at={at('e_2') + 1} dur={16} out={OUT + 3} outDur={10} />
          <Reveal text="explorar." at={at('explorar') - 3} dur={16} out={OUT + 4} outDur={10} style={{color: C.petrol, fontWeight: 700}} />
        </div>
      </div>

      {/* rota + pin */}
      <svg width={W} height={1920} style={{position: 'absolute', inset: 0, opacity: 1 - routeOut}}>
        <path d="M 80 1268 C 260 1330, 420 1200, 600 1250 S 860 1320, 930 1214" fill="none" stroke={C.cyan} strokeWidth={5}
          strokeLinecap="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - tRoute} />
      </svg>
      <div style={{position: 'absolute', left: 930 - 22, top: 1214 - 58, opacity: Math.min(1, tPin * 3) * (1 - routeOut), transform: `translateY(${(1 - tPin) * -40}px)`}}>
        <Pin size={44} color={C.petrol} />
      </div>
    </AbsoluteFill>
  );
};
