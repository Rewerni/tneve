import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {Pin} from '../components/Pin';
import {Plate} from '../components/Plate';
import {Reveal} from '../components/Reveal';
import {useSettings} from '../components/Settings';
import {at} from '../data/cues';
import {Box, drift, E, lerp, lerpBox, mix, p} from '../lib/anim';
import {C, FONT, H, MARGIN_X, W} from '../theme/tokens';

// Centro "você" — origem dos anéis de proximidade e da íris que abre C03.
export const YOU = {x: 540, y: 1062};

const FULL: Box = {x: 0, y: 0, w: W, h: H, r: 0, rot: 0};
const CARD_A: Box = {x: 86, y: 300, w: 430, h: 560, r: 40, rot: -4};
const CARD_B: Box = {x: 612, y: 520, w: 370, h: 470, r: 36, rot: 4.5};
const CARD_C: Box = {x: 604, y: 1262, w: 380, h: 460, r: 36, rot: -3};
const CARD_D: Box = {x: 112, y: 1330, w: 300, h: 360, r: 30, rot: 3.5};

// Rotas sinuosas (linguagem "Sinuous Geometry / Cartographic Wayfinding")
const ROUTES = [
  {d: 'M -40 1180 C 180 1120, 260 960, 420 1010 S 640 1130, 760 1080 S 1000 900, 1140 960', w: 4, c: C.petrol, o: 0.22, dash: false, a: 0},
  {d: 'M 120 1980 C 160 1700, 380 1600, 420 1420 S 380 1150, 540 1062', w: 4, c: C.cyan, o: 0.55, dash: false, a: 6},
  {d: 'M 1120 1500 C 900 1480, 880 1300, 720 1220 S 560 1120, 540 1062', w: 3, c: C.lightBlue, o: 0.7, dash: true, a: 10},
  {d: 'M -60 760 C 120 820, 200 980, 330 1000', w: 3, c: C.lightBlue, o: 0.55, dash: true, a: 14},
];

const PINS = [
  {x: 214, y: 1040, c: C.petrol, t: 'acontecendo', d: 0},
  {x: 900, y: 1130, c: C.cyan, t: 'acontecendo', d: 4},
  {x: 480, y: 1560, c: C.gold, t: 'acontecendo', d: 8},
  {x: 940, y: 400, c: C.rose, t: 'acontecendo', d: 11},
] as const;

