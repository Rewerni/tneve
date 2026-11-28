import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {Icon} from '../campaign/Icons';
import {Headline, KWord} from '../campaign/Kinetic';
import {EASE, Key, keyed, lerp, mixHex, pr, sp, SPRING, textWidth} from '../campaign/motion';
import {TONE} from '../campaign/palette';
import {SafeOverlay} from '../campaign/SafeOverlay';
import {ICON, ICON_TOP, Signature, signatureLogoAt} from '../campaign/Signature';
import {Topo} from '../campaign/Topo';
import {FontGate} from '../components/FontGate';
import {Grain, Paper} from '../components/Paper';
import {BRAND} from '../data/media';
import {ParticipationButton} from '../ep01/ParticipationButton';
import {C, FONT, MARGIN_X, W} from '../theme/tokens';
import {Cam, EVENT2, PEOPLE} from './data';
import {Box, CHIP, ChipBody, Portrait} from './Episode02';
import {
  BEZEL, DateFields, FINAL_PAN, HeaderBar, HomeBelow, MAP_AREA, MapCanvas, MapChrome, MapPin, NameField, p, Phone2, PUBLIC_PINS, SCREEN,
  SelectionCard, Snow, VIEW, VisCard,
} from './ui';

// ============================================================================
// EP02 · v2 — Floating UI. O celular só contextualiza o mapa no início; depois os
// componentes do app viram a composição sobre o branco. Uma ideia por momento.
// ============================================================================
export const DURATION_V2 = 24.65;

export const T2 = {
  hookLine: 0.08, hookGalera: 0.3, hookAvatars: [0.55, 0.62, 0.7] as const, hookOut: 1.75, chip: 1.8,
  phoneIn: [1.7, 2.5] as const, s2: 2.15, pins: 2.45, fabFocus: 2.85, fabPress: 3.15, select: 3.25, pinDrop: 3.38, mapPan: [3.6, 4.1] as const,
  confirmFocus: 4.2, confirmPress: 4.5, detach: 4.6, s2Out: 4.55,
  s3: 5.05, typeStart: 5.45, reorg: [6.85, 7.35] as const, fieldsOut: [7.95, 8.35] as const, s3Out: 7.95,
  s4: 8.2, visIn: 8.25, privPress: 9.15, pubOut: [9.7, 10.1] as const, privUp: [9.75, 10.25] as const, createIn: 9.95, createPress: 10.55,
  createMorph: [10.7, 11.25] as const, s4Out: 10.6,
  s5: 10.95, invitePress: 11.85, inviteMorph: [11.92, 12.25] as const, s5Out: 12.75,
  detach2: 12.8, labels: 13.15, line: [13.25, 13.75] as const, antic: [13.75, 13.95] as const, approach: [13.95, 14.45] as const,
  contact: 14.45, bubble: [14.45, 15.05] as const, otavioOut: [14.55, 14.95] as const, marinaChip: [14.6, 15.2] as const,
  s7: 15.05, notif: 14.88, verFocus: 16.2, verPress: 16.55, notifOut: [16.65, 17.0] as const, s7Out: 16.75,
  mapIn: [16.7, 17.35] as const, s8: 16.95, pubPins: 17.25, goldDrop: 17.55, goldTouch: 17.85, s8Out: 18.85, mapOut: [18.85, 19.3] as const,
  s9: 19.15, marinaBig: 18.95, eventChip: 19.35, stateGo: 20.35, s9Out: 21.35, respOut: [21.4, 21.75] as const,
  signature: 21.65,
};
const T = T2;

// ---------------------------------------------------------------------------
type F = {frame: number; fps: number; sec: number};
const useF = (): F => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  return {frame, fps, sec: frame / fps};
};
const press = ({frame, fps, sec}: F, at: number, depth = 0.06) =>
  sec < at ? 1 - depth * pr(frame, fps, at - 0.12, at, EASE.out) : 1 - depth * (1 - sp(frame, fps, at, SPRING.settle));
const pulse = (f: F, at: number, len = 0.5) => pr(f.frame, f.fps, at, at + 0.08, EASE.out) * (1 - pr(f.frame, f.fps, at + 0.08, at + len, EASE.out));
type R = {x: number; y: number; w: number; h: number; r: number};
const mixR = (t: number, a: R, b: R): R => ({x: lerp(t, a.x, b.x), y: lerp(t, a.y, b.y), w: lerp(t, a.w, b.w), h: lerp(t, a.h, b.h), r: lerp(t, a.r, b.r)});

/** Superfície flutuante em 3D: perspectiva própria e sombra que responde à inclinação/altura. */
const Panel: React.FC<{
  r: R; rx?: number; ry?: number; rz?: number; s?: number; z?: number; bg?: string; opacity?: number; overflow?: boolean; blur?: number; children?: React.ReactNode;
}> = ({r, rx = 0, ry = 0, rz = 0, s = 1, z = 0.5, bg = '#FFFFFF', opacity = 1, overflow = false, blur = 0, children}) => (
  <div style={{position: 'absolute', left: r.x - r.w / 2, top: r.y - r.h / 2, width: r.w, height: r.h, borderRadius: r.r, background: bg, opacity,
    overflow: overflow ? 'hidden' : undefined, filter: blur ? `blur(${blur}px)` : undefined,
    transform: `perspective(2400px) rotateX(${rx}deg) rotateY(${ry}deg) rotateZ(${rz}deg) scale(${s})`,
    boxShadow: `${-ry * 1.4}px ${22 + 34 * z + rx * 0.8}px ${56 + 50 * z}px rgba(18,38,52,${0.09 + 0.13 * z}), 0 ${3 + 3 * z}px ${10 + 6 * z}px rgba(18,38,52,0.06)`}}>
    {children}
  </div>
);

/** Conteúdo em unidades do app (pt×U), encaixado no painel por escala. */
const Fit: React.FC<{x: number; y: number; w: number; h: number; k: number; children: React.ReactNode; style?: React.CSSProperties}> = ({x, y, w, h, k, children, style}) => (
  <div style={{position: 'absolute', left: x, top: y, width: w, height: h, transform: `scale(${k})`, transformOrigin: '0 0', ...style}}>{children}</div>
);

// ---------------------------------------------------------------------------
// fundo vivo: curvas de nível + padrões orgânicos que reagem às ações
// ---------------------------------------------------------------------------
const TOPO_KEYS: Key<{cx: number; cy: number; s: number; o: number}>[] = [
  {t: 0, v: {cx: 420, cy: 900, s: 1, o: 0.9}}, {t: 1.7, v: {cx: 420, cy: 900, s: 1, o: 0.9}},
  {t: 2.6, v: {cx: 540, cy: 760, s: 1.1, o: 0.45}}, {t: 4.6, v: {cx: 540, cy: 760, s: 1.1, o: 0.45}},
  {t: 5.3, v: {cx: 540, cy: 980, s: 1, o: 0.8}}, {t: 12.8, v: {cx: 540, cy: 1000, s: 1, o: 0.8}},
  {t: 13.4, v: {cx: 540, cy: 960, s: 0.95, o: 0.95}}, {t: 15.2, v: {cx: 540, cy: 1040, s: 1.05, o: 0.75}},
  {t: 17.3, v: {cx: 540, cy: 1110, s: 1.1, o: 0.8}}, {t: 19.3, v: {cx: 540, cy: 1000, s: 1, o: 0.85}},
  {t: 21.7, v: {cx: 540, cy: 690, s: 1, o: 0.8}},
];
const RIPPLES = [
  {at: 0.62}, {at: T.pinDrop + 0.25, color: C.gold}, {at: T.confirmPress + 0.05}, {at: 6.62, color: C.cyan}, {at: T.privPress + 0.06, color: C.gold},
  {at: T.createPress + 0.12, color: C.cyan}, {at: T.invitePress + 0.06, color: C.cyan}, {at: T.contact, color: C.rose}, {at: T.contact + 0.18, color: C.cyan},
  {at: T.goldTouch, color: C.gold}, {at: T.goldTouch + 0.3, color: C.gold}, {at: T.stateGo + 0.06, color: C.cyan}, {at: signatureLogoAt(T.signature, 0.85) + 0.1, color: C.cyan},
];

