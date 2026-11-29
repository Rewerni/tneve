import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {Icon} from '../campaign/Icons';
import {Headline} from '../campaign/Kinetic';
import {EASE, Key, keyed, lerp, mixHex, pr, sp, SPRING} from '../campaign/motion';
import {TONE} from '../campaign/palette';
import {SafeOverlay} from '../campaign/SafeOverlay';
import {Signature, signatureLogoAt} from '../campaign/Signature';
import {Topo} from '../campaign/Topo';
import {FontGate} from '../components/FontGate';
import {Grain, Paper} from '../components/Paper';
import {BRAND} from '../data/media';
import {ParticipationButton} from '../ep01/ParticipationButton';
import {Box, CHIP, ChipBody, Portrait} from '../ep02/Episode02';
import {Snow} from '../ep02/ui';
import {C, FONT, MARGIN_X} from '../theme/tokens';

// ============================================================================
// EP03 — Convide um amigo para um evento público.
// Linguagem nova: um "trilho" horizontal. A câmera desliza para o lado entre as
// cenas enquanto o título fica parado; um elemento de cada cena origina a próxima.
// Coordenadas de MUNDO no eixo x (tela = mundo − câmera).
// ============================================================================
export const EP03_DURATION = 18.2;
const ROSA = '#E0567F';
const PHOTO = 'ep01/samba-casa-mare.jpg';
const P = {
  matheus: {name: 'Matheus', role: 'Quem convida', photo: 'ep03/matheus.jpg', accent: TONE.goldText},
  poliana: {name: 'Poliana', role: 'Convidada', handle: 'poliana', photo: 'ep03/poliana.jpg', accent: TONE.cyanText},
};
const EVENT = {title: 'Samba na Orla', cat: 'MÚSICA · MACEIÓ', when: 'Sábado · 16h'};

const T = {
  h1: 0.2, h1Out: 3.25, cardIn: 0.3, chip: 0.9, btnFocus: 2.3, btnPress: 2.75, morph: 3.0,
  h2: 3.4, h2Out: 5.85, polIn: 3.35, invPress: 4.7, invDone: 4.78,
  detach: 6.05, h3: 6.5, h3Out: 8.5, labels: 6.65, antic: [7.0, 7.15] as const, appr: [7.15, 7.55] as const,
  path: [7.2, 7.65] as const, travel: [7.5, 7.95] as const, arrive: 7.95, retract: [8.05, 8.28] as const, bubble: 8.25,
  h4: 8.75, h4Out: 11.35, regroup: 8.7, bell: 8.95, verFocus: 10.85, verPress: 11.25,
  respond: 11.4, h5: 11.75, h5Out: 14.3, vou: 13.15, exit: [14.3, 14.75] as const, signature: 14.75,
};

const CAM: Key<{x: number}>[] = [
  {t: 0, v: {x: -900}}, {t: 1.15, v: {x: 0}, ease: EASE.drawer}, {t: 3.0, v: {x: 0}}, {t: 3.85, v: {x: 1080}},
  {t: 5.75, v: {x: 1105}}, {t: 6.55, v: {x: 2160}}, {t: 8.6, v: {x: 2160}}, {t: 11.4, v: {x: 2190}},
  {t: 12.2, v: {x: 3240}}, {t: 14.3, v: {x: 3260}}, {t: 15.0, v: {x: 3560}},
];

type F = {frame: number; fps: number; sec: number};
const useF = (): F => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  return {frame, fps, sec: frame / fps};
};
const camAt = (sec: number) => keyed(sec, CAM).x;
const press = ({frame, fps, sec}: F, at: number, depth = 0.06) =>
  sec < at ? 1 - depth * pr(frame, fps, at - 0.12, at, EASE.out) : 1 - depth * (1 - sp(frame, fps, at, SPRING.settle));
const pulse = (f: F, at: number, len = 0.55) => pr(f.frame, f.fps, at, at + 0.08, EASE.out) * (1 - pr(f.frame, f.fps, at + 0.08, at + len, EASE.out));
type R = {x: number; y: number; w: number; h: number; r: number};
const mixR = (t: number, a: R, b: R): R => ({x: lerp(t, a.x, b.x), y: lerp(t, a.y, b.y), w: lerp(t, a.w, b.w), h: lerp(t, a.h, b.h), r: lerp(t, a.r, b.r)});

