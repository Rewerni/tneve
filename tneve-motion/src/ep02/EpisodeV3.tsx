import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {Icon} from '../campaign/Icons';
import {Headline, KWord} from '../campaign/Kinetic';
import {EASE, Key, keyed, lerp, mixHex, pr, sp, SPRING, textWidth} from '../campaign/motion';
import {TONE} from '../campaign/palette';
import {AnimatedCounter} from '../campaign/Counter';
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
// EP02 · v3 — versão coletiva. Mesma linguagem Floating UI da v2; Otávio cria o
// evento privado e convida um GRUPO de amigos (não uma pessoa só).
// Cenas preservadas da v2: mapa no celular, nome/data/hora, privacidade, Criar evento.
// ============================================================================
export const DURATION_V3 = 27.0;

/** Grupo de convidados (Marina continua; Matheus e Poliana são os mesmos do EP03; Caio usa avatar de inicial, como no app). */
export type Friend = {name: string; handle: string; photo?: string; letter?: string};
export const FRIENDS: Friend[] = [
  {name: 'Marina', handle: 'marina', photo: 'ep02/marina.jpg'},
  {name: 'Matheus', handle: 'matheus', photo: 'ep03/matheus.jpg'},
  {name: 'Poliana', handle: 'poliana', photo: 'ep03/poliana.jpg'},
  {name: 'Caio', handle: 'caio.lins', letter: 'C'},
];

const D3 = 1.55; // tempo extra para a cena de convites múltiplos
export const T3 = {
  hookLine: 0.08, hookGalera: 0.3, hookAvatars: [0.55, 0.62, 0.7] as const, hookOut: 1.75, chip: 1.8,
  phoneIn: [1.7, 2.5] as const, s2: 2.15, pins: 2.45, fabFocus: 2.85, fabPress: 3.15, select: 3.25, pinDrop: 3.38, mapPan: [3.6, 4.1] as const,
  confirmFocus: 4.2, confirmPress: 4.5, detach: 4.6, s2Out: 4.55,
  s3: 5.05, typeStart: 5.45, reorg: [6.85, 7.35] as const, fieldsOut: [7.95, 8.35] as const, s3Out: 7.95,
  s4: 8.2, visIn: 8.25, privPress: 9.15, pubOut: [9.7, 10.1] as const, privUp: [9.75, 10.25] as const, createIn: 9.95, createPress: 10.55,
  createMorph: [10.7, 11.25] as const, s4Out: 10.6,
  // 05 · convites (um por vez, como no app)
  s5: 10.95, invites: [11.6, 12.12, 12.56, 12.94] as const, s5Out: 12.75 + D3,
  // 06 · conexão coletiva
  detach2: 12.8 + D3, labels: 13.2 + D3, lines: 13.3 + D3, pulses: 13.65 + D3, gather: 14.25 + D3, otavioOut: [14.3 + D3, 14.7 + D3] as const,
  contact: 14.45 + D3, notif: 14.66 + D3, s7: 15.05 + D3, verFocus: 16.2 + D3, verPress: 16.55 + D3, notifOut: [16.65 + D3, 17.0 + D3] as const, s7Out: 16.75 + D3,
  mapIn: [16.7 + D3, 17.35 + D3] as const, s8: 16.95 + D3, pubPins: 17.25 + D3, goldDrop: 17.55 + D3, goldTouch: 17.85 + D3, onlyGuests: 18.35 + D3,
  s8Out: 19.1 + D3, mapOut: [19.1 + D3, 19.55 + D3] as const,
  s9: 19.4 + D3, eventChip: 19.6 + D3, crew: 19.75 + D3, stateGo: 20.55 + D3, s9Out: 22.1 + D3, respOut: [22.15 + D3, 22.5 + D3] as const,
  signature: 22.45 + D3,
};
const T = {...T3, invitePress: T3.invites[0], detach2: T3.detach2};
/** respostas do grupo (estados reais: Vou / Tenho interesse) */
const RESP = [
  {who: 1, at: T3.stateGo + 0.42, st: 'vou' as const},
  {who: 0, at: T3.stateGo, st: 'vou' as const},
  {who: 2, at: T3.stateGo + 0.7, st: 'interesse' as const},
  {who: 3, at: T3.stateGo + 0.92, st: 'vou' as const},
];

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
const sh = (t: number) => (t > 11 ? t + D3 : t);
const TOPO_KEYS: Key<{cx: number; cy: number; s: number; o: number}>[] = [
  {t: 0, v: {cx: 420, cy: 900, s: 1, o: 0.9}}, {t: 1.7, v: {cx: 420, cy: 900, s: 1, o: 0.9}},
  {t: 2.6, v: {cx: 540, cy: 760, s: 1.1, o: 0.45}}, {t: 4.6, v: {cx: 540, cy: 760, s: 1.1, o: 0.45}},
  {t: 5.3, v: {cx: 540, cy: 980, s: 1, o: 0.8}}, {t: sh(12.8), v: {cx: 540, cy: 1000, s: 1, o: 0.8}},
  {t: sh(13.4), v: {cx: 540, cy: 1030, s: 0.95, o: 0.95}}, {t: sh(15.2), v: {cx: 540, cy: 1040, s: 1.05, o: 0.75}},
  {t: sh(17.3), v: {cx: 540, cy: 1110, s: 1.1, o: 0.8}}, {t: sh(19.3), v: {cx: 540, cy: 1000, s: 1, o: 0.85}},
  {t: sh(21.7), v: {cx: 540, cy: 690, s: 1, o: 0.8}},
];
const RIPPLES = [
  {at: 0.62}, {at: T.pinDrop + 0.25, color: C.gold}, {at: T.confirmPress + 0.05}, {at: 6.62, color: C.cyan}, {at: T.privPress + 0.06, color: C.gold},
  {at: T.createPress + 0.12, color: C.cyan}, ...T3.invites.map((a) => ({at: a + 0.06, color: C.cyan})), {at: T.pulses + 0.4, color: C.cyan},
  {at: T.contact, color: C.cyan}, {at: T.goldTouch, color: C.gold}, {at: T.goldTouch + 0.3, color: C.gold}, {at: T.stateGo + 0.06, color: C.cyan},
  {at: signatureLogoAt(T.signature, 0.85) + 0.1, color: C.cyan},
];