const PatternLayer: React.FC = () => {
  const f = useF();
  const {frame, fps, sec} = f;
  const pinkReveal = pr(frame, fps, 0.0, 1.2, EASE.out) * (1 - pr(frame, fps, T.otavioOut[0], T.otavioOut[1], EASE.out)) + pr(frame, fps, T.signature + 0.6, T.signature + 1.6, EASE.out);
  const cyanReveal = pr(frame, fps, T.detach2 + 0.2, T.detach2 + 1.2, EASE.out);
  const react = (ats: number[]) => ats.reduce((m, a) => Math.max(m, pulse(f, a, 0.9)), 0);
  const pk = react([T.pinDrop + 0.2, T.privPress, T.createPress, T.invitePress]);
  const ck = react([T.contact, T.goldTouch, T.stateGo]);
  const keys: Key<{px: number; py: number; cx: number; cy: number}>[] = [
    {t: 0, v: {px: 870, py: 1380, cx: 230, cy: 470}}, {t: 12.8, v: {px: 900, py: 1420, cx: 160, cy: 520}},
    {t: 13.6, v: {px: 300, py: 760, cx: 780, cy: 1150}}, {t: 15.2, v: {px: 200, py: 700, cx: 200, cy: 1360}},
    {t: 21.6, v: {px: 200, py: 700, cx: 220, cy: 1380}}, {t: 22.6, v: {px: 230, py: 1450, cx: 860, cy: 480}},
  ];
  const v = keyed(sec, keys);
  const layer = (src: string, x: number, y: number, size: number, reveal: number, o: number, rot: number, k: number) => (reveal > 0.002 ? (
    <Img src={staticFile(src)} style={{position: 'absolute', left: x - size / 2, top: y - size / 2, width: size, height: size, opacity: o,
      transform: `rotate(${rot}deg) scale(${1 + 0.05 * k})`,
      WebkitMaskImage: `radial-gradient(circle at 50% 50%, #000 ${reveal * 62}%, transparent ${reveal * 62 + 12}%)`,
      maskImage: `radial-gradient(circle at 50% 50%, #000 ${reveal * 62}%, transparent ${reveal * 62 + 12}%)`}} />
  ) : null);
  return (
    <>
      {layer('ep02/pattern-pink.png', v.px, v.py, 1000, Math.min(1, pinkReveal), 0.2 + 0.08 * pk, sec * 2, pk)}
      {layer('ep02/pattern-cyan.png', v.cx, v.cy, 1000, Math.min(1, cyanReveal + pr(frame, fps, 0, 1.2, EASE.out) * (1 - pr(frame, fps, 1.75, 2.3, EASE.out))),
        0.18 + 0.08 * ck, -sec * 2, ck)}
    </>
  );
};

// ---------------------------------------------------------------------------
// 01 · gancho
// ---------------------------------------------------------------------------
const HOOK = {otavio: {x: 190, y: 700}, marina: {x: 340, y: 700}, plus: {x: 490, y: 700}, size: 200};
const chipAvatar = {x: CHIP.x + 10 + CHIP.av / 2, y: CHIP.y + CHIP.h / 2, size: CHIP.av};

const Hook: React.FC = () => {
  const f = useF();
  const {frame, fps, sec} = f;
  if (sec > T.hookOut + 0.4) return null;
  const size = Math.min(230, Math.floor((880 / textWidth('galera?', '800 100px Poppins', -4)) * 100));
  const out = pr(frame, fps, T.hookOut, T.hookOut + 0.22, EASE.out);
  const mIn = sp(frame, fps, T.hookAvatars[1], SPRING.settle);
  const plusIn = sp(frame, fps, T.hookAvatars[2], SPRING.settle);
  return (
    <>
      <div style={{position: 'absolute', left: HOOK.plus.x - HOOK.size / 2, top: HOOK.plus.y - HOOK.size / 2 + (1 - plusIn) * 40, width: HOOK.size, height: HOOK.size, borderRadius: '50%',
        border: `4px dashed ${C.cyan}`, boxSizing: 'border-box', background: 'rgba(255,255,255,0.7)', display: 'flex', alignItems: 'center', justifyContent: 'center',
        opacity: Math.min(1, plusIn * 2) * (1 - out), transform: `scale(${lerp(plusIn, 0.82, 1) * (1 - 0.1 * out)}) rotate(${sec * 20}deg)`}}>
        <div style={{transform: `rotate(${-sec * 20}deg)`}}><Icon name="plus" size={70} color={C.cyan} stroke={2.4} /></div>
      </div>
      {sec >= T.hookAvatars[1] ? (
        <Portrait src={PEOPLE.marina.photo} ring={7} opacity={Math.min(1, mIn * 2) * (1 - out)}
          b={{x: HOOK.marina.x, y: HOOK.marina.y + (1 - mIn) * 40, size: HOOK.size * lerp(mIn, 0.82, 1) * (1 - 0.1 * out), r: 50, rot: 0}} />
      ) : null}
      <div style={{position: 'absolute', left: MARGIN_X, top: 870, fontFamily: FONT.display, fontWeight: 600, fontSize: 80, letterSpacing: '-0.03em', color: C.graphite, lineHeight: 1, whiteSpace: 'nowrap'}}>
        {['Que', 'tal', 'reunir', 'sua'].map((w, i) => (
          <React.Fragment key={w}>
            <KWord text={w} at={T.hookLine + i * 0.06 * (1 - 0.1 * i)} out={T.hookOut} />
            {i < 3 ? <span style={{display: 'inline-block', width: '0.26em'}} /> : null}
          </React.Fragment>
        ))}
      </div>
      <div style={{position: 'absolute', left: MARGIN_X - 10, top: 958, fontFamily: FONT.display, fontWeight: 800, fontSize: size, letterSpacing: '-0.04em', color: C.petrol, lineHeight: 1, whiteSpace: 'nowrap'}}>
        <KWord text="galera?" at={T.hookGalera} letters={[0, 0.05, 0.09, 0.12, 0.145, 0.165, 0.18]} tilt={8} out={T.hookOut} />
      </div>
    </>
  );
};