/** Superfície flutuante (centro em coordenadas de TELA). Sombra responde à inclinação. */
const Panel: React.FC<{r: R; rx?: number; ry?: number; rz?: number; s?: number; z?: number; bg?: string; opacity?: number; clip?: boolean; children?: React.ReactNode}> = ({
  r, rx = 0, ry = 0, rz = 0, s = 1, z = 0.5, bg = '#FFFFFF', opacity = 1, clip = false, children,
}) => (
  <div style={{position: 'absolute', left: r.x - r.w / 2, top: r.y - r.h / 2, width: r.w, height: r.h, borderRadius: r.r, background: bg, opacity,
    overflow: clip ? 'hidden' : undefined, transform: `perspective(2400px) rotateX(${rx}deg) rotateY(${ry}deg) rotateZ(${rz}deg) scale(${s})`,
    boxShadow: `${-ry * 1.6}px ${22 + 34 * z + rx}px ${56 + 50 * z}px rgba(18,38,52,${0.09 + 0.13 * z}), 0 ${3 + 3 * z}px ${10 + 6 * z}px rgba(18,38,52,0.06)`}}>
    {children}
  </div>
);
const NameChip: React.FC<{x: number; y: number; name: string; role: string; accent: string; t: number; o: number}> = ({x, y, name, role, accent, t, o}) => (
  <div style={{position: 'absolute', left: x - 400, top: y, width: 800, display: 'flex', justifyContent: 'center', opacity: Math.min(1, t * 2) * o}}>
    <div style={{height: 62, padding: '0 26px', borderRadius: 31, background: 'rgba(255,255,255,0.96)', display: 'flex', alignItems: 'center', gap: 10, whiteSpace: 'nowrap',
      boxShadow: '0 12px 28px rgba(18,38,52,0.12)', transform: `translateY(${(1 - t) * 16}px) scale(${0.94 + 0.06 * t})`}}>
      <span style={{fontFamily: FONT.display, fontWeight: 600, fontSize: 30, color: C.graphite, letterSpacing: '-0.02em'}}>{name}</span>
      <span style={{fontFamily: FONT.text, fontWeight: 500, fontSize: 25, color: accent}}>· {role}</span>
    </div>
  </div>
);

// --- geometria do mundo ------------------------------------------------------
const CARD1: R = {x: 540, y: 1075, w: 880, h: 820, r: 52};
const BTN: R = {x: 540, y: CARD1.y - CARD1.h / 2 + 725, w: 800, h: 110, r: 55};
const PCARD: R = {x: 1620, y: 1000, w: 900, h: 250, r: 60};
const NOTIF: R = {x: 2700, y: 1200, w: 900, h: 440, r: 52};
const RESP: R = {x: 3780, y: 1190, w: 860, h: 500, r: 52};
const AV3 = 290;
const Y3 = 740;

/** Posições dos dois retratos na cena da conexão (mundo). */
const pair = (f: F) => {
  const antic = pr(f.frame, f.fps, T.antic[0], T.antic[1], EASE.out);
  const appr = pr(f.frame, f.fps, T.appr[0], T.appr[1], EASE.inOut);
  return {mx: 2490 - 20 * antic + 55 * appr, px: 2910 + 20 * antic - 55 * appr};
};
const curve = (mx: number, px: number) => {
  const d = (AV3 / 2) * 0.707;
  const a0 = {x: mx + d, y: Y3 + d};
  const a3 = {x: px - d, y: Y3 + d};
  return {a0, a1: {x: a0.x + 40, y: a0.y + 150}, a2: {x: a3.x - 40, y: a3.y + 150}, a3};
};
const bez = (c: ReturnType<typeof curve>, t: number) => {
  const u = 1 - t;
  return {
    x: u * u * u * c.a0.x + 3 * u * u * t * c.a1.x + 3 * u * t * t * c.a2.x + t * t * t * c.a3.x,
    y: u * u * u * c.a0.y + 3 * u * u * t * c.a1.y + 3 * u * t * t * c.a2.y + t * t * t * c.a3.y,
  };
};

