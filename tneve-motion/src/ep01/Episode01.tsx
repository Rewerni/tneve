import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {Headline, KWord} from '../campaign/Kinetic';
import {EASE, keyed, pr, sp, SPRING, wobble} from '../campaign/motion';
import {TONE} from '../campaign/palette';
import {SafeOverlay} from '../campaign/SafeOverlay';
import {Signature, signatureLogoAt} from '../campaign/Signature';
import {Topo} from '../campaign/Topo';
import {FontGate} from '../components/FontGate';
import {Grain, Paper} from '../components/Paper';
import {BRAND} from '../data/media';
import {C, FONT, MARGIN_X} from '../theme/tokens';
import {CAMERA, HEADLINES, PHONE_TILT, T, TOPO, U} from './data';
import {CARD, EventCard} from './EventCard';
import {BEZEL, CARD_SLOT, PhoneShell, SCREEN} from './PhoneShell';

const p = (v: number) => v * U;

const cardShadow = (L: number) =>
  `0 ${p(1 + 16 * L)}px ${p(4 + 40 * L)}px rgba(18,38,52,${0.06 + 0.16 * L}), 0 ${p(0.5 + 3 * L)}px ${p(2 + 8 * L)}px rgba(18,38,52,${0.05 + 0.06 * L})`;