// ---------------------------------------------------------------------------
// 02 · mapa no celular (contexto) → os componentes se desprendem
// ---------------------------------------------------------------------------
const C2_ENTER: Cam = {pp: 1.7, ax: 195, ay: 470, sx: 540, sy: 2450, r: 0};
const C2_A: Cam = {pp: 1.7, ax: 195, ay: 470, sx: 540, sy: 1150, r: 0};
const C2_SEL: Cam = {pp: 1.9, ax: 195, ay: 560, sx: 540, sy: 1130, r: 0};
const C2_OUT: Cam = {pp: 1.75, ax: 195, ay: 560, sx: 540, sy: 2750, r: 0};
const CAM2: Key<Cam>[] = [
  {t: 0, v: C2_ENTER}, {t: T.phoneIn[0], v: C2_ENTER}, {t: T.phoneIn[1], v: C2_A, ease: EASE.drawer}, {t: T.select, v: C2_A},
  {t: 3.85, v: C2_SEL}, {t: T.detach, v: C2_SEL}, {t: 5.1, v: C2_OUT},
];
const camPoint = (c: Cam, x: number, y: number) => ({x: c.sx + (x - c.ax) * c.pp, y: c.sy + (y - c.ay) * c.pp});
/** viewport do mapa (pt) de um ponto do "mundo" do mapa */
const mapPt = (wx: number, wy: number, pan: {x: number; y: number}) => ({x: wx - VIEW.x + pan.x, y: wy - VIEW.y + pan.y + MAP_AREA.y});
const EVENT_PT = {x: 195, y: 352};

const PhoneMap: React.FC = () => {
  const f = useF();
  const {frame, fps, sec} = f;
  if (sec < T.phoneIn[0] || sec > 5.3) return null;
  const c = keyed(sec, CAM2);
  const s = c.pp / 3;
  const enter = pr(frame, fps, T.phoneIn[0], T.phoneIn[1] + 0.4, EASE.out);
  const out = pr(frame, fps, T.detach, 5.2, EASE.inOut);
  const sel = pr(frame, fps, T.select, T.select + 0.42, EASE.drawer);
  const pan = pr(frame, fps, T.mapPan[0], T.mapPan[1], EASE.inOut);
  const pv = {x: FINAL_PAN.x * pan, y: FINAL_PAN.y * pan};
  const drop = sp(frame, fps, T.pinDrop, SPRING.settle);
  const fabGlow = pr(frame, fps, T.fabFocus, T.fabFocus + 0.2, EASE.out) * (1 - pr(frame, fps, T.select, T.select + 0.3, EASE.out));
  const fabScale = (1 + 0.14 * pr(frame, fps, T.fabFocus, T.fabFocus + 0.2, EASE.out) * (1 - pr(frame, fps, T.fabPress - 0.1, T.fabPress, EASE.out))) * press(f, T.fabPress, 0.1);
  const confirmGlow = pr(frame, fps, T.confirmFocus, T.confirmFocus + 0.2, EASE.out);
  return (
    <div style={{position: 'absolute', left: 0, top: 0, transformOrigin: '0 0', transform: `translate(${c.sx - c.ax * c.pp}px,${c.sy - c.ay * c.pp}px) scale(${s})`}}>
      <div style={{position: 'absolute', left: -p(BEZEL), top: -p(BEZEL), width: p(SCREEN.w + BEZEL * 2), height: p(SCREEN.h + BEZEL * 2), perspective: p(1700),
        opacity: 1 - pr(frame, fps, T.detach + 0.12, 5.05, EASE.out)}}>
        <div style={{position: 'absolute', inset: 0, transformStyle: 'preserve-3d', transform: `rotateX(${lerp(enter, 14, 0) + 16 * out}deg) rotateY(${lerp(enter, -10, 0)}deg) rotateZ(${lerp(enter, 3, 0)}deg)`}}>
          <Phone2>
            <div style={{position: 'absolute', inset: 0, background: '#F6F8FA'}} />
            <MapCanvas pan={pv} pinsOpacity={0} />
            {PUBLIC_PINS.map(([wx, wy], i) => {
              const d = sp(frame, fps, T.pins + i * 0.07 * (1 - 0.1 * i), SPRING.settle);
              const q = mapPt(wx, wy, pv);
              return (
                <div key={i} style={{position: 'absolute', left: p(q.x - 12), top: p(q.y - 31), transform: `translateY(${-p(30) * (1 - d)}px)`, opacity: Math.min(1, d * 2) * (1 - sel)}}>
                  <MapPin color={C.petrol} w={p(24)} />
                </div>
              );
            })}
            <MapChrome fabScale={fabScale} fabGlow={fabGlow} />
            {sec >= T.pinDrop ? (
              <>
                <div style={{position: 'absolute', left: p(EVENT_PT.x - 11), top: p(EVENT_PT.y - 3), width: p(22), height: p(7), borderRadius: '50%', background: 'rgba(40,50,60,0.35)',
                  transform: `scale(${lerp(drop, 0.4, 1)})`, opacity: Math.min(1, drop * 2) * (1 - pr(frame, fps, T.detach, T.detach + 0.1, EASE.linear))}} />
                <div style={{position: 'absolute', left: p(EVENT_PT.x - 14), top: p(EVENT_PT.y - 36), transform: `translateY(${-p(70) * (1 - drop)}px)`,
                  opacity: Math.min(1, drop * 3) * (1 - pr(frame, fps, T.detach, T.detach + 0.1, EASE.linear))}}>
                  <MapPin color={C.gold} w={p(28)} />
                </div>
              </>
            ) : null}
            <HeaderBar />
            <HomeBelow y={600 + 280 * sel} />
            <div style={{opacity: sec >= T.detach ? 0 : 1}}>
              <SelectionCard y={lerp(sel, 860, 612)} confirmScale={press(f, T.confirmPress, 0.07)} confirmGlow={confirmGlow} />
            </div>
          </Phone2>
        </div>
      </div>
    </div>
  );
};

/** O ponto escolhido se desprende do mapa como um "selo de lugar" (o mapa continua vivo dentro dele). */
const PlaceBadge: React.FC = () => {
  const f = useF();
  const {frame, fps, sec} = f;
  if (sec < T.detach || sec > T.fieldsOut[1] + 0.05) return null;
  const c = keyed(T.detach, CAM2);
  const start = camPoint(c, EVENT_PT.x, EVENT_PT.y);
  const t = sp(frame, fps, T.detach, SPRING.soft);
  const out = pr(frame, fps, T.fieldsOut[0], T.fieldsOut[1], EASE.inOut);
  const d = lerp(t, 300, 172) * (1 - 0.3 * out);
  const k = lerp(t, 1.9, 1.15) / 3;
  const cx = lerp(t, start.x, 872);
  const cy = lerp(t, start.y - 40, 690);
  const drift = Math.sin(sec * 1.3) * 6;
  return (
    <div style={{position: 'absolute', left: cx - d / 2, top: cy - d / 2, width: d, height: d, borderRadius: '50%', overflow: 'hidden', opacity: 1 - out,
      boxShadow: `0 0 0 7px #FFFFFF, 0 24px 50px rgba(18,38,52,0.2)`, transform: `rotate(${lerp(t, 0, -6)}deg)`}}>
      <div style={{position: 'absolute', left: d / 2 - p(EVENT_PT.x) * k + drift, top: d / 2 - p(EVENT_PT.y) * k, width: p(SCREEN.w), height: p(SCREEN.h), transform: `scale(${k})`, transformOrigin: '0 0'}}>
        <MapCanvas pan={FINAL_PAN} pinsOpacity={0} />
      </div>
      <div style={{position: 'absolute', left: d / 2 - d * 0.11, top: d / 2 - d * 0.3}}><MapPin color={C.gold} w={d * 0.22} /></div>
    </div>
  );
};