// ---------------------------------------------------------------------------
export const Episode03: React.FC<{guides: boolean}> = ({guides}) => {
  const f = useF();
  const {frame, fps, sec} = f;
  const cam = camAt(sec);
  const vel = (camAt(sec + 1 / 60) - cam) * 60;
  const lean = Math.max(-9, Math.min(9, vel / 260)); // inclinação pela velocidade da câmera
  const X = (wx: number) => wx - cam;
  const scr = (r: R): R => ({...r, x: X(r.x)});

  // ----- 01 · card do evento público
  const st = (k: number) => sp(frame, fps, T.cardIn + k * 0.08 * (1 - 0.1 * k), SPRING.ui);
  const par = Math.max(-90, Math.min(90, -cam * 0.08));
  const btnGlow = pr(frame, fps, T.btnFocus, T.btnFocus + 0.25, EASE.out) * (1 - pr(frame, fps, T.btnPress, T.btnPress + 0.2, EASE.out));
  const card1Press = 1 - 0.015 * pulse(f, T.btnPress, 0.5);

  // ----- 02 · botão vira o card da Poliana
  const m = sp(frame, fps, T.morph, SPRING.soft);
  const pc = mixR(m, BTN, PCARD);
  const pcBg = mixHex(C.petrol, '#FFFFFF', pr(frame, fps, T.morph + 0.05, T.morph + 0.3, EASE.out));
  const ps = (k: number) => sp(frame, fps, T.polIn + k * 0.07 * (1 - 0.1 * k), SPRING.ui);
  const inv = pr(frame, fps, T.invDone, T.invDone + 0.32, EASE.out);
  const doneBadge = sp(frame, fps, T.invDone + 0.12, SPRING.settle);
  const ring = pr(frame, fps, T.invPress + 0.06, T.invPress + 0.7, EASE.out);

  // ----- 03 · conexão
  const {mx, px} = pair(f);
  const cv = curve(mx, px);
  const lineT = pr(frame, fps, T.path[0], T.path[1], EASE.inOut);
  const retract = pr(frame, fps, T.retract[0], T.retract[1], EASE.inOut);
  const travel = pr(frame, fps, T.travel[0], T.travel[1], EASE.inOut);
  const mid = bez(curve(2490 + 35, 2910 - 35), 0.5);
  const bub = sp(frame, fps, T.bubble, SPRING.ui);

  // ----- 04/05 · notificação → card de resposta (mesmo container)
  const resp = sp(frame, fps, T.respond, SPRING.soft);
  let nr = mixR(bub, {x: mid.x, y: mid.y, w: 44, h: 44, r: 22}, NOTIF);
  if (sec >= T.respond) nr = mixR(resp, NOTIF, RESP);
  const nOut = pr(frame, fps, T.respond, T.respond + 0.15, EASE.out);
  const nst = (k: number) => sp(frame, fps, T.bubble + 0.2 + k * 0.1 * (1 - 0.08 * k), SPRING.ui);
  const rst = (k: number) => sp(frame, fps, 11.85 + k * 0.08 * (1 - 0.1 * k), SPRING.ui);
  const verGlow = pr(frame, fps, T.verFocus, T.verFocus + 0.2, EASE.out) * (1 - pr(frame, fps, T.verPress, T.verPress + 0.25, EASE.out));
  const vouP = pulse(f, T.vou, 0.6);
  const exit = pr(frame, fps, T.exit[0], T.exit[1], EASE.inOut);

  // ----- retratos
  const mIn = sp(frame, fps, T.chip, SPRING.settle);
  const mBig = sp(frame, fps, T.detach, SPRING.soft);
  const mOut = pr(frame, fps, T.regroup, T.regroup + 0.5, EASE.inOut);
  const chipScreen = {x: CHIP.x + 10 + CHIP.av / 2, y: CHIP.y + CHIP.h / 2};
  let mb: Box = {x: chipScreen.x, y: chipScreen.y + (1 - mIn) * 20, size: CHIP.av * lerp(mIn, 0.7, 1), r: 50, rot: 0};
  if (sec >= T.detach) mb = {x: lerp(mBig, chipScreen.x, X(mx)), y: lerp(mBig, chipScreen.y, Y3), size: lerp(mBig, CHIP.av, AV3), r: 50, rot: -5 * mBig * (1 - pr(frame, fps, T.appr[0], T.appr[1], EASE.inOut))};
  if (mOut > 0) mb = {...mb, x: mb.x - 220 * mOut, size: mb.size * (1 - 0.3 * mOut)};

  const pLift = sp(frame, fps, T.detach + 0.05, SPRING.soft);
  const pRe = sp(frame, fps, T.regroup, SPRING.soft);
  const inCard = {x: PCARD.x - PCARD.w / 2 + 120, y: PCARD.y};
  let pw = {x: lerp(pLift, inCard.x, px), y: lerp(pLift, inCard.y, Y3), size: lerp(pLift, 150, AV3), rot: 5 * pLift * (1 - pr(frame, fps, T.appr[0], T.appr[1], EASE.inOut))};
  if (sec >= T.regroup) pw = {x: lerp(pRe, px, 2700), y: lerp(pRe, Y3, 760), size: lerp(pRe, AV3, 220), rot: 0};
  if (sec >= T.respond) pw = {x: lerp(resp, 2700, 3780), y: lerp(resp, 760, 740), size: lerp(resp, 220, 250), rot: 0};
  const arrive = pulse(f, T.arrive, 0.5);
  const bell = sp(frame, fps, T.bell, SPRING.settle) * (1 - pr(frame, fps, T.respond, T.respond + 0.2, EASE.out));
  const bt = sec - T.bell;
  const bellRot = bt > 0 && bt < 0.9 ? 16 * Math.sin(2 * Math.PI * 5 * bt) * Math.exp(-4.5 * bt) : 0;

  const topo = keyed(sec, [{t: 0, v: {cy: 1150, s: 0.95}}, {t: 14.6, v: {cy: 1150, s: 0.95}}, {t: 15.8, v: {cy: 690, s: 1}}]);

  return (
    <FontGate>
      <AbsoluteFill>
        <Paper />
        <Topo cx={540 + 150 * Math.sin((cam / 1080) * Math.PI)} cy={topo.cy} scale={topo.s} opacity={0.8} drawAt={0}
          ripples={[
            {at: 1.05, color: C.cyan}, {at: T.btnPress + 0.05}, {at: T.invPress + 0.05, color: C.cyan}, {at: T.arrive, color: C.cyan},
            {at: T.bubble + 0.05, color: C.gold}, {at: T.verPress + 0.05, color: C.cyan}, {at: T.vou + 0.05, color: C.cyan},
            {at: signatureLogoAt(T.signature, 0.85) + 0.1, color: C.cyan},
          ]} />

        {/* ===== 01 · o evento público ===== */}
        {sec < 4.3 ? (
          <Panel r={scr(CARD1)} ry={lean} z={0.55} s={card1Press}>
            <div style={{position: 'absolute', left: 40, top: 40, width: 800, height: 400, borderRadius: 36, overflow: 'hidden', opacity: Math.min(1, st(0) * 2)}}>
              <Img src={staticFile(PHOTO)} style={{position: 'absolute', left: -100 + par, top: -300, width: 1000, height: 1000, transform: `scale(${lerp(st(0), 1.1, 1.02)})`}} />
              <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(10,16,22,0.2), rgba(10,16,22,0) 35%)'}} />
              <div style={{position: 'absolute', left: 24, top: 24, height: 54, padding: '0 22px 0 16px', borderRadius: 27, background: 'rgba(255,255,255,0.94)',
                display: 'flex', alignItems: 'center', gap: 10, fontFamily: 'Inter', fontWeight: 600, fontSize: 26, color: C.graphite}}>
                <Icon name="globe" size={26} color={C.petrol} stroke={2} />Evento público
              </div>
            </div>
            <div style={{position: 'absolute', left: 40, top: 470, fontFamily: 'Inter', fontWeight: 700, fontSize: 24, letterSpacing: '0.14em', color: TONE.cyanText,
              opacity: Math.min(1, st(1) * 2), transform: `translateY(${(1 - st(1)) * 16}px)`}}>{EVENT.cat}</div>
            <div style={{position: 'absolute', left: 40, top: 505, fontFamily: 'Poppins', fontWeight: 700, fontSize: 64, color: C.petrol, letterSpacing: '-0.03em',
              opacity: Math.min(1, st(2) * 2), transform: `translateY(${(1 - st(2)) * 18}px)`}}>{EVENT.title}</div>
            <div style={{position: 'absolute', left: 40, top: 598, display: 'flex', alignItems: 'center', gap: 12, fontFamily: 'Inter', fontWeight: 500, fontSize: 32, color: '#5E7383',
              opacity: Math.min(1, st(3) * 2), transform: `translateY(${(1 - st(3)) * 18}px)`}}>
              <Icon name="calendar" size={30} color="#5E7383" stroke={2} />{EVENT.when}
            </div>
            {sec < T.morph ? (
              <div style={{position: 'absolute', left: 40, top: 670, width: 800, height: 110, borderRadius: 55, background: C.petrol, display: 'flex', alignItems: 'center',
                justifyContent: 'center', gap: 16, opacity: Math.min(1, st(4) * 2), transform: `scale(${lerp(st(4), 0.9, 1) * press(f, T.btnPress, 0.06)})`,
                boxShadow: `0 0 0 ${12 * btnGlow}px rgba(78,178,201,${0.25 * btnGlow}), 0 16px 30px -14px rgba(28,62,82,0.6)`}}>
                <Icon name="users" size={36} color="#FFFFFF" stroke={2.2} />
                <span style={{fontFamily: 'Poppins', fontWeight: 600, fontSize: 38, color: '#FFFFFF'}}>Convidar amigos</span>
              </div>
            ) : null}
          </Panel>
        ) : null}

        {/* ===== 02 · o botão vira o card da Poliana ===== */}
        {sec >= T.morph && sec < 7.2 ? (
          <>
            {ring > 0 && ring < 1 ? (
              <div style={{position: 'absolute', left: X(PCARD.x) - (PCARD.w / 2) * (1 + 0.12 * ring), top: PCARD.y - (PCARD.h / 2) * (1 + 0.5 * ring),
                width: PCARD.w * (1 + 0.12 * ring), height: PCARD.h * (1 + 0.5 * ring), borderRadius: 120, border: `4px solid ${C.cyan}`, opacity: 0.7 * (1 - ring)}} />
            ) : null}
            <Panel r={scr(pc)} bg={pcBg} z={0.55} ry={lean - 4 * pulse(f, T.invPress, 0.6)} s={press(f, T.invPress, 0.025)}>
              <div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 16,
                opacity: 1 - pr(frame, fps, T.morph, T.morph + 0.12, EASE.out)}}>
                <Icon name="users" size={36} color="#FFFFFF" stroke={2.2} />
                <span style={{fontFamily: 'Poppins', fontWeight: 600, fontSize: 38, color: '#FFFFFF', whiteSpace: 'nowrap'}}>Convidar amigos</span>
              </div>
              {sec >= T.polIn ? (
                <>
                  {sec < T.detach ? (
                    <div style={{position: 'absolute', left: 45, top: pc.h / 2 - 75, width: 150, height: 150, transform: `scale(${lerp(ps(0), 0.8, 1)})`, opacity: Math.min(1, ps(0) * 2)}}>
                      <Portrait src={P.poliana.photo} ring={0} b={{x: 75, y: 75, size: 150, r: 50, rot: 0}} />
                      <div style={{position: 'absolute', left: 104, top: 104, width: 50, height: 50, borderRadius: 25, background: C.cyan, display: 'flex', alignItems: 'center',
                        justifyContent: 'center', boxShadow: '0 0 0 5px #FFFFFF', transform: `scale(${doneBadge})`, opacity: Math.min(1, doneBadge * 2)}}>
                        <Icon name="check" size={30} color="#FFFFFF" stroke={2.4} />
                      </div>
                    </div>
                  ) : null}
                  <div style={{position: 'absolute', left: 225, top: pc.h / 2 - 66, fontFamily: 'Inter', fontWeight: 700, fontSize: 50, color: '#1F3A4E',
                    opacity: Math.min(1, ps(1) * 2), transform: `translateY(${(1 - ps(1)) * 16}px)`}}>{P.poliana.name}</div>
                  <div style={{position: 'absolute', left: 225, top: pc.h / 2 + 6, width: 390, height: 50, overflow: 'hidden', opacity: Math.min(1, ps(2) * 2)}}>
                    <div style={{position: 'absolute', left: 0, top: 0, display: 'flex', alignItems: 'center', gap: 6, transform: `translateY(${-inv * 110}%)`, opacity: 1 - inv}}>
                      <Snow size={30} color={C.lightBlue} /><span style={{fontFamily: 'Inter', fontSize: 36, color: C.lightBlue}}>{P.poliana.handle}</span>
                    </div>
                    <div style={{position: 'absolute', left: 0, top: 0, whiteSpace: 'nowrap', fontFamily: 'Inter', fontSize: 34, color: C.lightBlue, transform: `translateY(${(1 - inv) * 110}%)`, opacity: inv}}>
                      Convite enviado agora
                    </div>
                  </div>
                  <div style={{position: 'absolute', left: 625, top: pc.h / 2 - 43, width: 240, height: 86, transform: `scale(${press(f, T.invPress, 0.1) * lerp(ps(3), 0.85, 1)})`,
                    opacity: Math.min(1, ps(3) * 2)}}>
                    <div style={{position: 'absolute', inset: 0, borderRadius: 43, background: C.cyan, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10,
                      opacity: 1 - inv, boxShadow: `0 10px 24px rgba(78,178,201,${0.35 * (1 - inv)})`}}>
                      <Icon name="plus" size={34} color="#FFF" stroke={2.6} /><span style={{fontFamily: 'Inter', fontWeight: 700, fontSize: 34, color: '#FFF'}}>Convidar</span>
                    </div>
                    <div style={{position: 'absolute', inset: 0, borderRadius: 43, background: '#FFF', boxShadow: 'inset 0 0 0 3px #D5DDE5', display: 'flex', alignItems: 'center',
                      justifyContent: 'center', gap: 10, opacity: inv, transform: `scale(${0.92 + 0.08 * inv})`}}>
                      <Icon name="eyeOff" size={32} color="#7D97AE" stroke={2} /><span style={{fontFamily: 'Inter', fontWeight: 700, fontSize: 34, color: '#7D97AE'}}>Não visto</span>
                    </div>
                  </div>
                </>
              ) : null}
            </Panel>
          </>
        ) : null}

        {/* selo de perspectiva do Matheus */}
        {sec >= T.chip + 0.1 && sec < T.detach + 0.2 ? (
          <ChipBody name={P.matheus.name} role={P.matheus.role} accent={P.matheus.accent} w={sp(frame, fps, T.chip + 0.12, SPRING.ui)} textAt={T.chip + 0.3}
            out={pr(frame, fps, T.detach - 0.02, T.detach + 0.18, EASE.out)} />
        ) : null}

        {/* ===== 03 · conexão: a linha nasce entre os dois e vira a notificação ===== */}
        {sec >= T.path[0] && sec < T.retract[1] + 0.05 ? (() => {
          const L = 1 - retract;
          return (
            <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
              <defs>
                <linearGradient id="ep3conn" gradientUnits="userSpaceOnUse" x1={X(cv.a0.x)} y1={cv.a0.y} x2={X(cv.a3.x)} y2={cv.a3.y}>
                  <stop offset="0" stopColor={C.gold} /><stop offset="1" stopColor={C.cyan} />
                </linearGradient>
              </defs>
              <path d={`M${X(cv.a0.x)} ${cv.a0.y} C${X(cv.a1.x)} ${cv.a1.y} ${X(cv.a2.x)} ${cv.a2.y} ${X(cv.a3.x)} ${cv.a3.y}`} fill="none" stroke="url(#ep3conn)" strokeWidth={8}
                strokeLinecap="round" pathLength={1}
                strokeDasharray={retract > 0 ? `${L} 2` : '1 1'} strokeDashoffset={retract > 0 ? -(0.5 - L / 2) : 1 - lineT} />
              {travel > 0 && travel < 1 ? (() => {
                const q = bez(cv, travel);
                return <circle cx={X(q.x)} cy={q.y} r={13} fill="#FFFFFF" stroke={C.cyan} strokeWidth={5} />;
              })() : null}
            </svg>
          );
        })() : null}
        {sec >= T.labels && sec < 7.4 ? (
          <>
            <NameChip x={X(mx)} y={Y3 + AV3 / 2 + 24} name={P.matheus.name} role={P.matheus.role} accent={P.matheus.accent} t={sp(frame, fps, T.labels, SPRING.ui)}
              o={1 - pr(frame, fps, 7.1, 7.35, EASE.out)} />
            <NameChip x={X(px)} y={Y3 + AV3 / 2 + 24} name={P.poliana.name} role={P.poliana.role} accent={P.poliana.accent} t={sp(frame, fps, T.labels + 0.08, SPRING.ui)}
              o={1 - pr(frame, fps, 7.1, 7.35, EASE.out)} />
          </>
        ) : null}

        {/* ===== 04 · notificação → 05 · resposta (mesmo container) ===== */}
        {sec >= T.bubble && sec < T.exit[1] ? (
          <Panel r={scr({...nr, y: nr.y + 80 * exit})} z={0.6} rx={lerp(bub, 12, 0) + 3 * vouP} rz={lerp(bub, -3, 0) - 1.5 * vouP} ry={lean}
            s={(1 - 0.06 * exit) * (sec < T.respond ? press(f, T.verPress, 0.015) : 1)} opacity={1 - exit}>
            {nr.w > 620 && sec < T.respond + 0.2 ? (
              <div style={{position: 'absolute', inset: 0, opacity: 1 - nOut}}>
                <div style={{position: 'absolute', left: 30, top: 92, width: 14, height: 14, borderRadius: 7, background: C.cyan, transform: `scale(${nst(0)})`}} />
                <div style={{position: 'absolute', left: 60, top: 48, width: 104, height: 104, borderRadius: 30, background: '#E7F4F7', display: 'flex', alignItems: 'center', justifyContent: 'center',
                  opacity: Math.min(1, nst(0) * 2), transform: `scale(${lerp(nst(0), 0.7, 1)}) rotate(${(1 - nst(0)) * -12}deg)`}}>
                  <Icon name="calendar" size={52} color={C.petrol} stroke={2} />
                </div>
                <div style={{position: 'absolute', left: 196, top: 52, fontFamily: 'Inter', fontWeight: 700, fontSize: 42, color: C.graphite, opacity: Math.min(1, nst(1) * 2),
                  transform: `translateY(${(1 - nst(1)) * 18}px)`}}>Convite para evento</div>
                <div style={{position: 'absolute', right: 48, top: 60, fontFamily: 'Inter', fontSize: 30, color: '#8A96A3', opacity: Math.min(1, nst(1) * 2)}}>agora</div>
                <div style={{position: 'absolute', left: 196, top: 112, width: 650, fontFamily: 'Inter', fontSize: 34, lineHeight: 1.4, color: '#5E6A75', opacity: Math.min(1, nst(2) * 2),
                  transform: `translateY(${(1 - nst(2)) * 18}px)`}}>
                  <b style={{fontWeight: 600, color: C.graphite}}>{P.matheus.name}</b> convidou você para participar do evento <b style={{fontWeight: 600, color: C.graphite}}>{EVENT.title}</b>.
                </div>
                <div style={{position: 'absolute', left: 60, top: 304, width: 780, height: 100, opacity: Math.min(1, nst(3) * 2),
                  transform: `scale(${press(f, T.verPress, 0.05) * lerp(nst(3), 0.9, 1)})`}}>
                  <div style={{position: 'absolute', inset: 0, borderRadius: 50, background: mixHex('#E1F2F7', '#C7E7F0', verGlow),
                    boxShadow: `0 0 0 ${10 * verGlow}px rgba(78,178,201,${0.2 * verGlow})`, display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontFamily: 'Inter', fontWeight: 700, fontSize: 38, color: C.petrol}}>Ver convite</div>
                </div>
              </div>
            ) : null}
            {sec >= T.respond + 0.3 ? (
              <>
                <div style={{position: 'absolute', left: 40, top: 40, width: 240, height: 240, borderRadius: 36, overflow: 'hidden', opacity: Math.min(1, rst(0) * 2),
                  transform: `scale(${lerp(rst(0), 0.85, 1)})`}}>
                  <Img src={staticFile(PHOTO)} style={{position: 'absolute', left: -60 + Math.max(-40, Math.min(40, -(cam - 3240) * 0.06)), top: -40, width: 360, height: 360}} />
                </div>
                <div style={{position: 'absolute', left: 316, top: 58, fontFamily: 'Inter', fontWeight: 700, fontSize: 24, letterSpacing: '0.14em', color: TONE.cyanText,
                  opacity: Math.min(1, rst(1) * 2), transform: `translateY(${(1 - rst(1)) * 14}px)`}}>{EVENT.cat}</div>
                <div style={{position: 'absolute', left: 314, top: 92, fontFamily: 'Poppins', fontWeight: 700, fontSize: 54, color: C.petrol, letterSpacing: '-0.03em', whiteSpace: 'nowrap',
                  opacity: Math.min(1, rst(2) * 2), transform: `translateY(${(1 - rst(2)) * 14}px)`}}>{EVENT.title}</div>
                <div style={{position: 'absolute', left: 316, top: 176, display: 'flex', alignItems: 'center', gap: 10, fontFamily: 'Inter', fontWeight: 500, fontSize: 30, color: '#5E7383',
                  opacity: Math.min(1, rst(3) * 2)}}>
                  <Icon name="calendar" size={28} color="#5E7383" stroke={2} />{EVENT.when}
                </div>
                <div style={{position: 'absolute', left: 316, top: 226, display: 'flex', alignItems: 'center', gap: 10, fontFamily: 'Inter', fontWeight: 500, fontSize: 26, color: '#5E7383',
                  opacity: Math.min(1, rst(3) * 2)}}>
                  <Icon name="globe" size={26} color="#5E7383" stroke={2} />Evento público
                </div>
                <div style={{position: 'absolute', left: 40, right: 40, top: 316, height: 2, background: '#E9EEF2', opacity: rst(4)}} />
                <div style={{position: 'absolute', left: 40, top: 384, fontFamily: 'Inter', fontWeight: 600, fontSize: 32, color: C.graphite, opacity: Math.min(1, rst(4) * 2)}}>Sua resposta</div>
                <div style={{position: 'absolute', left: 379, top: 357, width: 480, height: 180, opacity: Math.min(1, rst(4) * 2),
                  transform: `scale(${lerp(rst(4), 0.88, 1)})`, transformOrigin: '90% 30%'}}>
                  <ParticipationButton changes={[{at: T.vou, to: 'vou'}]} />
                </div>
              </>
            ) : null}
          </Panel>
        ) : null}

        {/* retratos (por cima) */}
        {sec >= T.chip && sec < T.regroup + 0.5 ? (
          <Portrait src={P.matheus.photo} b={mb} ring={sec < T.detach ? 4 : 8} opacity={Math.min(1, mIn * 2) * (1 - mOut)} blur={6 * mOut} />
        ) : null}
        {sec >= T.detach && sec < T.exit[1] ? (
          <>
            {arrive > 0 ? (
              <div style={{position: 'absolute', left: X(pw.x) - pw.size * 0.62, top: pw.y - pw.size * 0.62, width: pw.size * 1.24, height: pw.size * 1.24, borderRadius: '50%',
                border: `5px solid ${C.cyan}`, transform: `scale(${0.92 + 0.2 * pr(frame, fps, T.arrive, T.arrive + 0.5, EASE.out)})`, opacity: arrive}} />
            ) : null}
            {sec >= T.vou && vouP > 0 ? (
              <div style={{position: 'absolute', left: X(pw.x) - pw.size * 0.62, top: pw.y - pw.size * 0.62, width: pw.size * 1.24, height: pw.size * 1.24, borderRadius: '50%',
                border: `5px solid ${C.cyan}`, transform: `scale(${0.92 + 0.25 * pr(frame, fps, T.vou, T.vou + 0.6, EASE.out)})`, opacity: vouP}} />
            ) : null}
            <Portrait src={P.poliana.photo} ring={8} opacity={1 - exit}
              b={{x: X(pw.x), y: pw.y - 60 * exit, size: pw.size * (1 + 0.04 * arrive) * (1 - 0.1 * exit), r: 50, rot: pw.rot}} />
            {bell > 0.01 ? (
              <div style={{position: 'absolute', left: X(pw.x) + pw.size * 0.33 - 34, top: pw.y + pw.size * 0.33 - 34, width: 68, height: 68, borderRadius: 34, background: C.cyan,
                display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 0 0 6px #FFFFFF, 0 10px 20px rgba(18,38,52,0.2)', transform: `scale(${bell})`}}>
                <div style={{transform: `rotate(${bellRot}deg)`, transformOrigin: '50% 10%'}}><Icon name="bell" size={34} color="#FFFFFF" stroke={2.2} /></div>
              </div>
            ) : null}
          </>
        ) : null}

        {/* títulos fixos: a câmera passa por baixo deles */}
        <Headline at={T.h1} out={T.h1Out} x={MARGIN_X} y={372} color={C.graphite}
          lines={[{size: 96, weight: 700, words: [{t: 'Achou'}, {t: 'um'}]}, {size: 96, weight: 700, words: [{t: 'rolê'}, {t: 'incrível?', color: ROSA}]}]} />
        <Headline at={T.h2} out={T.h2Out} x={MARGIN_X} y={372} color={C.graphite}
          lines={[{size: 96, weight: 700, words: [{t: 'Chame'}, {t: 'sua'}]}, {size: 96, weight: 700, words: [{t: 'galera.', color: ROSA}]}]} />
        <Headline at={T.h3} out={T.h3Out} x={MARGIN_X} y={372} color={C.graphite}
          lines={[{size: 96, weight: 700, words: [{t: 'Convite'}]}, {size: 96, weight: 700, words: [{t: 'enviado.', color: TONE.cyanText}]}]} />
        <Headline at={T.h4} out={T.h4Out} x={MARGIN_X} y={372} color={C.graphite}
          lines={[{size: 96, weight: 700, words: [{t: 'O'}, {t: 'convite'}]}, {size: 96, weight: 700, words: [{t: 'chegou!', color: ROSA}]}]} />
        <Headline at={T.h5} out={T.h5Out} x={MARGIN_X} y={330} color={C.graphite}
          lines={[{size: 150, weight: 800, words: [{t: 'Bora?', color: C.petrol}]}]} />

        <Signature at={T.signature} tempo={0.85} bigSize={100} leadLater words={[{t: 'Achou o rolê?'}, {t: 'Chama a galera.', color: ROSA}]}
          ctaPre="Baixe o" ctaAccent="app." url={BRAND.url} />
        <Grain opacity={0.045} />
        {guides ? <SafeOverlay label="EP03" /> : null}
      </AbsoluteFill>
    </FontGate>
  );
};