/** Rosto do grupo: foto ou inicial (usuários sem foto aparecem com a letra no app). */
const Face: React.FC<{p: Friend | {photo: string; letter?: string}; b: Box; ring?: number; opacity?: number; blur?: number}> = ({p: who, b, ring = 6, opacity = 1, blur = 0}) =>
  who.photo ? <Portrait src={who.photo} b={b} ring={ring} opacity={opacity} blur={blur} /> : (
    <div style={{position: 'absolute', left: b.x - b.size / 2, top: b.y - b.size / 2, width: b.size, height: b.size, borderRadius: '50%', background: C.petrol, opacity,
      display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'Inter', fontWeight: 600, fontSize: b.size * 0.4, color: '#FFFFFF',
      boxShadow: `0 0 0 ${ring}px #FFFFFF, 0 ${b.size * 0.08}px ${b.size * 0.2}px rgba(18,38,52,0.22)`, filter: blur ? `blur(${blur}px)` : undefined}}>{who.letter}</div>
  );

/** Selo pequeno de estado no avatar (ícones/cores reais dos estados Vou e Tenho interesse). */
const StateBadge: React.FC<{x: number; y: number; size: number; st: 'vou' | 'interesse'; t: number}> = ({x, y, size, st, t}) => (t > 0.001 ? (
  <div style={{position: 'absolute', left: x - size / 2, top: y - size / 2, width: size, height: size, borderRadius: '50%', background: st === 'vou' ? C.cyan : C.gold,
    display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 0 0 5px #FFFFFF, 0 8px 16px rgba(18,38,52,0.2)', opacity: Math.min(1, t * 2),
    transform: `scale(${lerp(t, 0.6, 1)})`}}>
    <Icon name={st === 'vou' ? 'check' : 'star'} size={size * 0.56} color="#FFFFFF" stroke={2.4} />
  </div>
) : null);

// ---------------------------------------------------------------------------
// 01 · gancho
// ---------------------------------------------------------------------------
const HOOK_ROW = {x0: 168, step: 132, y: 700, size: 176};
const hookPos = (i: number) => ({x: HOOK_ROW.x0 + i * HOOK_ROW.step, y: HOOK_ROW.y - [0, 16, 24, 16, 0][i]});
const chipAvatar = {x: CHIP.x + 10 + CHIP.av / 2, y: CHIP.y + CHIP.h / 2, size: CHIP.av};