// ---------------------------------------------------------------------------
// 03 · nome + data/hora · 04 · privacidade + criar · 05 · convidar Marina
// ---------------------------------------------------------------------------
const typedAt = (sec: number) => {
  const text = EVENT2.title;
  let t = T.typeStart;
  let n = 0;
  const jitter = [0, 0.012, -0.008, 0.016, -0.004, 0.006, -0.01, 0.009];
  for (let i = 0; i < text.length; i++) {
    t += 0.044 + jitter[i % jitter.length] + (text[i - 1] === ' ' ? 0.03 : 0);
    if (sec >= t) n = i + 1;
  }
  return {text: text.slice(0, n), lastAt: t};
};

const NAME_R: R = {x: 540, y: 980, w: 920, h: 230, r: 40};
const MARINA_R: R = {x: 540, y: 1000, w: 920, h: 240, r: 40};

const Creation: React.FC = () => {
  const f = useF();
  const {frame, fps, sec} = f;
  if (sec < T.detach || sec > T.detach2 + 0.6) return null;

  // botão "Confirmar ponto" → campo do nome (mesmo container)
  const c = keyed(T.detach, CAM2);
  const btnC = camPoint(c, 198 + 81, 700 + 20);
  const BTN: R = {x: btnC.x, y: btnC.y, w: 162 * c.pp, h: 40 * c.pp, r: 20 * c.pp};
  const m = sp(frame, fps, T.detach, SPRING.soft);
  const reorg = pr(frame, fps, T.reorg[0], T.reorg[1], EASE.inOut);
  const fOut = pr(frame, fps, T.fieldsOut[0], T.fieldsOut[1], EASE.inOut);
  let nameR = mixR(m, BTN, NAME_R);
  nameR = {...nameR, y: nameR.y - 140 * reorg - 200 * fOut};
  const typed = typedAt(sec);
  const focus = pr(frame, fps, 5.25, 5.45, EASE.out) * (1 - pr(frame, fps, T.reorg[0], T.reorg[0] + 0.2, EASE.out));
  const typing = sec >= T.typeStart && sec < typed.lastAt + 0.05;
  const caret = focus > 0.5 && (typing || Math.floor((sec - 5.25) / 0.5) % 2 === 0);
  const typeBreath = Math.min(1, Math.max(0, (sec - T.typeStart) / 1.2)) * (1 - reorg);

  // data/hora deslizam por trás do campo do nome
  const dIn = sp(frame, fps, T.reorg[0], SPRING.soft);
  const dateR: R = {x: 540, y: lerp(dIn, 840, 1090) - 200 * fOut, w: 920, h: 220, r: 40};
  const reveal: [number, number] = [pr(frame, fps, 7.2, 7.45, EASE.out), pr(frame, fps, 7.34, 7.6, EASE.out)];

  // privacidade
  const pubIn = sp(frame, fps, T.visIn, SPRING.soft);
  const privIn = sp(frame, fps, T.visIn + 0.08, SPRING.soft);
  const selP = pr(frame, fps, T.privPress + 0.05, T.privPress + 0.42, EASE.inOut);
  const shackle = pr(frame, fps, T.privPress, T.privPress + 0.14, EASE.out) * (1 - pr(frame, fps, T.privPress + 0.24, T.privPress + 0.36, EASE.out));
  const check = pr(frame, fps, T.privPress + 0.18, T.privPress + 0.6, EASE.out);
  const lift = pr(frame, fps, T.privPress, T.privPress + 0.25, EASE.out) * (1 - pr(frame, fps, T.pubOut[0], T.pubOut[1], EASE.inOut));
  const pubOut = pr(frame, fps, T.pubOut[0], T.pubOut[1], EASE.inOut);
  const privUp = pr(frame, fps, T.privUp[0], T.privUp[1], EASE.inOut);
  const privOut = pr(frame, fps, 10.6, 10.95, EASE.inOut);
  const dip = pulse(f, T.createPress, 0.35);
  const K = 0.82;

  // botão Criar evento → card da Marina
  const cIn = sp(frame, fps, T.createIn, SPRING.settle);
  const CREATE: R = {x: 540, y: lerp(cIn, 900, 1140), w: 640, h: 132, r: 66};
  const cm = sp(frame, fps, T.createMorph[0], SPRING.soft);
  const createR = mixR(cm, CREATE, MARINA_R);
  const createBg = mixHex(C.petrol, '#FFFFFF', pr(frame, fps, T.createMorph[0] + 0.02, T.createMorph[0] + 0.14, EASE.out));
  const ring = pr(frame, fps, T.createPress + 0.08, T.createPress + 0.6, EASE.out);

  // card da Marina
  const st = (k: number) => sp(frame, fps, 10.92 + k * 0.07 * (1 - 0.1 * k), SPRING.ui);
  const inv = pr(frame, fps, T.inviteMorph[0], T.inviteMorph[1], EASE.out);
  const cardPress = press(f, T.invitePress, 0.025);
  const tiltY = -4 * pulse(f, T.invitePress, 0.6);
  const cardOut = pr(frame, fps, T.detach2, T.detach2 + 0.3, EASE.out);

  return (
    <>
      {/* 03 — data/hora (atrás) */}
      {sec >= T.reorg[0] && sec < T.fieldsOut[1] ? (
        <Panel r={dateR} rx={lerp(dIn, 14, 0) - 10 * fOut} z={0.5} opacity={Math.min(1, dIn * 2) * (1 - fOut)}>
          <Fit x={30} y={30} w={p(358)} h={p(68)} k={K}><DateFields reveal={reveal} /></Fit>
        </Panel>
      ) : null}
      {/* 03 — nome do evento (nasce do botão de confirmar) */}
      {sec < T.fieldsOut[1] ? (
        <Panel r={nameR} bg={mixHex(C.petrol, '#FFFFFF', pr(frame, fps, T.detach + 0.05, T.detach + 0.4, EASE.out))} z={0.5 + 0.4 * focus}
          rx={lerp(m, 16, 0) - 10 * fOut + 2 * Math.sin(typeBreath * Math.PI)} ry={-3 * Math.sin(typeBreath * Math.PI)} s={(1 + 0.015 * typeBreath) * (1 - 0.06 * reorg)}
          opacity={1 - fOut}>
          <div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'Inter', fontWeight: 700, fontSize: 15 * c.pp,
            color: '#FFFFFF', opacity: 1 - pr(frame, fps, T.detach, T.detach + 0.12, EASE.out)}}>Confirmar ponto</div>
          <div style={{opacity: pr(frame, fps, T.detach + 0.35, T.detach + 0.6, EASE.out)}}>
            <Fit x={30} y={34} w={p(358)} h={p(66)} k={K}><NameField text={typed.text} focus={focus} caret={caret} /></Fit>
          </div>
        </Panel>
      ) : null}

      {/* 04 — Público / Privado */}
      {sec >= T.visIn && sec < 11.0 ? (
        <>
          <Panel r={{x: 540, y: 880 + (1 - pubIn) * 300 - 80 * pubOut, w: p(358) * K, h: p(70) * K, r: p(16) * K}} rx={lerp(pubIn, 20, 0) + 22 * pubOut} s={1 - 0.08 * pubOut}
            z={0.35} opacity={Math.min(1, pubIn * 2) * (1 - pubOut)} bg="transparent">
            <Fit x={0} y={0} w={p(358)} h={p(70)} k={K}><VisCard kind="publico" sel={1 - selP} /></Fit>
          </Panel>
          {sec >= T.createIn ? (
            <Panel r={CREATE} bg={C.petrol} z={0.6} s={1 - 0.1 * (1 - cIn)} opacity={Math.min(1, cIn * 3) * (sec >= T.createMorph[0] ? 0 : 1)}>
              <div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'Inter', fontWeight: 600, fontSize: 46, color: '#FFFFFF'}}>Criar evento</div>
            </Panel>
          ) : null}
          <Panel r={{x: 540, y: lerp(privUp, 1090 + (1 - privIn) * 300, 900) - 150 * privOut + 8 * dip, w: p(358) * K, h: p(70) * K, r: p(16) * K}}
            rx={lerp(privIn, 20, 0) - 5 * lift - 12 * privOut} rz={-1.2 * lift} s={press(f, T.privPress, 0.04) * (1 + 0.04 * lift)}
            z={0.4 + 0.5 * lift} opacity={Math.min(1, privIn * 2) * (1 - privOut)} bg="transparent">
            <Fit x={0} y={0} w={p(358)} h={p(70)} k={K}><VisCard kind="privado" sel={selP} shackle={shackle} checkDraw={check} /></Fit>
          </Panel>
        </>
      ) : null}

      {/* 04→05 — "Criar evento" pressionado vira o card da Marina */}
      {sec >= T.createMorph[0] - 0.02 && sec < T.detach2 + 0.4 ? (
        <>
          {ring > 0 && ring < 1 ? (
            <div style={{position: 'absolute', left: 540 - 320 * (1 + 0.25 * ring), top: 1140 - 66 * (1 + 0.6 * ring), width: 640 * (1 + 0.25 * ring), height: 132 * (1 + 0.6 * ring),
              borderRadius: 120, border: `4px solid ${C.cyan}`, opacity: 0.8 * (1 - ring)}} />
          ) : null}
          <Panel r={createR} bg={createBg} z={0.55} rx={lerp(cm, 10, 0)} ry={tiltY} s={cardPress * (1 - 0.05 * cardOut)} opacity={1 - cardOut}>
            {sec < T.createMorph[0] + 0.15 ? (
              <div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'Inter', fontWeight: 600, fontSize: 46,
                color: '#FFFFFF', opacity: 1 - pr(frame, fps, T.createMorph[0], T.createMorph[0] + 0.1, EASE.out)}}>Criar evento</div>
            ) : null}
            {sec >= 10.9 ? (
              <>
                {sec < T.detach2 ? (
                  <div style={{position: 'absolute', left: 45, top: 45, transform: `scale(${lerp(st(0), 0.8, 1)})`, opacity: Math.min(1, st(0) * 2)}}>
                    <Portrait src={PEOPLE.marina.photo} ring={0} b={{x: 75, y: 75, size: 150, r: 50, rot: 0}} />
                  </div>
                ) : null}
                <div style={{position: 'absolute', left: 225, top: 52, fontFamily: 'Inter', fontWeight: 700, fontSize: 48, color: '#1F3A4E', opacity: Math.min(1, st(1) * 2),
                  transform: `translateY(${(1 - st(1)) * 16}px)`}}>{PEOPLE.marina.name}</div>
                <div style={{position: 'absolute', left: 225, top: 122, width: 380, height: 50, overflow: 'hidden', opacity: Math.min(1, st(2) * 2)}}>
                  <div style={{position: 'absolute', left: 0, top: 0, display: 'flex', alignItems: 'center', gap: 6, transform: `translateY(${-inv * 110}%)`, opacity: 1 - inv}}>
                    <Snow size={30} color={C.lightBlue} /><span style={{fontFamily: 'Inter', fontSize: 36, color: C.lightBlue}}>{PEOPLE.marina.handle}</span>
                  </div>
                  <div style={{position: 'absolute', left: 0, top: 0, whiteSpace: 'nowrap', fontFamily: 'Inter', fontSize: 34, color: C.lightBlue, transform: `translateY(${(1 - inv) * 110}%)`, opacity: inv}}>
                    Convite enviado agora
                  </div>
                </div>
                <div style={{position: 'absolute', left: 625, top: 77, width: 250, height: 86, transform: `scale(${press(f, T.invitePress, 0.09) * lerp(st(3), 0.85, 1)})`, opacity: Math.min(1, st(3) * 2)}}>
                  <div style={{position: 'absolute', inset: 0, borderRadius: 43, background: C.cyan, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12,
                    opacity: 1 - inv, boxShadow: `0 10px 24px rgba(78,178,201,${0.35 * (1 - inv)})`}}>
                    <Icon name="plus" size={34} color="#FFF" stroke={2.6} /><span style={{fontFamily: 'Inter', fontWeight: 700, fontSize: 34, color: '#FFF'}}>Convidar</span>
                  </div>
                  <div style={{position: 'absolute', inset: 0, borderRadius: 43, background: '#FFF', boxShadow: 'inset 0 0 0 3px #D5DDE5', display: 'flex', alignItems: 'center',
                    justifyContent: 'center', gap: 12, opacity: inv, transform: `scale(${0.92 + 0.08 * inv})`}}>
                    <Icon name="eyeOff" size={32} color="#7D97AE" stroke={2} /><span style={{fontFamily: 'Inter', fontWeight: 700, fontSize: 34, color: '#7D97AE'}}>Não visto</span>
                  </div>
                </div>
              </>
            ) : null}
          </Panel>
        </>
      ) : null}
    </>
  );
};