/** Mundo 3D/2,5D: celular + card, vistos pela câmera virtual. */
const World: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const sec = frame / fps;
  if (sec > T.tiltUp[1] + 0.05) return null;

  const cam = keyed(sec, CAMERA);
  const live = sec > T.lift && sec < T.dock[0] ? 1 : 0.35; // respiração de câmera (operador)
  const sx = cam.sx + wobble(sec, 1, 4 * live, 0.6);
  const sy = cam.sy + wobble(sec, 3, 5 * live, 0.5);
  const s = cam.pp / U;
  const tx = sx - cam.ax * cam.pp;
  const ty = sy - cam.ay * cam.pp;

  const tilt = keyed(sec, PHONE_TILT);
  const lifted = sec >= T.lift;
  const dock = pr(frame, fps, T.dock[0], T.dock[1], EASE.inOut);
  const rec = pr(frame, fps, T.lift, T.lift + 0.65, EASE.out) * (1 - dock); // celular recua para o fundo
  const L = (lifted ? sp(frame, fps, T.lift, SPRING.soft) : 0) * (1 - dock); // card emerge

  const phoneW = p(SCREEN.w + BEZEL * 2);
  const phoneH = p(SCREEN.h + BEZEL * 2);
  const phoneL = -p(CARD_SLOT.x + BEZEL);
  const phoneT = -p(CARD_SLOT.y + BEZEL);
  const tiltAmt = Math.min(1, (Math.abs(tilt.rx) + Math.abs(tilt.ry)) / 30);

  return (
    <div style={{position: 'absolute', left: 0, top: 0, transformOrigin: '0 0',
      transform: `translate(540px,960px) rotate(${cam.r}deg) translate(-540px,-960px) translate(${tx}px,${ty}px) scale(${s})`}}>
      {rec < 0.995 ? (
        <>
          {/* sombra de contato */}
          <div style={{position: 'absolute', left: phoneL + phoneW * 0.08, top: phoneT + phoneH - p(18), width: phoneW * 0.84, height: p(70), borderRadius: '50%',
            background: 'radial-gradient(closest-side, rgba(28,62,82,0.5), rgba(28,62,82,0))', filter: `blur(${p(6)}px)`,
            opacity: (0.35 + 0.25 * tiltAmt) * (1 - rec), transform: `translateX(${tilt.ry * p(1.5)}px)`}} />
          <div style={{position: 'absolute', left: phoneL, top: phoneT, width: phoneW, height: phoneH, perspective: p(1700),
            transformOrigin: '50% 50%', opacity: 1 - rec,
            transform: rec > 0 ? `translateY(${p(40) * rec}px) scale(${1 - 0.08 * rec})` : undefined,
            filter: rec > 0.01 ? `blur(${10 * rec}px)` : undefined}}>
            <div style={{position: 'absolute', inset: 0, transformStyle: 'preserve-3d',
              transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg) rotateZ(${tilt.rz}deg)`}}>
              <PhoneShell glare={0.35 + 0.65 * tiltAmt} card={lifted ? null : (
                <div style={{position: 'absolute', inset: 0, borderRadius: p(CARD.r), boxShadow: cardShadow(0)}}><EventCard /></div>
              )} />
            </div>
          </div>
        </>
      ) : null}
      {lifted ? (
        <div style={{position: 'absolute', left: 0, top: 0, width: p(CARD.w), height: p(CARD.h), borderRadius: p(CARD.r),
          transform: `translateY(${-p(14) * L}px)`, boxShadow: cardShadow(L)}}>
          <EventCard />
        </div>
      ) : null}
    </div>
  );
};

/** Gancho: "Seu próximo rolê começa aqui." — sai com a câmera descendo até o produto. */
const Hook: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const sec = frame / fps;
  if (sec > T.tiltDown[1] + 0.05) return null;
  const tiltP = pr(frame, fps, T.tiltDown[0], T.tiltDown[1], EASE.inOut);
  const breathe = 1 + 0.018 * pr(frame, fps, 0, T.tiltDown[0], EASE.linear);
  const line: React.CSSProperties = {position: 'absolute', left: MARGIN_X, fontFamily: FONT.display, fontSize: 92, fontWeight: 600, letterSpacing: '-0.03em', color: C.graphite, lineHeight: 1, whiteSpace: 'nowrap'};
  return (
    <div style={{position: 'absolute', inset: 0, transformOrigin: '35% 45%', transform: `translateY(${-1800 * tiltP}px) scale(${breathe})`}}>
      <div style={{...line, top: 650}}>
        <KWord text="Seu" at={0.08} />
        <span style={{display: 'inline-block', width: '0.26em'}} />
        <KWord text="próximo" at={0.15} />
      </div>
      <div style={{...line, top: 730, fontSize: 330, fontWeight: 800, letterSpacing: '-0.05em', color: C.cyan, left: MARGIN_X - 14}}>
        <KWord text="rolê" at={0.28} letters={[0, 0.055, 0.1, 0.135]} tilt={9} />
      </div>
      <div style={{...line, top: 1080}}>
        <KWord text="começa" at={0.62} />
        <span style={{display: 'inline-block', width: '0.26em'}} />
        <KWord text="aqui." at={0.69} style={{color: C.petrol}} />
      </div>
    </div>
  );
};

export const Episode01: React.FC<{guides: boolean}> = ({guides}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const sec = frame / fps;
  const topo = keyed(sec, TOPO);
  return (
    <FontGate>
      <AbsoluteFill>
        <Paper />
        <Topo cx={topo.cx} cy={topo.cy} scale={topo.s} opacity={topo.o} drawAt={0}
          ripples={[
            {at: 0.74},
            {at: T.change1 + 0.04, color: C.gold},
            {at: T.change2 + 0.04, color: C.cyan},
            {at: T.change3 + 0.04, color: TONE.blueText},
            {at: signatureLogoAt(T.signature) + 0.1, color: C.cyan},
          ]} />
        <World />
        <Hook />
        {HEADLINES.map((h, i) => (sec >= h.at - 0.1 && sec <= h.out + 0.4 ? (
          <Headline key={i} lines={h.lines} at={h.at} out={h.out} x={MARGIN_X} y={290} color={C.graphite} />
        ) : null))}
        <Signature at={T.signature} words={[{t: 'Descubra.'}, {t: 'Escolha.'}, {t: 'Viva.', color: TONE.cyanText}]}
          ctaPre="Baixe o" ctaAccent="app." url={BRAND.url} />
        <Grain opacity={0.045} />
        {guides ? <SafeOverlay label="EP01" /> : null}
      </AbsoluteFill>
    </FontGate>
  );
};