const Hook: React.FC = () => {
  const f = useF();
  const {frame, fps, sec} = f;
  if (sec > T.hookOut + 0.4) return null;
  const size = Math.min(230, Math.floor((880 / textWidth('galera?', '800 100px Poppins', -4)) * 100));
  const out = pr(frame, fps, T.hookOut, T.hookOut + 0.22, EASE.out);
  return (
    <>
      {/* amigos (Otávio, o primeiro, é desenhado em Story porque vira o selo de criador) */}
      {FRIENDS.map((fr, k) => {
        const i = k + 1;
        const at = 0.55 + 0.07 * i * (1 - 0.08 * i);
        const t = sp(frame, fps, at, SPRING.settle);
        if (t <= 0) return null;
        const q = hookPos(i);
        const bob = Math.sin(sec * 2.2 + i * 1.3) * 4;
        return <Face key={fr.name} p={fr} ring={7} opacity={Math.min(1, t * 2) * (1 - out)}
          b={{x: q.x + 24 * out * (i - 2), y: q.y + (1 - t) * 50 + bob, size: HOOK_ROW.size * lerp(t, 0.8, 1) * (1 - 0.1 * out), r: 50, rot: (1 - t) * (i % 2 ? 8 : -8)}} />;
      }).reverse()}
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
const LIST_R: R = {x: 540, y: 1075, w: 920, h: 820, r: 44};
const ROW = {top: 128, h: 150, av: 104};
/** centro (tela) do avatar da linha i da lista de convites */
export const rowAvatar = (i: number) => ({x: LIST_R.x - LIST_R.w / 2 + 52 + ROW.av / 2, y: LIST_R.y - LIST_R.h / 2 + ROW.top + i * ROW.h + ROW.h / 2});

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
  const createR = mixR(cm, CREATE, LIST_R);
  const createBg = mixHex(C.petrol, '#FFFFFF', pr(frame, fps, T.createMorph[0] + 0.02, T.createMorph[0] + 0.14, EASE.out));
  const ring = pr(frame, fps, T.createPress + 0.08, T.createPress + 0.6, EASE.out);

  // lista de convites: cada amigo é convidado individualmente (como no app)
  const st = (k: number) => sp(frame, fps, 10.95 + k * 0.06 * (1 - 0.06 * k), SPRING.ui);
  const cardPress = T3.invites.reduce((m, a) => m * press(f, a, 0.012), 1);
  const tiltY = T3.invites.reduce((m, a, i) => m + (i % 2 ? 2.5 : -2.5) * pulse(f, a, 0.6), 0);
  const cardOut = pr(frame, fps, T.detach2 + 0.1, T.detach2 + 0.45, EASE.out);
  const invited = T3.invites.filter((a) => sec >= a + 0.08).length;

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
          <Panel r={{...createR, y: createR.y + 40 * cardOut}} bg={createBg} z={0.55} rx={lerp(cm, 10, 0) + 10 * cardOut} ry={tiltY} s={cardPress * (1 - 0.05 * cardOut)} opacity={1 - cardOut}>
            {sec < T.createMorph[0] + 0.15 ? (
              <div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'Inter', fontWeight: 600, fontSize: 46,
                color: '#FFFFFF', opacity: 1 - pr(frame, fps, T.createMorph[0], T.createMorph[0] + 0.1, EASE.out)}}>Criar evento</div>
            ) : null}
            {sec >= 10.9 ? (
              <>
                <div style={{position: 'absolute', left: 52, top: 46, fontFamily: 'Inter', fontWeight: 700, fontSize: 38, color: '#1F3A4E', opacity: Math.min(1, st(0) * 2),
                  transform: `translateY(${(1 - st(0)) * 14}px)`}}>Sugestões de amigos</div>
                {FRIENDS.map((fr, i) => {
                  const a = T3.invites[i];
                  const e = st(i + 1);
                  const inv = pr(frame, fps, a + 0.07, a + 0.4, EASE.out);
                  const hl = pr(frame, fps, a - 0.3, a - 0.1, EASE.out) * (1 - pr(frame, fps, a + 0.35, a + 0.6, EASE.out));
                  const y = ROW.top + i * ROW.h;
                  const bump = pulse(f, a, 0.45);
                  return (
                    <div key={fr.name} style={{position: 'absolute', left: 0, top: y, width: LIST_R.w, height: ROW.h, opacity: Math.min(1, e * 2), transform: `translateY(${(1 - e) * 26}px)`}}>
                      <div style={{position: 'absolute', left: 24, top: 8, right: 24, bottom: 8, borderRadius: 34, background: '#EEF6F9', opacity: hl}} />
                      {i > 0 ? <div style={{position: 'absolute', left: 52, right: 52, top: 0, height: 2, background: '#EDF1F4'}} /> : null}
                      {sec < T.detach2 ? <Face p={fr} ring={0} b={{x: 52 + ROW.av / 2, y: ROW.h / 2, size: ROW.av * (1 + 0.07 * bump), r: 50, rot: 0}} /> : null}
                      <div style={{position: 'absolute', left: 186, top: 30, fontFamily: 'Inter', fontWeight: 700, fontSize: 40, color: '#1F3A4E'}}>{fr.name}</div>
                      <div style={{position: 'absolute', left: 186, top: 84, width: 400, height: 46, overflow: 'hidden'}}>
                        <div style={{position: 'absolute', left: 0, top: 0, display: 'flex', alignItems: 'center', gap: 6, transform: `translateY(${-inv * 110}%)`, opacity: 1 - inv}}>
                          <Snow size={26} color={C.lightBlue} /><span style={{fontFamily: 'Inter', fontSize: 31, color: C.lightBlue}}>{fr.handle}</span>
                        </div>
                        <div style={{position: 'absolute', left: 0, top: 0, whiteSpace: 'nowrap', fontFamily: 'Inter', fontSize: 30, color: C.lightBlue, transform: `translateY(${(1 - inv) * 110}%)`, opacity: inv}}>
                          Convite enviado agora
                        </div>
                      </div>
                      <div style={{position: 'absolute', left: 640, top: 35, width: 230, height: 80, transform: `scale(${press(f, a, 0.1)})`}}>
                        <div style={{position: 'absolute', inset: 0, borderRadius: 40, background: C.cyan, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10,
                          opacity: 1 - inv, boxShadow: `0 10px 22px rgba(78,178,201,${0.32 * (1 - inv)})`}}>
                          <Icon name="plus" size={30} color="#FFF" stroke={2.6} /><span style={{fontFamily: 'Inter', fontWeight: 700, fontSize: 31, color: '#FFF'}}>Convidar</span>
                        </div>
                        <div style={{position: 'absolute', inset: 0, borderRadius: 40, background: '#FFF', boxShadow: 'inset 0 0 0 3px #D5DDE5', display: 'flex', alignItems: 'center',
                          justifyContent: 'center', gap: 10, opacity: inv, transform: `scale(${0.92 + 0.08 * inv})`}}>
                          <Icon name="eyeOff" size={29} color="#7D97AE" stroke={2} /><span style={{fontFamily: 'Inter', fontWeight: 700, fontSize: 31, color: '#7D97AE'}}>Não visto</span>
                        </div>
                      </div>
                    </div>
                  );
                })}
                {/* rodapé real: contador de convidados */}
                <div style={{position: 'absolute', left: 52, right: 52, top: ROW.top + 4 * ROW.h + 6, height: 2, background: '#E3E9EF', opacity: st(5)}} />
                <div style={{position: 'absolute', left: 52, top: ROW.top + 4 * ROW.h + 30, fontFamily: 'Inter', fontWeight: 700, fontSize: 34, color: '#1F3A4E', opacity: Math.min(1, st(5) * 2)}}>
                  Amigos convidados
                </div>
                <div style={{position: 'absolute', right: 52, top: ROW.top + 4 * ROW.h + 26, display: 'flex', alignItems: 'center', gap: 10, fontFamily: 'Inter', fontSize: 32, color: C.lightBlue,
                  opacity: Math.min(1, st(5) * 2)}}>
                  <AnimatedCounter initial={0} size={34} color={C.petrol}
                    changes={T3.invites.map((a, i) => ({at: a + 0.08, to: i + 1, tone: TONE.cyanText, emph: 1.4}))} />
                  <span>{invited === 1 ? 'amigo convidado' : 'amigos convidados'}</span>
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
const CENTER = {x: 540, y: 1030};
const AV_O = 300;
const AV_F = 190;
const NOTIF_R: R = {x: 540, y: 1040, w: 900, h: 400, r: 44};
const MAP_R: R = {x: 540, y: 1110, w: 900, h: 940, r: 48};
const mixBox = (t: number, a: Box, b: Box): Box => ({x: lerp(t, a.x, b.x), y: lerp(t, a.y, b.y), size: lerp(t, a.size, b.size), r: lerp(t, a.r, b.r), rot: lerp(t, a.rot, b.rot)});
const ORBIT = [-142, -38, 38, 142];
const orbitPos = (i: number, sec: number) => {
  const ang = ((ORBIT[i] + 4 * Math.max(0, sec - T.detach2)) * Math.PI) / 180;
  return {x: CENTER.x + Math.cos(ang) * 350, y: CENTER.y + Math.sin(ang) * 330};
};
/** pílula do grupo (avatares sobrepostos + frase) acima da notificação e do mapa */
const PILL = {y: 700, av: 92, step: 64, h: 112};
const pillText = (k: number) => (k < 0.5 ? 'Chegou para 4 amigos' : 'Só os convidados veem');
const pillWidth = (txt: string, lock: boolean) => 24 + PILL.av + 3 * PILL.step + 26 + (lock ? 44 : 0) + textWidth(txt, '600 34px Inter') + 36;
const CREW_X: Record<number, number> = {1: 255, 0: 445, 2: 635, 3: 825};
const CREW_Y = 1000;

const Story: React.FC = () => {
  const f = useF();
  const {frame, fps, sec} = f;

  // ----- Otávio: gancho → selo de criador → centro da rede → sai
  const hookIn = sp(frame, fps, T.hookAvatars[0], SPRING.settle);
  const toChip = sp(frame, fps, T.chip, SPRING.soft);
  const toCenter = sp(frame, fps, T.detach2, SPRING.soft);
  const oOut = pr(frame, fps, T.otavioOut[0], T.otavioOut[1], EASE.inOut);
  const hp = hookPos(0);
  const hookBox: Box = {x: hp.x, y: hp.y + (1 - hookIn) * 50, size: HOOK_ROW.size * lerp(hookIn, 0.8, 1), r: 50, rot: 0};
  const chipBox: Box = {...chipAvatar, r: 50, rot: 0};
  let ob: Box = mixBox(toChip, hookBox, chipBox);
  if (sec >= T.detach2) ob = mixBox(toCenter, chipBox, {x: CENTER.x, y: CENTER.y, size: AV_O, r: 50, rot: 0});
  if (oOut > 0) ob = {...ob, size: ob.size * (1 - 0.3 * oOut)};

  // ----- pílula do grupo: posições dos avatares e largura (troca de frase no mapa)
  const swap = pr(frame, fps, T.onlyGuests, T.onlyGuests + 0.4, EASE.inOut);
  const pw = lerp(swap, pillWidth(pillText(0), false), pillWidth(pillText(1), true));
  const pillLeft = 540 - pw / 2;
  const pillAv = (i: number) => ({x: pillLeft + 24 + PILL.av / 2 + i * PILL.step, y: PILL.y});
  const pillIn = sp(frame, fps, T.gather + 0.25, SPRING.ui);
  const pillOut = pr(frame, fps, T.mapOut[0], T.mapOut[0] + 0.3, EASE.out);

  // ----- amigos: lista → órbita → pílula → resposta
  const friendBox = (i: number): Box => {
    const rowP = rowAvatar(i);
    const tOrb = sp(frame, fps, T.detach2 + 0.05 + i * 0.05 * (1 - 0.1 * i), SPRING.soft);
    const op = orbitPos(i, sec);
    let b: Box = mixBox(tOrb, {x: rowP.x, y: rowP.y, size: 104, r: 50, rot: 0}, {x: op.x, y: op.y, size: AV_F, r: 50, rot: 0});
    if (sec >= T.gather) {
      const g = sp(frame, fps, T.gather + i * 0.04, SPRING.soft);
      const pa = pillAv(i);
      b = mixBox(g, {x: op.x, y: op.y, size: AV_F, r: 50, rot: 0}, {x: pa.x, y: pa.y, size: PILL.av, r: 50, rot: 0});
    }
    if (sec >= T.mapOut[0]) {
      const c = sp(frame, fps, T.mapOut[0] + 0.05 + i * 0.05, SPRING.soft);
      const pa = pillAv(i);
      b = mixBox(c, {x: pa.x, y: pa.y, size: PILL.av, r: 50, rot: 0}, {x: CREW_X[i], y: CREW_Y, size: i === 0 ? 236 : 200, r: 50, rot: 0});
    }
    return b;
  };
  const respOut = pr(frame, fps, T.respOut[0], T.respOut[1], EASE.inOut);

  // ----- notificação nasce do centro da rede (onde estava o Otávio)
  const bub = sp(frame, fps, T.contact, SPRING.ui);
  const notifR = mixR(bub, {x: CENTER.x, y: CENTER.y, w: 60, h: 60, r: 30}, NOTIF_R);
  const nOut = pr(frame, fps, T.notifOut[0], T.notifOut[1], EASE.inOut);
  const nst = (k: number) => sp(frame, fps, T.notif + 0.15 + k * 0.1 * (1 - 0.08 * k), SPRING.ui);
  const verGlow = pr(frame, fps, T.verFocus, T.verFocus + 0.2, EASE.out);
  const verTint = pr(frame, fps, T.verPress - 0.1, T.verPress, EASE.out) * (1 - pr(frame, fps, T.verPress + 0.2, T.verPress + 0.45, EASE.out));
  const flash = pr(frame, fps, T.contact, T.contact + 0.5, EASE.out);
  const ghost = sp(frame, fps, T.contact + 0.25, SPRING.soft) * (1 - nOut);

  // ----- mapa
  const mIn = sp(frame, fps, T.mapIn[0], SPRING.soft);
  const mOut = pr(frame, fps, T.mapOut[0], T.mapOut[1], EASE.inOut);
  const gd = sp(frame, fps, T.goldDrop, {damping: 13, stiffness: 120, mass: 1});
  const k = 0.8;
  const mapOff = {x: 450 - p(EVENT_PT.x) * k, y: 470 - p(EVENT_PT.y) * k};

  // ----- resposta
  const chipE = sp(frame, fps, T.eventChip, SPRING.ui);
  const btnIn = sp(frame, fps, T.crew + 0.3, SPRING.settle);
  const cardIn = sp(frame, fps, T.crew + 0.45, SPRING.ui);

  // selo de criador
  const oChipW = sp(frame, fps, T.chip + 0.12, SPRING.ui);
  const oChipOut = pr(frame, fps, T.detach2 - 0.02, T.detach2 + 0.18, EASE.out);
  const linesOut = pr(frame, fps, T.gather - 0.05, T.gather + 0.2, EASE.out);
  const showOrbit = sec >= T.detach2 && sec < T.gather + 0.3;

  return (
    <>
      {sec >= T.chip + 0.1 && sec < T.detach2 + 0.2 ? <ChipBody name={PEOPLE.otavio.name} role={PEOPLE.otavio.role} accent={PEOPLE.otavio.accent} w={oChipW} textAt={T.chip + 0.3} out={oChipOut} /> : null}

      {/* 06 — rede: Otávio no centro, linhas para cada convidado, um pulso percorre cada linha */}
      {showOrbit ? (
        <svg width={1080} height={1920} style={{position: 'absolute', inset: 0, opacity: 1 - linesOut}}>
          {FRIENDS.map((_, i) => {
            const fb = friendBox(i);
            const dx = fb.x - ob.x;
            const dy = fb.y - ob.y;
            const L = Math.hypot(dx, dy) || 1;
            const a0 = {x: ob.x + (dx / L) * (ob.size * 0.54), y: ob.y + (dy / L) * (ob.size * 0.54)};
            const a1 = {x: fb.x - (dx / L) * (fb.size * 0.56), y: fb.y - (dy / L) * (fb.size * 0.56)};
            const at = T.lines + i * 0.08 * (1 - 0.1 * i);
            const dr = pr(frame, fps, at, at + 0.4, EASE.inOut);
            const pt = pr(frame, fps, T.pulses + i * 0.09, T.pulses + i * 0.09 + 0.42, EASE.inOut);
            return (
              <g key={i}>
                <line x1={a0.x} y1={a0.y} x2={lerp(dr, a0.x, a1.x)} y2={lerp(dr, a0.y, a1.y)} stroke={C.cyan} strokeOpacity={0.85} strokeWidth={6} strokeLinecap="round" strokeDasharray="8 12" />
                {pt > 0 && pt < 1 ? <circle cx={lerp(pt, a0.x, a1.x)} cy={lerp(pt, a0.y, a1.y)} r={11} fill="#FFFFFF" stroke={C.cyan} strokeWidth={5} /> : null}
              </g>
            );
          })}
        </svg>
      ) : null}

      {/* 07 — notificação: o card real + dois cards atrás (o mesmo convite chegou a vários amigos) */}
      {sec >= T.contact && sec < T.notifOut[1] ? (
        <>
          {[2, 1].map((n) => (
            <Panel key={n} r={{...NOTIF_R, y: NOTIF_R.y - 120 * nOut - 30 * n * ghost}} s={(1 - 0.05 * n) * (1 - 0.08 * nOut)} z={0.25} opacity={ghost * (n === 1 ? 0.75 : 0.45)}>
              <div style={{position: 'absolute', left: 64, top: 44, width: 100, height: 100, borderRadius: 28, background: '#EEF3F6'}} />
            </Panel>
          ))}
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
      </>
      ) : null}

      {/* 08 — o mapa dos convidados como superfície própria */}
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

      {/* rótulos: Otávio · Criador e os nomes dos convidados */}
      {sec >= T.labels && sec < T.gather + 0.2 ? (
        <div style={{opacity: 1 - pr(frame, fps, T.gather - 0.15, T.gather + 0.1, EASE.out)}}>
          <NameChip x={ob.x} y={ob.y + AV_O / 2 + 24} name={PEOPLE.otavio.name} role={PEOPLE.otavio.role} accent={PEOPLE.otavio.accent} t={sp(frame, fps, T.labels, SPRING.ui)} />
          {FRIENDS.map((fr, i) => {
            const fb = friendBox(i);
            const t = sp(frame, fps, T.labels + 0.1 + i * 0.05, SPRING.ui);
            return (
              <div key={fr.name} style={{position: 'absolute', left: fb.x - 120, top: fb.y + fb.size / 2 + 14, width: 240, textAlign: 'center', opacity: Math.min(1, t * 2),
                transform: `translateY(${(1 - t) * 12}px)`, fontFamily: 'Inter', fontWeight: 600, fontSize: 28, color: C.graphite}}>{fr.name}</div>
            );
          })}
        </div>
      ) : null}

      {/* pílula do grupo (corpo) */}
      {sec >= T.gather + 0.2 && sec < T.mapOut[0] + 0.35 ? (
        <div style={{position: 'absolute', left: pillLeft, top: PILL.y - PILL.h / 2, width: pw, height: PILL.h, borderRadius: PILL.h / 2, background: '#FFFFFF',
          boxShadow: '0 16px 36px rgba(18,38,52,0.13), 0 2px 6px rgba(18,38,52,0.06)', opacity: Math.min(1, pillIn * 2) * (1 - pillOut), transformOrigin: '12% 50%',
          transform: `scaleX(${lerp(pillIn, 0.55, 1)})`}}>
          <div style={{position: 'absolute', left: 24 + PILL.av + 3 * PILL.step + 26, top: 0, height: PILL.h, display: 'flex', alignItems: 'center', gap: 12, whiteSpace: 'nowrap',
            fontFamily: 'Inter', fontWeight: 600, fontSize: 34, color: C.graphite, opacity: pillIn}}>
            <span style={{position: 'absolute', left: 0, opacity: 1 - swap, transform: `translateY(${-24 * swap}px)`}}>{pillText(0)}</span>
            <span style={{position: 'absolute', left: 0, display: 'flex', alignItems: 'center', gap: 12, opacity: swap, transform: `translateY(${24 * (1 - swap)}px)`}}>
              <Icon name="lock" size={32} color={TONE.goldText} stroke={2.2} />{pillText(1)}
            </span>
          </div>
        </div>
      ) : null}

      {/* 09 — resposta do grupo: contexto do evento */}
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

      {/* contagem real de respostas (vão · interesse) */}
      {sec >= T.crew + 0.4 && sec < T.respOut[1] ? (
        <div style={{position: 'absolute', left: 540 - 330, top: 1290, width: 660, height: 112, borderRadius: 56, background: '#FFFFFF', display: 'flex', alignItems: 'center',
          justifyContent: 'center', gap: 30, boxShadow: '0 16px 36px rgba(18,38,52,0.12)', opacity: Math.min(1, cardIn * 2) * (1 - respOut),
          transform: `translateY(${(1 - cardIn) * 24}px) scale(${lerp(cardIn, 0.92, 1)})`}}>
          <div style={{display: 'flex', alignItems: 'center', gap: 12, fontFamily: 'Inter', fontSize: 34, color: '#7A8A99'}}>
            <Icon name="users" size={36} color={TONE.cyanText} stroke={2} />
            <AnimatedCounter initial={0} size={42} color={C.graphite}
              changes={RESP.filter((r) => r.st === 'vou').sort((a, b) => a.at - b.at).map((r, n) => ({at: r.at, to: n + 1, tone: TONE.cyanText, emph: 1.4}))} />
            vão
          </div>
          <div style={{width: 2, height: 46, background: '#E3E9EF'}} />
          <div style={{display: 'flex', alignItems: 'center', gap: 12, fontFamily: 'Inter', fontSize: 34, color: '#7A8A99'}}>
            <Icon name="star" size={36} color={TONE.goldText} stroke={2} />
            <AnimatedCounter initial={0} size={42} color={C.graphite}
              changes={RESP.filter((r) => r.st === 'interesse').map((r) => ({at: r.at, to: 1, tone: TONE.goldText, emph: 1.4}))} />
            interesse
          </div>
        </div>
      ) : null}

      {/* Otávio */}
      {sec >= T.hookAvatars[0] && sec < T.otavioOut[1] ? (
        <Portrait src={PEOPLE.otavio.photo} b={ob} ring={sec < T.chip ? 7 : sec < T.detach2 ? 4 : 8} opacity={Math.min(1, hookIn * 2) * (1 - oOut)} blur={5 * oOut} />
      ) : null}
      {/* convidados (mesmos rostos do começo ao fim) */}
      {sec >= T.detach2 && sec < T.respOut[1] ? FRIENDS.map((fr, i) => {
        const b = friendBox(i);
        const arrive = pulse(f, T.pulses + i * 0.09 + 0.42, 0.5);
        const r = RESP.find((x) => x.who === i)!;
        const conf = sec >= T.mapOut[0] ? sp(frame, fps, r.at, SPRING.settle) : 0;
        const ring = pr(frame, fps, r.at, r.at + 0.7, EASE.out);
        const inPill = sec >= T.gather + 0.4 && sec < T.mapOut[0];
        const bob = sec >= T.mapOut[0] + 0.6 ? Math.sin(sec * 2 + i * 1.4) * 4 : 0;
        return (
          <React.Fragment key={fr.name}>
            {arrive > 0.01 && sec < T.gather ? (
              <div style={{position: 'absolute', left: b.x - b.size * 0.62, top: b.y - b.size * 0.62, width: b.size * 1.24, height: b.size * 1.24, borderRadius: '50%',
                border: `5px solid ${C.cyan}`, opacity: arrive, transform: `scale(${0.95 + 0.12 * arrive})`}} />
            ) : null}
            {conf > 0 && ring < 1 && r.st === 'vou' ? (
              <div style={{position: 'absolute', left: b.x - b.size * 0.6, top: b.y - b.size * 0.6, width: b.size * 1.2, height: b.size * 1.2, borderRadius: '50%',
                border: `5px solid ${C.cyan}`, transform: `scale(${0.9 + 0.25 * ring})`, opacity: 0.8 * (1 - ring)}} />
            ) : null}
            <Face p={fr} ring={inPill ? 4 : 7} opacity={1 - respOut} b={{...b, y: b.y + bob, size: b.size * (1 + 0.04 * arrive) * (1 - 0.06 * respOut)}} />
            {conf > 0 ? <StateBadge x={b.x + b.size * 0.36} y={b.y + bob + b.size * 0.36} size={i === 0 ? 70 : 62} st={r.st} t={conf * (1 - respOut)} /> : null}
          </React.Fragment>
        );
      }) : null}
      {/* botão real de participação (Marina: Visto → Vou) */}
      {sec >= T.crew + 0.3 && sec < T.respOut[1] ? (
        <div style={{position: 'absolute', left: 261, top: 1095, width: p(160), height: p(60), transformOrigin: '100% 0%',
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
  const crew: (Friend | {photo: string})[] = [FRIENDS[1], FRIENDS[0], {photo: PEOPLE.otavio.photo}, FRIENDS[2], FRIENDS[3]];
  return (
    <>
      {crew.map((who, i) => {
        const order = [2, 1, 3, 0, 4][i];
        const t = sp(frame, fps, L0 + 0.28 + order * 0.05 * (1 - 0.1 * order), SPRING.settle);
        // a galera em volta do ícone (sem cobrir a marca)
        const ang = ([200, 160, 270, -20, 20][i] * Math.PI) / 180;
        const cx = W / 2 + Math.cos(ang) * 312;
        const cy = ICON_TOP + ICON / 2 + Math.sin(ang) * 292;
        const bob = Math.sin(sec * 1.8 + i * 1.3) * 4;
        return <Face key={i} p={who} ring={6} opacity={Math.min(1, t * 2)}
          b={{x: cx + (1 - t) * Math.cos(ang) * -40, y: cy + bob + (1 - t) * Math.sin(ang) * -40, size: (i === 2 ? 120 : 108) * lerp(t, 0.8, 1), r: 50, rot: 0}} />;
      })}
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

export const EpisodeV3: React.FC<{guides: boolean}> = ({guides}) => {
  const f = useF();
  const {sec} = f;
  const topo = keyed(sec, TOPO_KEYS);
  const scrim = keyed(sec, SCRIM_KEYS).o;
  return (
    <FontGate>
      <AbsoluteFill>
        <Paper />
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
        {guides ? <SafeOverlay label="EP02 v3" /> : null}
      </AbsoluteFill>
    </FontGate>
  );
};