// ---------------------------------------------------------------------------
// 06 · conexão → 07 · notificação · 08 · mapa da Marina · 09 · resposta
// ---------------------------------------------------------------------------
const O1 = {x: 330, y: 790};
const M1 = {x: 750, y: 1120};
const O2 = {x: 392, y: 960};
const M2 = {x: 688, y: 960};
const AV = 330;
const NOTIF_R: R = {x: 540, y: 1040, w: 900, h: 400, r: 44};
const MAP_R: R = {x: 540, y: 1110, w: 900, h: 940, r: 48};

const Story: React.FC = () => {
  const f = useF();
  const {frame, fps, sec} = f;

  // ----- avatar do Otávio: gancho → selo → círculo grande → sai
  const hookIn = sp(frame, fps, T.hookAvatars[0], SPRING.settle);
  const toChip = sp(frame, fps, T.chip, SPRING.soft);
  const toBig = sp(frame, fps, T.detach2, SPRING.soft);
  const antic = pr(frame, fps, T.antic[0], T.antic[1], EASE.out);
  const appr = pr(frame, fps, T.approach[0], T.approach[1], EASE.inOut);
  const oOut = pr(frame, fps, T.otavioOut[0], T.otavioOut[1], EASE.inOut);
  const hookBox: Box = {x: 190, y: 700 + (1 - hookIn) * 40, size: 200 * lerp(hookIn, 0.82, 1), r: 50, rot: 0};
  const chipBox: Box = {...chipAvatar, r: 50, rot: 0};
  let ob: Box = sec < T.detach2 ? {...hookBox, x: lerp(toChip, hookBox.x, chipBox.x), y: lerp(toChip, hookBox.y, chipBox.y), size: lerp(toChip, hookBox.size, chipBox.size)} : chipBox;
  if (sec >= T.detach2) {
    const big = {x: lerp(toBig, chipBox.x, O1.x) - 26 * antic, y: lerp(toBig, chipBox.y, O1.y) - 26 * antic, size: lerp(toBig, chipBox.size, AV), r: 50, rot: -6 * toBig * (1 - appr)};
    ob = {...big, x: lerp(appr, big.x, O2.x), y: lerp(appr, big.y, O2.y)};
    ob = {...ob, x: ob.x - 200 * oOut, size: ob.size * (1 - 0.35 * oOut)};
  }

  // ----- avatar da Marina: card de convite → círculo grande → selo → retrato principal
  const mFromCard = {x: 80 + 45 + 75, y: 880 + 45 + 75, size: 150};
  const mBig = sp(frame, fps, T.detach2 + 0.04, SPRING.soft);
  const mChip = sp(frame, fps, T.marinaChip[0], SPRING.soft);
  const mHero = sp(frame, fps, T.marinaBig, SPRING.soft);
  const HERO = {x: 540, y: 1010, size: 460};
  let mb: Box = {x: lerp(mBig, mFromCard.x, M1.x) + 26 * antic, y: lerp(mBig, mFromCard.y, M1.y) + 26 * antic, size: lerp(mBig, 150, AV), r: 50, rot: 6 * mBig * (1 - appr)};
  mb = {...mb, x: lerp(appr, mb.x, M2.x), y: lerp(appr, mb.y, M2.y)};
  if (sec >= T.marinaChip[0]) mb = {x: lerp(mChip, M2.x, chipBox.x), y: lerp(mChip, M2.y, chipBox.y), size: lerp(mChip, AV, chipBox.size), r: 50, rot: 0};
  if (sec >= T.marinaBig) mb = {x: lerp(mHero, chipBox.x, HERO.x), y: lerp(mHero, chipBox.y, HERO.y), size: lerp(mHero, chipBox.size, HERO.size), r: 50, rot: 0};
  const respOut = pr(frame, fps, T.respOut[0], T.respOut[1], EASE.inOut);

  // ----- linha de conexão (acompanha os avatares)
  const lineT = pr(frame, fps, T.line[0], T.line[1], EASE.inOut);
  const lineOut = pr(frame, fps, T.contact - 0.1, T.contact + 0.1, EASE.out);
  const dx = mb.x - ob.x;
  const dy = mb.y - ob.y;
  const len = Math.hypot(dx, dy) || 1;
  const ux = dx / len;
  const uy = dy / len;
  const a0 = {x: ob.x + ux * ob.size * 0.56, y: ob.y + uy * ob.size * 0.56};
  const a3 = {x: mb.x - ux * mb.size * 0.56, y: mb.y - uy * mb.size * 0.56};
  const nx = -uy * 90;
  const ny = ux * 90;
  const a1 = {x: lerp(0.33, a0.x, a3.x) + nx, y: lerp(0.33, a0.y, a3.y) + ny};
  const a2 = {x: lerp(0.66, a0.x, a3.x) - nx, y: lerp(0.66, a0.y, a3.y) - ny};

  // ----- notificação nasce do ponto de contato
  const bub = sp(frame, fps, T.contact, SPRING.ui);
  const notifR = mixR(bub, {x: 540, y: 960, w: 60, h: 60, r: 30}, NOTIF_R);
  const nOut = pr(frame, fps, T.notifOut[0], T.notifOut[1], EASE.inOut);
  const nst = (k: number) => sp(frame, fps, T.notif + 0.15 + k * 0.1 * (1 - 0.08 * k), SPRING.ui);
  const verGlow = pr(frame, fps, T.verFocus, T.verFocus + 0.2, EASE.out);
  const verTint = pr(frame, fps, T.verPress - 0.1, T.verPress, EASE.out) * (1 - pr(frame, fps, T.verPress + 0.2, T.verPress + 0.45, EASE.out));
  const flash = pr(frame, fps, T.contact, T.contact + 0.5, EASE.out);

  // ----- mapa da Marina
  const mIn = sp(frame, fps, T.mapIn[0], SPRING.soft);
  const mOut = pr(frame, fps, T.mapOut[0], T.mapOut[1], EASE.inOut);
  const gd = sp(frame, fps, T.goldDrop, {damping: 13, stiffness: 120, mass: 1});
  const lift = sp(frame, fps, T.mapOut[0], SPRING.soft);
  const k = 0.8;
  const mapOff = {x: 450 - p(EVENT_PT.x) * k, y: 470 - p(EVENT_PT.y) * k};

  // ----- resposta
  const chipE = sp(frame, fps, T.eventChip, SPRING.ui);
  const btnIn = sp(frame, fps, T.eventChip + 0.2, SPRING.settle);
  const goPulse = pr(frame, fps, T.stateGo + 0.05, T.stateGo + 0.8, EASE.out);

  // selos de perspectiva
  const oChipW = sp(frame, fps, T.chip + 0.12, SPRING.ui);
  const oChipOut = pr(frame, fps, T.detach2 - 0.02, T.detach2 + 0.18, EASE.out);
  const mChipW = sp(frame, fps, T.marinaChip[0] + 0.38, SPRING.ui);
  const mChipOut = pr(frame, fps, T.marinaBig - 0.05, T.marinaBig + 0.15, EASE.out);

  return (
    <>
      {sec >= T.chip + 0.1 && sec < T.detach2 + 0.2 ? <ChipBody name={PEOPLE.otavio.name} role={PEOPLE.otavio.role} accent={PEOPLE.otavio.accent} w={oChipW} textAt={T.chip + 0.3} out={oChipOut} /> : null}
      {sec >= T.marinaChip[0] + 0.35 && sec < T.marinaBig + 0.2 ? <ChipBody name={PEOPLE.marina.name} role={PEOPLE.marina.role} accent={PEOPLE.marina.accent} w={mChipW} textAt={T.marinaChip[0] + 0.5} out={mChipOut} /> : null}

      {/* 06 — conexão */}
      {sec >= T.line[0] && sec < T.contact + 0.15 ? (
        <svg width={1080} height={1920} style={{position: 'absolute', inset: 0, opacity: 1 - lineOut}}>
          <defs>
            <linearGradient id="conn2" gradientUnits="userSpaceOnUse" x1={a0.x} y1={a0.y} x2={a3.x} y2={a3.y}>
              <stop offset="0" stopColor={C.rose} /><stop offset="1" stopColor={C.cyan} />
            </linearGradient>
          </defs>
          <path d={`M${a0.x} ${a0.y} C${a1.x} ${a1.y} ${a2.x} ${a2.y} ${a3.x} ${a3.y}`} fill="none" stroke="url(#conn2)" strokeWidth={8} strokeLinecap="round"
            pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - lineT} />
        </svg>
      ) : null}
      {sec >= T.labels && sec < T.approach[0] + 0.3 ? (
        <div style={{opacity: 1 - pr(frame, fps, T.approach[0], T.approach[0] + 0.28, EASE.out)}}>
          <NameChip x={ob.x} y={ob.y + AV / 2 + 28} name={PEOPLE.otavio.name} role={PEOPLE.otavio.role} accent={PEOPLE.otavio.accent} t={sp(frame, fps, T.labels, SPRING.ui)} />
          <NameChip x={mb.x} y={mb.y + AV / 2 + 28} name={PEOPLE.marina.name} role={PEOPLE.marina.role} accent={PEOPLE.marina.accent} t={sp(frame, fps, T.labels + 0.08, SPRING.ui)} />
        </div>
      ) : null}

      {/* 07 — notificação (forma nasce do contato) */}
      {sec >= T.contact && sec < T.notifOut[1] ? (
        <Panel r={{...notifR, y: notifR.y - 120 * nOut}} rx={lerp(bub, 14, 0) - 14 * nOut} rz={lerp(bub, -3, 0)} s={1 - 0.08 * nOut} z={0.6} opacity={1 - nOut}>
          {flash < 1 ? <div style={{position: 'absolute', inset: -2, borderRadius: notifR.r, border: `4px solid ${C.cyan}`, opacity: 1 - flash}} /> : null}
          {notifR.w > 620 ? (
            <>
              <div style={{position: 'absolute', left: 30, top: 70, width: 14, height: 14, borderRadius: 7, background: C.cyan, opacity: nst(0), transform: `scale(${nst(0)})`}} />
              <div style={{position: 'absolute', left: 64, top: 44, width: 100, height: 100, borderRadius: 28, background: '#E7F4F7', display: 'flex', alignItems: 'center', justifyContent: 'center',
                opacity: Math.min(1, nst(0) * 2), transform: `scale(${lerp(nst(0), 0.7, 1)}) rotate(${(1 - nst(0)) * -12}deg)`}}>
                <Icon name="calendar" size={50} color={C.petrol} stroke={2} />
              </div>
              <div style={{position: 'absolute', left: 196, top: 46, fontFamily: 'Inter', fontWeight: 600, fontSize: 42, color: C.graphite, opacity: Math.min(1, nst(1) * 2), transform: `translateY(${(1 - nst(1)) * 18}px)`}}>
                Convite para evento
              </div>
              <div style={{position: 'absolute', left: 196, top: 106, width: 660, fontFamily: 'Inter', fontSize: 33, lineHeight: 1.4, color: '#5E6A75', opacity: Math.min(1, nst(2) * 2),
                transform: `translateY(${(1 - nst(2)) * 18}px)`}}>
                <b style={{fontWeight: 600, color: C.graphite}}>{PEOPLE.otavio.name}</b> convidou você para participar do evento <b style={{fontWeight: 600, color: C.graphite}}>{EVENT2.title}</b>.
              </div>
              <div style={{position: 'absolute', left: 196, top: 274, width: 262, height: 88, transform: `scale(${press(f, T.verPress, 0.07) * lerp(nst(3), 0.85, 1)})`, opacity: Math.min(1, nst(3) * 2),
                transformOrigin: '30% 50%'}}>
                <div style={{position: 'absolute', inset: 0, borderRadius: 44, background: mixHex('#FFFFFF', '#E3EDF4', verTint), boxShadow: `inset 0 0 0 3px #8FA5B8, 0 0 0 ${10 * verGlow}px rgba(78,178,201,${0.18 * verGlow})`,
                  display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'Inter', fontWeight: 700, fontSize: 33, color: C.petrol}}>Ver convite</div>
              </div>
            </>
          ) : null}
        </Panel>
      ) : null}

      {/* 08 — o mapa da Marina como superfície própria */}
      {sec >= T.mapIn[0] && sec < T.mapOut[1] + 0.05 ? (
        <Panel r={{...MAP_R, y: MAP_R.y + (1 - mIn) * 520 + 260 * mOut}} rx={lerp(mIn, 30, 6) + 30 * mOut} z={0.7} opacity={Math.min(1, mIn * 2) * (1 - mOut)} overflow bg="#ECEEF0">
          <div style={{position: 'absolute', left: mapOff.x + Math.sin(sec * 0.8) * 8, top: mapOff.y + Math.cos(sec * 0.6) * 6, width: p(SCREEN.w), height: p(SCREEN.h), transform: `scale(${k})`, transformOrigin: '0 0'}}>
            <MapCanvas pan={FINAL_PAN} pinsOpacity={0} />
            {PUBLIC_PINS.map(([wx, wy], i) => {
              const d = sp(frame, fps, T.pubPins + i * 0.08, SPRING.settle);
              const q = mapPt(wx, wy, FINAL_PAN);
              return (
                <div key={i} style={{position: 'absolute', left: p(q.x - 12), top: p(q.y - 31), opacity: Math.min(1, d * 2) * lerp(pr(frame, fps, T.goldDrop, T.goldTouch, EASE.out), 1, 0.45),
                  transform: `translateY(${-p(26) * (1 - d)}px)`}}>
                  <MapPin color={C.petrol} w={p(24)} />
                </div>
              );
            })}
            {[0, 0.3].map((dd) => {
              const r = pr(frame, fps, T.goldTouch + dd, T.goldTouch + dd + 1.0, EASE.out);
              return r > 0 && r < 1 ? (
                <div key={dd} style={{position: 'absolute', left: p(EVENT_PT.x - 45), top: p(EVENT_PT.y - 45), width: p(90), height: p(90), borderRadius: '50%',
                  border: `${p(2.2)}px solid ${C.gold}`, transform: `scale(${0.25 + 1.1 * r})`, opacity: 0.85 * (1 - r)}} />
              ) : null;
            })}
          </div>
        </Panel>
      ) : null}
      {sec >= T.goldDrop && sec < T.eventChip + 0.45 ? (() => {
        const base = {x: MAP_R.x - MAP_R.w / 2 + 450, y: MAP_R.y - MAP_R.h / 2 + 470};
        const h = (1 - gd) * 420;
        const pinW = 92;
        const toChip = sp(frame, fps, T.mapOut[0], SPRING.soft);
        const px = base.x;
        const py = lerp(toChip, base.y - h, 700 + 48);
        const fade = 1 - pr(frame, fps, T.eventChip, T.eventChip + 0.3, EASE.out);
        return (
          <>
            {sec < T.mapOut[0] + 0.2 ? (
              <div style={{position: 'absolute', left: px - 44 * (1.4 - 0.4 * gd), top: base.y - 12, width: 88 * (1.4 - 0.4 * gd), height: 24, borderRadius: '50%',
                background: 'rgba(30,40,50,0.35)', filter: `blur(${(1 - gd) * 10 + 2}px)`, opacity: lerp(gd, 0.2, 1) * (1 - mOut)}} />
            ) : null}
            <div style={{position: 'absolute', left: px - 140, top: base.y - 140, width: 280, height: 280, borderRadius: '50%',
              background: 'radial-gradient(closest-side, rgba(217,177,90,0.42), rgba(217,177,90,0))', opacity: pr(frame, fps, T.goldTouch - 0.05, T.goldTouch + 0.2, EASE.out) * (1 - mOut)}} />
            <div style={{position: 'absolute', left: px - pinW / 2, top: py - pinW * 1.3, transform: `scale(${lerp(gd, 1.45, 1) * lerp(toChip, 1, 0.6)})`, transformOrigin: '50% 100%',
              opacity: Math.min(1, gd * 3) * fade, filter: 'drop-shadow(0 10px 14px rgba(120,90,30,0.3))'}}>
              <MapPin color={C.gold} w={pinW} />
            </div>
          </>
        );
      })() : null}

      {/* 09 — resposta: retrato da Marina + contexto do evento + estado */}
      {sec >= T.eventChip && sec < T.respOut[1] ? (
        <div style={{position: 'absolute', left: 540, top: 700, transform: `translate(-50%, -50%) scale(${lerp(chipE, 0.6, 1) * (1 - 0.05 * respOut)})`, opacity: Math.min(1, chipE * 2) * (1 - respOut),
          height: 96, padding: '0 34px 0 18px', borderRadius: 48, background: '#FFFFFF', display: 'flex', alignItems: 'center', gap: 18, whiteSpace: 'nowrap',
          boxShadow: '0 18px 40px rgba(18,38,52,0.14), 0 3px 8px rgba(18,38,52,0.06)'}}>
          <div style={{width: 64, height: 64, borderRadius: 20, background: '#FBF1DA', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
            <MapPin color={C.gold} w={30} />
          </div>
          <div>
            <div style={{fontFamily: FONT.display, fontWeight: 600, fontSize: 30, color: C.graphite, letterSpacing: '-0.02em'}}>{EVENT2.title}</div>
            <div style={{fontFamily: FONT.text, fontWeight: 500, fontSize: 23, color: TONE.goldText, marginTop: 1}}>{EVENT2.start}</div>
          </div>
        </div>
      ) : null}

      {/* avatares (por cima da conexão) */}
      {sec >= T.hookAvatars[0] && sec < T.otavioOut[1] ? (
        <Portrait src={PEOPLE.otavio.photo} b={ob} ring={sec < T.chip ? 7 : sec < T.detach2 ? 4 : 8} opacity={Math.min(1, hookIn * 2) * (1 - oOut)} blur={6 * oOut} />
      ) : null}
      {sec >= T.detach2 && sec < T.respOut[1] ? (
        <>
          {sec >= T.stateGo && goPulse < 1 ? (
            <div style={{position: 'absolute', left: mb.x - mb.size * 0.6, top: mb.y - mb.size * 0.6, width: mb.size * 1.2, height: mb.size * 1.2, borderRadius: '50%',
              border: `5px solid ${C.cyan}`, transform: `scale(${0.9 + 0.25 * goPulse})`, opacity: 0.8 * (1 - goPulse)}} />
          ) : null}
          <Portrait src={PEOPLE.marina.photo} b={{...mb, size: mb.size * (1 - 0.06 * respOut)}} ring={sec >= T.marinaChip[0] && sec < T.marinaBig ? 4 : 9} opacity={1 - respOut} />
        </>
      ) : null}
      {sec >= T.eventChip + 0.2 && sec < T.respOut[1] ? (
        <div style={{position: 'absolute', left: 540 + 230 + 70 - p(160) * 1.3, top: 1010 + 150, width: p(160), height: p(60), transformOrigin: '100% 0%',
          transform: `scale(${1.3 * lerp(btnIn, 0.8, 1)}) translateY(${(1 - btnIn) * 20}px)`, opacity: Math.min(1, btnIn * 2) * (1 - respOut)}}>
          <ParticipationButton changes={[{at: T.stateGo, to: 'vou'}]} />
        </div>
      ) : null}
    </>
  );
};

const NameChip: React.FC<{x: number; y: number; name: string; role: string; accent: string; t: number}> = ({x, y, name, role, accent, t}) => (
  <div style={{position: 'absolute', left: x - 400, top: y, width: 800, display: 'flex', justifyContent: 'center'}}>
    <div style={{height: 64, padding: '0 26px', borderRadius: 32, background: 'rgba(255,255,255,0.96)', display: 'flex', alignItems: 'center', gap: 10, whiteSpace: 'nowrap',
      boxShadow: '0 12px 28px rgba(18,38,52,0.12)', opacity: Math.min(1, t * 2), transform: `translateY(${(1 - t) * 16}px) scale(${0.94 + 0.06 * t})`}}>
      <span style={{fontFamily: FONT.display, fontWeight: 600, fontSize: 30, color: C.graphite, letterSpacing: '-0.02em'}}>{name}</span>
      <span style={{fontFamily: FONT.text, fontWeight: 500, fontSize: 25, color: accent}}>· {role}</span>
    </div>
  </div>
);

const SignatureAvatars: React.FC = () => {
  const {frame, fps, sec} = useF();
  const L0 = signatureLogoAt(T.signature, 0.85);
  if (sec < L0) return null;
  const a = (src: string, cx: number, at: number) => {
    const t = sp(frame, fps, at, SPRING.settle);
    return <Portrait src={src} ring={7} opacity={Math.min(1, t * 2)} b={{x: cx, y: ICON_TOP + ICON - 34 + (1 - t) * 30, size: 128 * lerp(t, 0.85, 1), r: 50, rot: 0}} />;
  };
  return (
    <>
      {a(PEOPLE.otavio.photo, W / 2 - ICON / 2 + 18, L0 + 0.3)}
      {a(PEOPLE.marina.photo, W / 2 + ICON / 2 - 18, L0 + 0.37)}
    </>
  );
};

const SCRIM_KEYS: Key<{o: number}>[] = [{t: 0, v: {o: 0}}, {t: 2.1, v: {o: 0}}, {t: 2.5, v: {o: 1}}, {t: 5.05, v: {o: 1}}, {t: 5.3, v: {o: 0}}];

const HEADS = [
  {at: T.s2, out: T.s2Out, lines: [{size: 88, weight: 700, words: [{t: 'Escolha'}, {t: 'o'}, {t: 'lugar.', color: TONE.goldText}]}]},
  {at: T.s3, out: T.s3Out, lines: [{size: 88, weight: 700, words: [{t: 'Crie'}, {t: 'seu'}, {t: 'evento.', color: C.petrol}]}]},
  {at: T.s4, out: T.s4Out, lines: [{size: 88, weight: 700, words: [{t: 'Só'}, {t: 'para'}]}, {size: 88, weight: 700, words: [{t: 'convidados.', color: TONE.goldText}]}]},
  {at: T.s5, out: T.s5Out, lines: [{size: 88, weight: 700, words: [{t: 'Convide'}]}, {size: 88, weight: 700, words: [{t: 'seus'}, {t: 'amigos.', color: TONE.cyanText}]}]},
  {at: T.s7, out: T.s7Out, lines: [{size: 88, weight: 700, words: [{t: 'O'}, {t: 'convite'}, {t: 'chegou!', color: TONE.cyanText}]}]},
  {at: T.s8, out: T.s8Out, lines: [{size: 84, weight: 700, words: [{t: 'No'}, {t: 'mapa,'}, {t: 'só'}]}, {size: 84, weight: 700, words: [{t: 'para'}, {t: 'convidados.', color: TONE.goldText}]}]},
  {at: T.s9, out: T.s9Out, lines: [{size: 150, weight: 800, words: [{t: 'Partiu?', color: C.petrol}]}]},
];

export const EpisodeV2: React.FC<{guides: boolean}> = ({guides}) => {
  const f = useF();
  const {sec} = f;
  const topo = keyed(sec, TOPO_KEYS);
  const scrim = keyed(sec, SCRIM_KEYS).o;
  return (
    <FontGate>
      <AbsoluteFill>
        <Paper />
        <PatternLayer />
        <Topo cx={topo.cx} cy={topo.cy} scale={topo.s} opacity={topo.o} drawAt={0} ripples={RIPPLES} />
        <PhoneMap />
        {scrim > 0.002 ? (
          <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 760, opacity: scrim, background: 'linear-gradient(180deg, #F9FAFD 0%, #F9FAFD 77%, rgba(249,250,253,0) 100%)'}} />
        ) : null}
        <Hook />
        <PlaceBadge />
        <Creation />
        {HEADS.map((h, i) => (sec >= h.at - 0.1 && sec <= h.out + 0.4 ? (
          <Headline key={i} lines={h.lines} at={h.at} out={h.out} x={MARGIN_X} y={h.lines[0].size > 100 ? 330 : 372} color={C.graphite} />
        ) : null))}
        <Story />
        <Signature at={T.signature} tempo={0.85} bigSize={124} leadLater words={[{t: 'Seu evento.'}, {t: 'Sua galera.', color: TONE.cyanText}]}
          ctaPre="Baixe o" ctaAccent="TNEVE." url={BRAND.url} />
        <SignatureAvatars />
        <Grain opacity={0.045} />
        {guides ? <SafeOverlay label="EP02 v2" /> : null}
      </AbsoluteFill>
    </FontGate>
  );
};