export const S01S02Opening: React.FC = () => {
  const f = useCurrentFrame();
  const {hookCaption} = useSettings();
  if (f > at('tneve_1') + 26) return null;

  // ---- C01 → C02: a imagem do gancho vira um card entre muitos ----
  const tA = p(f, 56, 84, E.inOut);
  const cam = p(f, 56, at('no'), E.inOutSoft); // deriva lenta da câmera durante C02
  const dive = p(f, at('no') + 2, at('no') + 26, E.in); // mergulho para dentro do "você"

  const groupScale = lerp(cam, 1, 1.045) * lerp(dive, 1, 2.1);
  const groupY = lerp(cam, 0, -26);
  const groupOpacity = 1 - p(f, at('no') + 10, at('no') + 24, E.linear);

  const boxA = lerpBox(tA, FULL, CARD_A);
  const tB = p(f, 70, 98, E.out);
  const tC = p(f, 80, 108, E.out);
  const boxB = lerpBox(tB, {...CARD_B, x: CARD_B.x + 520, y: CARD_B.y + 160, rot: 12}, CARD_B);
  const boxC = lerpBox(tC, {...CARD_C, x: CARD_C.x + 120, y: CARD_C.y + 900, rot: -10}, CARD_C);
  const tD = p(f, 92, 120, E.out);
  const boxD = lerpBox(tD, {...CARD_D, x: CARD_D.x - 420, y: CARD_D.y + 300, rot: -8}, CARD_D);

  // parallax por camada (cards = mais perto da câmera)
  const par = (k: number, s: number): React.CSSProperties => ({
    transform: `translate(${drift(f, s, 6 * k, 0.9)}px, ${drift(f, s + 9, 8 * k, 0.8) - cam * 40 * k}px)`,
  });

  // ---- gancho: respiração de câmera na footage + legenda discreta ----
  const hookZoom = lerp(p(f, 0, 70, E.outSoft), 1.12, 1.03);
  const letterbox = (1 - p(f, 0, 14, E.out)) * 220;
  const capOut = 50;

  // ---- "perto de você": ponto + anéis ----
  const dotIn = p(f, at('perto') - 8, at('perto') + 6, E.settle);
  const label = at('perto') - 2;

  return (
    <AbsoluteFill>
      <AbsoluteFill style={{transform: `translateY(${groupY}px) scale(${groupScale})`, transformOrigin: `${YOU.x}px ${YOU.y}px`, opacity: groupOpacity}}>
        {/* mapa */}
        <svg width={W} height={H} style={{position: 'absolute', inset: 0, opacity: p(f, 60, 80, E.linear)}}>
          {[160, 300, 460].map((r, i) => (
            <circle key={r} cx={YOU.x} cy={YOU.y} r={r} fill="none" stroke={C.lightBlue} strokeOpacity={0.22 - i * 0.05} strokeWidth={2}
              strokeDasharray="2 12" style={{transform: `rotate(${f * (0.15 + i * 0.05)}deg)`, transformOrigin: `${YOU.x}px ${YOU.y}px`}} />
          ))}
          {ROUTES.map((r, i) => {
            const t = p(f, 66 + r.a, 66 + r.a + 46, E.inOutSoft);
            return (
              <path key={i} d={r.d} fill="none" stroke={r.c} strokeOpacity={r.o} strokeWidth={r.w} strokeLinecap="round"
                pathLength={1} strokeDasharray={r.dash ? undefined : '1 1'} strokeDashoffset={r.dash ? undefined : 1 - t}
                style={r.dash ? {strokeDasharray: '0.012 0.012', clipPath: `inset(0 ${(1 - t) * 100}% 0 0)`} : undefined} />
            );
          })}
        </svg>
        {/* pins caem nos trajetos em "acontecendo" */}
        {PINS.map((pin, i) => {
          const a = at('acontecendo') - 4 + pin.d;
          const t = p(f, a, a + 14, E.settle);
          const sh = p(f, a, a + 14, E.out);
          return (
            <div key={i} style={{position: 'absolute', left: pin.x - 22, top: pin.y - 58, opacity: Math.min(1, t * 3), ...par(0.6, i + 20)}}>
              <div style={{position: 'absolute', left: 6, top: 52, width: 32, height: 10, borderRadius: '50%', background: 'rgba(28,62,82,0.22)', transform: `scale(${sh})`, filter: 'blur(3px)'}} />
              <div style={{transform: `translateY(${(1 - t) * -46}px)`}}>
                <Pin size={44} color={pin.c} />
              </div>
            </div>
          );
        })}

        <div style={{position: 'absolute', inset: 0, ...par(1.0, 3)}}>
          <Plate slot="c02a" box={boxB} startAt={70} shadow={tB} zoom={1.04} />
        </div>
        <div style={{position: 'absolute', inset: 0, ...par(1.25, 5)}}>
          <Plate slot="c02b" box={boxC} startAt={80} shadow={tC} zoom={1.04} />
        </div>
        <div style={{position: 'absolute', inset: 0, ...par(0.7, 11)}}>
          <Plate slot="c02c" box={boxD} startAt={92} shadow={tD * 0.8} zoom={1.04} />
        </div>

        {/* "você": ponto + anéis de proximidade */}
        <div style={{position: 'absolute', left: YOU.x, top: YOU.y}}>
          {[0, 7, 14].map((d, i) => {
            const a = at('perto') + d;
            const t = p(f, a, a + 34, E.outSoft);
            return (
              <div key={i} style={{
                position: 'absolute', left: -200, top: -200, width: 400, height: 400, borderRadius: '50%',
                border: `3px solid ${C.cyan}`, transform: `scale(${Math.max(t, 0.06)})`, opacity: f < a ? 0 : (1 - t) * 0.8 * Math.min(1, t * 10),
              }} />
            );
          })}
          <div style={{
            position: 'absolute', left: -21, top: -21, width: 42, height: 42, borderRadius: 21, background: C.petrol,
            border: `7px solid ${C.white}`, boxShadow: `0 10px 26px rgba(28,62,82,0.35), 0 0 0 ${10 + 6 * Math.sin(f * 0.25)}px rgba(78,178,201,0.18)`,
            transform: `scale(${dotIn})`,
          }} />
        </div>
        <div style={{position: 'absolute', left: 0, width: W, top: YOU.y + 52, textAlign: 'center', fontFamily: FONT.display, fontWeight: 600, fontSize: 66, color: C.petrol, letterSpacing: '-0.01em'}}>
          <Reveal text="perto de você" at={label} dur={18} out={at('no') - 4} outDur={10} />
        </div>
      </AbsoluteFill>

      {/* placa do gancho (fica acima de tudo até virar card) */}
      <AbsoluteFill style={{transform: `translateY(${groupY}px) scale(${groupScale})`, transformOrigin: `${YOU.x}px ${YOU.y}px`, opacity: groupOpacity}}>
        <div style={{position: 'absolute', inset: 0, ...(tA > 0 ? par(0.8 * tA, 7) : {})}}>
          <Plate slot="c01" box={boxA} startAt={0} zoom={hookZoom} shadow={tA} />
        </div>
      </AbsoluteFill>

      {/* abertura cinematográfica (letterbox abrindo) */}
      {letterbox > 0.5 ? (
        <>
          <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: letterbox, background: C.ink}} />
          <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: letterbox, background: C.ink}} />
        </>
      ) : null}

      {/* legenda discreta do gancho — opcional, não compete com a imagem */}
      {hookCaption && f < capOut + 30 ? (
        <>
          <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: 900, opacity: 1 - tA,
            background: 'linear-gradient(180deg, rgba(14,26,36,0), rgba(14,26,36,0.5))'}} />
          <div style={{position: 'absolute', left: MARGIN_X, top: 1262, fontFamily: FONT.text, color: C.white, opacity: 1 - p(f, 54, 64, E.linear)}}>
            <div style={{fontSize: 44, fontWeight: 500, opacity: 0.82, letterSpacing: '-0.005em'}}>
              <Reveal text="Ainda decidindo" at={at('ainda') + 2} dur={18} out={capOut} outDur={10} />
            </div>
            <div style={{fontFamily: FONT.display, fontSize: 70, fontWeight: 600, letterSpacing: '-0.015em', marginTop: 4}}>
              <Reveal text="o que fazer " at={at('o_1') - 2} dur={18} out={capOut + 2} outDur={10} />
              <Reveal text="hoje?" at={at('hoje') - 3} dur={18} out={capOut + 4} outDur={10} style={{color: C.cream}} />
            </div>
          </div>
        </>
      ) : null}
    </AbsoluteFill>
  );
};
