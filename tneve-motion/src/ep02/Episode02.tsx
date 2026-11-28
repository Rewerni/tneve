import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {Icon} from '../campaign/Icons';
import {Headline, KWord} from '../campaign/Kinetic';
import {EASE, Key, keyed, lerp, pr, sp, SPRING, textWidth, wobble} from '../campaign/motion';
import {TONE} from '../campaign/palette';
import {SafeOverlay} from '../campaign/SafeOverlay';
import {ICON, ICON_TOP, Signature, signatureLogoAt} from '../campaign/Signature';
import {FontGate} from '../components/FontGate';
import {Grain, Paper} from '../components/Paper';
import {BRAND} from '../data/media';
import {CARD, EventCard} from '../ep01/EventCard';
import {C, FONT, MARGIN_X, W} from '../theme/tokens';
import {Cam, CAM_A, CAM_B, CARD_B, EVENT2, HEADLINES, MARINA_CARD, PATTERNS, PEOPLE, SCRIM, T, U} from './data';
import {
  BEZEL, DateFields, DetailsPage, FINAL_PAN, FORM, FormPage, FriendRow, HeaderBar, HomeBelow, INVITE, MapCanvas, MapChrome, MapPin, NameField,
  NOTIF_ITEM, NotifItem, NotifPanel, p, Phone2, SCREEN, SelectionCard, VisCard,
} from './ui';

// ---------------------------------------------------------------------------
// utilitários de tempo e câmera
// ---------------------------------------------------------------------------
type F = {frame: number; fps: number; sec: number};
const useF = (): F => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  return {frame, fps, sec: frame / fps};
};
/** Compressão no toque + liberação elástica (antecipação 120 ms). */
const press = ({frame, fps, sec}: F, at: number, depth = 0.06) =>
  sec < at ? 1 - depth * pr(frame, fps, at - 0.12, at, EASE.out) : 1 - depth * (1 - sp(frame, fps, at, SPRING.settle));
const camAt = (sec: number, keys: Key<Cam>[], liveFrom: number, liveTo: number): Cam => {
  const c = keyed(sec, keys);
  const live = sec > liveFrom && sec < liveTo ? 1 : 0.35;
  return {...c, sx: c.sx + wobble(sec, 1, 4 * live, 0.6), sy: c.sy + wobble(sec, 3, 5 * live, 0.5)};
};
const camA = (sec: number) => camAt(sec, CAM_A, 3.3, 16.3);
const camB = (sec: number) => camAt(sec, CAM_B, 20.0, 29.1);
const camPoint = (c: Cam, x: number, y: number) => ({x: c.sx + (x - c.ax) * c.pp, y: c.sy + (y - c.ay) * c.pp});
const worldTransform = (c: Cam) => {
  const s = c.pp / U;
  return `translate(540px,960px) rotate(${c.r}deg) translate(-540px,-960px) translate(${c.sx - c.ax * c.pp}px,${c.sy - c.ay * c.pp}px) scale(${s})`;
};
const cardShadow = (L: number) =>
  `0 ${p(1 + 16 * L)}px ${p(4 + 40 * L)}px rgba(18,38,52,${0.06 + 0.16 * L}), 0 ${p(0.5 + 3 * L)}px ${p(2 + 8 * L)}px rgba(18,38,52,${0.05 + 0.06 * L})`;

/** Componente que emerge da interface: mesmo desenho, em camada própria, com profundidade. */
const Floater: React.FC<{
  x: number; y: number; w: number; h: number; L: number; dx?: number; dy?: number; s?: number; rx?: number; rz?: number;
  pad?: number; radius?: number; extra?: number; opacity?: number; children: React.ReactNode;
}> = ({x, y, w, h, L, dx = 0, dy = 0, s = 1.25, rx = 0, rz = 0, pad = 12, radius = 20, extra = 1, opacity = 1, children}) => (
  <div style={{position: 'absolute', left: p(x), top: p(y), width: p(w), height: p(h), transformOrigin: '50% 50%', opacity,
    transform: `translate(${p(dx * L)}px, ${p(dy * L)}px) perspective(${p(1400)}px) rotateX(${rx * L}deg) rotateZ(${rz * L}deg) scale(${(1 + (s - 1) * L) * extra})`}}>
    <div style={{position: 'absolute', left: -p(pad), top: -p(pad), right: -p(pad), bottom: -p(pad), borderRadius: p(radius),
      background: `rgba(255,255,255,${Math.min(1, L * 3)})`, boxShadow: cardShadow(L)}} />
    {children}
  </div>
);

// ---------------------------------------------------------------------------
// Celular do Otávio (criador)
// ---------------------------------------------------------------------------
const TILT_A: Key<{rx: number; ry: number; rz: number}>[] = [
  {t: 0, v: {rx: 16, ry: -18, rz: 4}}, {t: T.phoneAIn[0], v: {rx: 16, ry: -18, rz: 4}},
  {t: T.phoneAIn[1], v: {rx: 6, ry: -8, rz: 1.5}}, {t: 3.65, v: {rx: 0, ry: 0, rz: 0}},
];
const TILT_B: Key<{rx: number; ry: number; rz: number}>[] = [
  {t: 0, v: {rx: 16, ry: 18, rz: -4}}, {t: T.phoneBIn[0], v: {rx: 16, ry: 18, rz: -4}},
  {t: T.phoneBIn[1], v: {rx: 6, ry: 8, rz: -1.5}}, {t: 20.0, v: {rx: 0, ry: 0, rz: 0}},
];

const Plate: React.FC<{color: string; side: 1 | -1; t: number; o: number}> = ({color, side, t, o}) => (
  <div style={{position: 'absolute', left: p(195 + 62 * side - 175), top: p(422 + 36 - 330), width: p(350), height: p(660), borderRadius: p(84), background: color,
    opacity: o, transformOrigin: '50% 50%', transform: `rotate(${9 * side * t}deg) scale(${0.9 + 0.1 * t})`}} />
);

const PhoneWorld: React.FC<{cam: Cam; tilt: {rx: number; ry: number; rz: number}; plate: React.ReactNode; rec: number; screen: React.ReactNode; floaters: React.ReactNode}> = ({
  cam, tilt, plate, rec, screen, floaters,
}) => (
  <div style={{position: 'absolute', left: 0, top: 0, transformOrigin: '0 0', transform: worldTransform(cam)}}>
    {plate}
    <div style={{position: 'absolute', left: -p(BEZEL), top: -p(BEZEL), width: p(SCREEN.w + BEZEL * 2), height: p(SCREEN.h + BEZEL * 2), perspective: p(1700),
      opacity: 1 - rec, transformOrigin: '50% 50%', transform: rec > 0 ? `translateY(${p(40) * rec}px) scale(${1 - 0.08 * rec})` : undefined,
      filter: rec > 0.01 ? `blur(${9 * rec}px)` : undefined}}>
      <div style={{position: 'absolute', inset: 0, transformStyle: 'preserve-3d', transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg) rotateZ(${tilt.rz}deg)`}}>
        <Phone2>{screen}</Phone2>
      </div>
    </div>
    {floaters}
  </div>
);

const typedAt = (sec: number) => {
  const text = EVENT2.title;
  let t = T.typeStart;
  let n = 0;
  const jitter = [0, 0.012, -0.008, 0.016, -0.004, 0.006, -0.01, 0.009];
  for (let i = 0; i < text.length; i++) {
    t += 0.046 + jitter[i % jitter.length] + (text[i - 1] === ' ' ? 0.035 : 0);
    if (sec >= t) n = i + 1;
  }
  return {text: text.slice(0, n), done: n === text.length, lastAt: t};
};

const OtavioPhone: React.FC = () => {
  const f = useF();
  const {frame, fps, sec} = f;
  if (sec < T.phoneAIn[0] || sec > 17.0) return null;
  const cam = camA(sec);
  const tilt = keyed(sec, TILT_A);
  const plateT = sp(frame, fps, T.phoneAIn[0] + 0.2, SPRING.soft);
  const plateO = Math.min(1, Math.max(0, (1.8 - cam.pp) / 0.5)) * (1 - pr(frame, fps, T.detach, T.detach + 0.4, EASE.out));
  const rec = pr(frame, fps, T.detach + 0.1, T.detach + 0.6, EASE.out);

  // --- mapa + seleção de ponto
  const sel = pr(frame, fps, T.select, T.select + 0.42, EASE.drawer);
  const pan = pr(frame, fps, T.mapPan[0], T.mapPan[1], EASE.inOut);
  const drop = sp(frame, fps, T.pinDrop, SPRING.settle);
  const fabGlow = pr(frame, fps, 3.42, 3.68, EASE.out) * (1 - pr(frame, fps, 4.0, 4.3, EASE.out));
  const fabScale = (1 + 0.1 * pr(frame, fps, 3.42, 3.68, EASE.out) * (1 - pr(frame, fps, 3.72, 3.85, EASE.out))) * press(f, T.fabPress, 0.1);
  const confirmGlow = pr(frame, fps, 4.85, 5.05, EASE.out) * (1 - pr(frame, fps, 5.25, 5.4, EASE.out));
  // --- formulário
  const scroll = lerp(pr(frame, fps, T.scrollDate[0], T.scrollDate[1], EASE.inOut), 0, 300) + lerp(pr(frame, fps, T.scrollVis[0], T.scrollVis[1], EASE.inOut), 0, 520);
  const typed = typedAt(sec);
  const nameL = sp(frame, fps, T.nameLift, SPRING.soft) * (1 - pr(frame, fps, T.nameReturn[0], T.nameReturn[1], EASE.inOut));
  const focus = pr(frame, fps, T.nameLift + 0.15, T.nameLift + 0.4, EASE.out) * (1 - pr(frame, fps, T.nameReturn[0], T.nameReturn[0] + 0.2, EASE.out));
  const typing = sec >= T.typeStart && sec < typed.lastAt + 0.05;
  const caret = focus > 0.5 && (typing || Math.floor((sec - T.nameLift) / 0.5) % 2 === 0);
  const dateL = sp(frame, fps, T.dateLift, SPRING.soft) * (1 - pr(frame, fps, T.dateReturn[0], T.dateReturn[1], EASE.inOut));
  const dateReveal: [number, number] = [pr(frame, fps, T.dateLift + 0.32, T.dateLift + 0.56, EASE.out), pr(frame, fps, T.dateLift + 0.46, T.dateLift + 0.7, EASE.out)];
  const visL = sp(frame, fps, T.visLift, SPRING.soft) * (1 - pr(frame, fps, T.visReturn[0], T.visReturn[1], EASE.inOut));
  const visL2 = sp(frame, fps, T.visLift + 0.06, SPRING.soft) * (1 - pr(frame, fps, T.visReturn[0], T.visReturn[1], EASE.inOut));
  const selPriv = pr(frame, fps, T.privatePress + 0.04, T.privatePress + 0.42, EASE.inOut);
  const shackle = pr(frame, fps, T.privatePress, T.privatePress + 0.14, EASE.out) * (1 - pr(frame, fps, T.privatePress + 0.24, T.privatePress + 0.36, EASE.out));
  const checkDraw = pr(frame, fps, T.privatePress + 0.18, T.privatePress + 0.6, EASE.out);
  const privPress = press(f, T.privatePress, 0.035);
  const createGlow = pr(frame, fps, 11.6, 11.85, EASE.out) * (1 - pr(frame, fps, 12.0, 12.2, EASE.out));
  const formM = pr(frame, fps, T.formReveal[0], T.formReveal[1], EASE.inOut);
  const createE = pr(frame, fps, T.createExpand[0], T.createExpand[1], EASE.inOut);
  // --- convites
  const tab = sp(frame, fps, T.tabSwitch[0], SPRING.ui);
  const rowL = pr(frame, fps, T.rowLift, T.rowLift + 0.25, EASE.out) * (1 - pr(frame, fps, T.rowLand[0], T.rowLand[1], EASE.inOut));
  const rowDy = 194 * sp(frame, fps, T.rowMove[0], SPRING.ui);
  const invited = pr(frame, fps, 14.45, 14.8, EASE.out);
  const bump = pr(frame, fps, 13.75, 13.9, EASE.out) * (1 - pr(frame, fps, 13.95, 14.15, EASE.out));
  const move = pr(frame, fps, T.rowMove[0], T.rowMove[0] + 0.38, EASE.out);
  const landed = sec >= T.rowLand[1];

  const nameNode = <NameField text={typed.text} focus={focus} caret={caret} />;
  const dateNode = <DateFields reveal={dateReveal} />;
  const pubNode = <VisCard kind="publico" sel={1 - selPriv} />;
  const privNode = <VisCard kind="privado" sel={selPriv} shackle={shackle} checkDraw={checkDraw} />;

  const screen = (
    <>
      {sec < T.formReveal[1] + 0.05 ? (
        <>
          <div style={{position: 'absolute', inset: 0, background: '#F6F8FA'}} />
          <MapCanvas pan={{x: FINAL_PAN.x * pan, y: FINAL_PAN.y * pan}} pinsOpacity={1 - sel} />
          <MapChrome fabScale={fabScale} fabGlow={fabGlow} />
          {sec >= T.pinDrop ? (
            <>
              <div style={{position: 'absolute', left: p(195 - 11), top: p(352 - 3), width: p(22), height: p(7), borderRadius: '50%', background: 'rgba(40,50,60,0.35)',
                transform: `scale(${lerp(drop, 0.4, 1)})`, opacity: Math.min(1, drop * 2)}} />
              <div style={{position: 'absolute', left: p(195 - 14), top: p(352 - 36), transform: `translateY(${-p(70) * (1 - drop)}px)`, opacity: Math.min(1, drop * 3)}}>
                <MapPin color={C.gold} w={p(28)} />
              </div>
            </>
          ) : null}
          <HeaderBar />
          <HomeBelow y={600 + 280 * sel} />
          <SelectionCard y={lerp(sel, 860, 612)} confirmScale={press(f, T.confirmPress, 0.06)} confirmGlow={confirmGlow} />
        </>
      ) : null}
      {sec >= T.formReveal[0] && sec < T.detailsIn[1] + 0.05 ? (
        <div style={{position: 'absolute', inset: 0,
          clipPath: `inset(${p(lerp(formM, 700, 0))}px ${p(lerp(formM, 30, 0))}px ${p(lerp(formM, 104, 0))}px ${p(lerp(formM, 198, 0))}px round ${p(lerp(formM, 20, 49))}px)`}}>
          <FormPage scroll={scroll} name={nameNode} date={dateNode} publico={pubNode} privado={privNode}
            hide={{name: nameL > 0.002, date: dateL > 0.002, vis: Math.max(visL, visL2) > 0.002}} createScale={press(f, T.createPress, 0.06)} createGlow={createGlow} />
          <div style={{position: 'absolute', inset: 0, background: C.petrol, opacity: 1 - pr(frame, fps, T.formReveal[0] + 0.18, T.formReveal[1], EASE.out)}} />
        </div>
      ) : null}
      {sec >= T.createExpand[0] && sec < T.detailsIn[1] + 0.05 ? (
        <div style={{position: 'absolute', inset: 0, background: C.petrol,
          clipPath: `inset(${p(lerp(createE, 600, 0))}px ${p(lerp(createE, 16, 0))}px ${p(lerp(createE, 198, 0))}px ${p(lerp(createE, 200, 0))}px round ${p(lerp(createE, 23, 49))}px)`}} />
      ) : null}
      {sec >= T.detailsIn[0] ? (
        <div style={{position: 'absolute', inset: 0, opacity: pr(frame, fps, T.detailsIn[0], T.detailsIn[1], EASE.out)}}>
          <DetailsPage tab={tab} move={move} emptyOut={pr(frame, fps, T.rowMove[0], T.rowMove[0] + 0.2, EASE.out)} hideMarinaSuggestion={sec >= T.rowLift}
            countChanges={[{at: T.inviteCount, to: 1, tone: TONE.cyanText, emph: 1.45}]} countWord={pr(frame, fps, T.inviteCount, T.inviteCount + 0.25, EASE.out)}
            invitedRow={landed ? (
              <div style={{position: 'absolute', left: 0, top: p(INVITE.rowY + 194), width: p(SCREEN.w), height: p(INVITE.rowH)}}>
                <FriendRow person={PEOPLE.marina} invited={1} avatarScale={sec >= T.detach ? 0 : 1} />
              </div>
            ) : null} />
        </div>
      ) : null}
    </>
  );

  const floaters = (
    <>
      {nameL > 0.002 ? <Floater {...FORM.name} y={FORM.name.y - scroll} L={nameL} s={1.32} dy={-16} rx={-4}>{nameNode}</Floater> : null}
      {dateL > 0.002 ? <Floater {...FORM.date} y={FORM.date.y - scroll} L={dateL} s={1.26} dy={-8} rz={-1.2}>{dateNode}</Floater> : null}
      {visL > 0.002 ? (
        <Floater {...FORM.publico} y={FORM.publico.y - scroll} L={visL} s={1.2} dy={-24} pad={0} radius={16}
          extra={1 - 0.04 * selPriv} opacity={1 - 0.42 * selPriv}>{pubNode}</Floater>
      ) : null}
      {visL2 > 0.002 ? (
        <Floater {...FORM.privado} y={FORM.privado.y - scroll} L={visL2} s={1.24} dy={24} pad={0} radius={16} rx={lerp(selPriv, 0, -3)}
          extra={privPress * (1 + 0.04 * selPriv)}>{privNode}</Floater>
      ) : null}
      {sec >= T.rowLift && !landed ? (
        <Floater x={0} y={INVITE.rowY} w={SCREEN.w} h={INVITE.rowH} L={rowL} s={1.05} dy={rowDy / Math.max(rowL, 0.001)} pad={0} radius={16}>
          <FriendRow person={PEOPLE.marina} invited={invited} press={press(f, T.invitePress, 0.08)} avatarScale={1 + 0.08 * bump} />
        </Floater>
      ) : null}
    </>
  );

  return (
    <PhoneWorld cam={cam} tilt={tilt} rec={rec}
      plate={<Plate color={C.rose} side={1} t={plateT} o={plateO} />}
      screen={screen} floaters={floaters} />
  );
};

// ---------------------------------------------------------------------------
// Celular da Marina (convidada)
// ---------------------------------------------------------------------------
const MarinaPhone: React.FC = () => {
  const f = useF();
  const {frame, fps, sec} = f;
  if (sec < T.phoneBIn[0] || sec > T.cardOut[1] + 0.1) return null;
  const cam = camB(sec);
  const tilt = keyed(sec, TILT_B);
  const plateT = sp(frame, fps, T.phoneBIn[0] + 0.2, SPRING.soft);
  const rec = pr(frame, fps, T.pinToCard[0] + 0.2, T.pinToCard[1] + 0.25, EASE.out);
  const plateO = Math.min(1, Math.max(0, (1.8 - cam.pp) / 0.5)) * (1 - rec);
  const t = sec - T.bell;
  const bellAngle = t > 0 && t < 0.9 ? 14 * Math.sin(2 * Math.PI * 5.5 * t) * Math.exp(-4.5 * t) : 0;
  const badge = sp(frame, fps, T.bell + 0.04, SPRING.settle);
  const open = pr(frame, fps, T.panelOpen[0], T.panelOpen[1], EASE.out) * (1 - pr(frame, fps, T.panelClose[0], T.panelClose[1], EASE.inOut));
  const itemL = sp(frame, fps, T.itemLift, SPRING.soft) * (1 - pr(frame, fps, T.itemReturn[0], T.itemReturn[1], EASE.inOut));
  const itemS = pr(frame, fps, T.panelOpen[0] + 0.1, T.panelOpen[0] + 1.0, EASE.linear);
  const verPress = press(f, T.verPress, 0.06);
  const verTint = pr(frame, fps, T.verPress - 0.1, T.verPress, EASE.out) * (1 - pr(frame, fps, T.verPress + 0.25, T.verPress + 0.5, EASE.out));
  const drop = sp(frame, fps, T.goldDrop, SPRING.settle);
  const showPin = sec >= T.goldDrop && sec < T.pinToCard[0] + 0.12;
  const m = pr(frame, fps, T.pinToCard[0], T.pinToCard[1], EASE.inOut);
  const out = pr(frame, fps, T.cardOut[0], T.cardOut[1], EASE.inOut);
  const cardL = sp(frame, fps, T.pinToCard[0] + 0.25, SPRING.soft) * (1 - out);

  const item = <NotifItem s={itemS} press={verPress} pressTint={verTint} />;
  const screen = (
    <>
      <div style={{position: 'absolute', inset: 0, background: '#F6F8FA'}} />
      <MapCanvas pan={FINAL_PAN} pinsOpacity={1} />
      <MapChrome />
      {showPin ? (
        <>
          {[0.3, 0.75].map((d) => {
            const r = pr(frame, fps, T.goldDrop + d, T.goldDrop + d + 0.9, EASE.out);
            return r > 0 && r < 1 ? (
              <div key={d} style={{position: 'absolute', left: p(195 - 40), top: p(352 - 40), width: p(80), height: p(80), borderRadius: '50%',
                border: `${p(2)}px solid ${C.gold}`, transform: `scale(${0.3 + 0.9 * r})`, opacity: 0.8 * (1 - r)}} />
            ) : null;
          })}
          <div style={{position: 'absolute', left: p(195 - 26), top: p(352 - 26), width: p(52), height: p(52), borderRadius: '50%',
            background: 'radial-gradient(closest-side, rgba(217,177,90,0.45), rgba(217,177,90,0))', opacity: drop}} />
          <div style={{position: 'absolute', left: p(195 - 11), top: p(352 - 3), width: p(22), height: p(7), borderRadius: '50%', background: 'rgba(40,50,60,0.35)',
            transform: `scale(${lerp(drop, 0.4, 1)})`, opacity: Math.min(1, drop * 2)}} />
          <div style={{position: 'absolute', left: p(195 - 16), top: p(352 - 41), transform: `translateY(${-p(80) * (1 - drop)}px)`, opacity: Math.min(1, drop * 3)}}>
            <MapPin color={C.gold} w={p(32)} />
          </div>
        </>
      ) : null}
      <HeaderBar bellAngle={bellAngle} badge={sec >= T.bell ? badge : 0} />
      <HomeBelow y={600} />
      {open > 0.001 ? <NotifPanel open={open} item={item} hideItem={itemL > 0.002} /> : null}
    </>
  );
  const coverNode = (
    <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(172deg, #F7E3B5 0%, #F1C48C 36%, #E7A07F 64%, #C98390 100%)'}}>
      <div style={{position: 'absolute', left: '58%', top: '30%', width: p(120), height: p(120), marginLeft: -p(60), borderRadius: '50%',
        background: 'radial-gradient(closest-side, rgba(255,246,222,0.95), rgba(255,236,200,0.35) 60%, rgba(255,236,200,0))'}} />
      <Img src={staticFile('ep02/pattern-pink.png')} style={{position: 'absolute', left: '-10%', top: '-35%', width: '120%', opacity: 0.35, mixBlendMode: 'soft-light'}} />
    </div>
  );
  const floaters = (
    <>
      {itemL > 0.002 ? (
        <Floater x={NOTIF_ITEM.x} y={NOTIF_ITEM.y} w={NOTIF_ITEM.w} h={NOTIF_ITEM.h} L={itemL} s={1.27} dy={8} pad={0} radius={18}>{item}</Floater>
      ) : null}
      {sec >= T.pinToCard[0] ? (
        <div style={{position: 'absolute', left: p(CARD_B.x), top: p(CARD_B.y), width: p(CARD.w), height: p(CARD.h), transformOrigin: '50% 50%',
          transform: `translateY(${p((330 - (CARD_B.y + CARD.h / 2)) * (1 - m)) + p(60) * out}px) scale(${lerp(m, 0.07, 1) * (1 - 0.04 * out)})`, opacity: 1 - out,
          borderRadius: lerp(m, p(300), p(CARD.r)), boxShadow: cardShadow(cardL), overflow: m < 1 ? 'hidden' : 'visible'}}>
          <div style={{position: 'absolute', inset: 0, opacity: pr(frame, fps, T.pinToCard[0] + 0.18, T.pinToCard[1], EASE.out)}}>
            <EventCard cfg={{...MARINA_CARD, coverNode}} />
          </div>
          <div style={{position: 'absolute', inset: 0, background: C.gold, opacity: 1 - pr(frame, fps, T.pinToCard[0] + 0.1, T.pinToCard[0] + 0.4, EASE.out)}} />
        </div>
      ) : null}
    </>
  );
  return <PhoneWorld cam={cam} tilt={tilt} rec={rec} plate={<Plate color={C.cyan} side={-1} t={plateT} o={plateO} />} screen={screen} floaters={floaters} />;
};

// ---------------------------------------------------------------------------
// HUD: personagens, selos de perspectiva, conexão
// ---------------------------------------------------------------------------
export const CHIP = {x: MARGIN_X, y: 262, h: 84, av: 64};
const chipAvatar = {x: CHIP.x + 10 + CHIP.av / 2, y: CHIP.y + CHIP.h / 2, size: CHIP.av};
const HOOK = {y: 700, otavio: {x: 190, y: 700}, marina: {x: 340, y: 700}, plus: {x: 490, y: 700}, size: 200};
const PORTRAIT = {otavio: {x: 320, y: 720, size: 380, rot: -4}, marina: {x: 720, y: 1230, size: 380, rot: 4}};

export type Box = {x: number; y: number; size: number; r: number; rot: number};
const mixBox = (t: number, a: Box, b: Box): Box => ({x: lerp(t, a.x, b.x), y: lerp(t, a.y, b.y), size: lerp(t, a.size, b.size), r: lerp(t, a.r, b.r), rot: lerp(t, a.rot, b.rot)});

export const Portrait: React.FC<{src: string; b: Box; opacity?: number; blur?: number; ring?: number; ringColor?: string}> = ({src, b, opacity = 1, blur = 0, ring = 6, ringColor = '#FFFFFF'}) => (
  <div style={{position: 'absolute', left: b.x - b.size / 2, top: b.y - b.size / 2, width: b.size, height: b.size, borderRadius: `${b.r}%`, overflow: 'hidden', opacity,
    transform: `rotate(${b.rot}deg)`, boxShadow: `0 0 0 ${ring}px ${ringColor}, 0 ${b.size * 0.08}px ${b.size * 0.2}px rgba(18,38,52,0.22)`, filter: blur ? `blur(${blur}px)` : undefined}}>
    <Img src={staticFile(src)} style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: '50% 38%', display: 'block'}} />
  </div>
);

/** Selo editorial de perspectiva (fora do app — não é seletor de conta). */
export const ChipBody: React.FC<{name: string; role: string; accent: string; w: number; textAt: number; out?: number}> = ({name, role, accent, w, textAt, out}) => {
  const nameW = textWidth(name, `600 32px Poppins`, -0.6);
  const roleW = textWidth(`· ${role}`, `500 26px Inter`);
  const full = 10 + CHIP.av + 16 + nameW + 10 + roleW + 30;
  return (
    <div style={{position: 'absolute', left: CHIP.x, top: CHIP.y, width: lerp(w, CHIP.h, full), height: CHIP.h, borderRadius: CHIP.h / 2, background: 'rgba(255,255,255,0.95)',
      boxShadow: '0 14px 34px rgba(18,38,52,0.12), 0 2px 6px rgba(18,38,52,0.06)', overflow: 'hidden', opacity: out !== undefined ? 1 - out : 1}}>
      <div style={{position: 'absolute', left: 10 + CHIP.av + 16, top: 22, whiteSpace: 'nowrap', display: 'flex', alignItems: 'baseline', gap: 10}}>
        <span style={{fontFamily: FONT.display, fontWeight: 600, fontSize: 32, color: C.graphite, letterSpacing: '-0.02em'}}><KWord text={name} at={textAt} /></span>
        <span style={{fontFamily: FONT.text, fontWeight: 500, fontSize: 26, color: accent}}><KWord text={`· ${role}`} at={textAt + 0.06} /></span>
      </div>
    </div>
  );
};

export const Label: React.FC<{x: number; y: number; align: 'left' | 'right'; name: string; role: string; accent: string; t: number}> = ({x, y, align, name, role, accent, t}) => (
  <div style={{position: 'absolute', top: y, ...(align === 'left' ? {left: x} : {right: W - x}), height: 64, padding: '0 26px', borderRadius: 32, background: 'rgba(255,255,255,0.96)',
    display: 'flex', alignItems: 'center', gap: 10, whiteSpace: 'nowrap', boxShadow: '0 12px 28px rgba(18,38,52,0.12)',
    opacity: Math.min(1, t * 2), transform: `translateY(${(1 - t) * 16}px) scale(${0.94 + 0.06 * t})`, transformOrigin: align === 'left' ? '0% 50%' : '100% 50%'}}>
    <span style={{fontFamily: FONT.display, fontWeight: 600, fontSize: 30, color: C.graphite, letterSpacing: '-0.02em'}}>{name}</span>
    <span style={{fontFamily: FONT.text, fontWeight: 500, fontSize: 25, color: accent}}>· {role}</span>
  </div>
);

const P0 = {x: 450, y: 830};
const P1 = {x: 760, y: 850};
const P2 = {x: 250, y: 1080};
const P3 = {x: 500, y: 1120};
const cubic = (t: number) => {
  const u = 1 - t;
  return {
    x: u * u * u * P0.x + 3 * u * u * t * P1.x + 3 * u * t * t * P2.x + t * t * t * P3.x,
    y: u * u * u * P0.y + 3 * u * u * t * P1.y + 3 * u * t * t * P2.y + t * t * t * P3.y,
  };
};

const Characters: React.FC = () => {
  const f = useF();
  const {frame, fps, sec} = f;

  // ----- Otávio
  const hookIn = sp(frame, fps, T.hookAvatars[0], SPRING.settle);
  const toChip = sp(frame, fps, T.chip, SPRING.soft);
  const toPortrait = sp(frame, fps, T.detach, SPRING.soft);
  const oOut = pr(frame, fps, T.otavioOut[0], T.otavioOut[1], EASE.inOut);
  const hookBox: Box = {x: HOOK.otavio.x, y: HOOK.otavio.y + (1 - hookIn) * 40, size: HOOK.size * lerp(hookIn, 0.82, 1), r: 50, rot: 0};
  const chipBox: Box = {x: chipAvatar.x, y: chipAvatar.y, size: chipAvatar.size, r: 50, rot: 0};
  const pO: Box = {...PORTRAIT.otavio, r: 26};
  let ob = mixBox(toChip, hookBox, chipBox);
  if (sec >= T.detach) ob = mixBox(toPortrait, chipBox, pO);
  if (oOut > 0) ob = {...ob, x: ob.x - 70 * oOut, size: ob.size * (1 - 0.18 * oOut)};
  const showO = sec >= T.hookAvatars[0] && sec < T.otavioOut[1];

  // ----- Marina
  const mHookIn = sp(frame, fps, T.hookAvatars[1], SPRING.settle);
  const mHookOut = pr(frame, fps, T.hookOut, T.hookOut + 0.22, EASE.out);
  const camAtDetach = camA(T.detach);
  const start = camPoint(camAtDetach, 16 + 22, INVITE.rowY + 194 + 11 + 22);
  const mStart: Box = {x: start.x, y: start.y, size: 44 * camAtDetach.pp, r: 50, rot: 0};
  const pM: Box = {...PORTRAIT.marina, r: 26};
  const mToP = sp(frame, fps, T.detach + 0.05, SPRING.soft);
  const mToChip = sp(frame, fps, T.toChip[0], SPRING.soft);
  const arrive = pr(frame, fps, T.arrive, T.arrive + 0.12, EASE.out) * (1 - pr(frame, fps, T.arrive + 0.14, T.arrive + 0.4, EASE.out));
  let mb = mixBox(mToP, mStart, pM);
  if (sec >= T.toChip[0]) mb = mixBox(mToChip, pM, chipBox);
  mb = {...mb, size: mb.size * (1 + 0.04 * arrive)};
  const mOut = pr(frame, fps, T.cardOut[0], T.cardOut[1], EASE.out);

  // ----- selos
  const oChipW = sp(frame, fps, T.chip + 0.12, SPRING.ui);
  const oChipOut = pr(frame, fps, T.detach - 0.02, T.detach + 0.18, EASE.out);
  const mChipW = sp(frame, fps, T.toChip[0] + 0.38, SPRING.ui);

  // ----- conexão
  const pathT = pr(frame, fps, T.path[0], T.path[1], EASE.inOut);
  const pathOut = pr(frame, fps, T.otavioOut[0], T.otavioOut[1], EASE.out);
  const tokT = pr(frame, fps, T.token[0], T.token[1], EASE.inOut);
  const tokIn = sp(frame, fps, T.token[0], SPRING.ui);
  let tok = cubic(tokT);
  const tokBellT = pr(frame, fps, T.tokenToBell[0], T.tokenToBell[1], EASE.inOut);
  if (sec >= T.tokenToBell[0]) {
    const bell = camPoint(camB(sec), 307, 78);
    tok = {x: lerp(tokBellT, P3.x, bell.x), y: lerp(tokBellT, P3.y, bell.y)};
  }
  const tokScale = lerp(tokIn, 0.7, 1) * lerp(tokBellT, 1, 0.22);
  const showTok = sec >= T.token[0] && sec < T.tokenToBell[1];
  const dTok = 0.001;
  const ahead = cubic(Math.min(1, tokT + dTok));
  const angle = sec < T.token[1] ? (Math.atan2(ahead.y - tok.y, ahead.x - tok.x) * 180) / Math.PI : 0;

  return (
    <>
      {/* gancho: o terceiro círculo representa "seus amigos" */}
      {sec < T.hookOut + 0.3 ? (() => {
        const t = sp(frame, fps, T.hookAvatars[2], SPRING.settle);
        return (
          <div style={{position: 'absolute', left: HOOK.plus.x - HOOK.size / 2, top: HOOK.plus.y - HOOK.size / 2 + (1 - t) * 40, width: HOOK.size, height: HOOK.size, borderRadius: '50%',
            border: `4px dashed ${C.cyan}`, boxSizing: 'border-box', background: 'rgba(255,255,255,0.7)', display: 'flex', alignItems: 'center', justifyContent: 'center',
            opacity: Math.min(1, t * 2) * (1 - mHookOut), transform: `scale(${lerp(t, 0.82, 1) * (1 - 0.1 * mHookOut)})`}}>
            <Icon name="plus" size={64} color={C.cyan} stroke={2.4} />
          </div>
        );
      })() : null}
      {sec >= T.hookAvatars[1] && sec < T.hookOut + 0.3 ? (
        <Portrait src={PEOPLE.marina.photo} ring={7} opacity={Math.min(1, mHookIn * 2) * (1 - mHookOut)}
          b={{x: HOOK.marina.x, y: HOOK.marina.y + (1 - mHookIn) * 40, size: HOOK.size * lerp(mHookIn, 0.82, 1) * (1 - 0.1 * mHookOut), r: 50, rot: 0}} />
      ) : null}

      {/* selo do Otávio (corpo) */}
      {sec >= T.chip + 0.1 && sec < T.detach + 0.2 ? <ChipBody name={PEOPLE.otavio.name} role={PEOPLE.otavio.role} accent={PEOPLE.otavio.accent} w={oChipW} textAt={T.chip + 0.3} out={oChipOut} /> : null}
      {/* selo da Marina (corpo) */}
      {sec >= T.toChip[0] + 0.35 && sec < T.cardOut[1] ? <ChipBody name={PEOPLE.marina.name} role={PEOPLE.marina.role} accent={PEOPLE.marina.accent} w={mChipW} textAt={T.toChip[0] + 0.55} out={mOut} /> : null}

      {/* trajetória do convite: rosa (Otávio) → ciano (Marina) */}
      {sec >= T.path[0] && sec < T.otavioOut[1] ? (
        <svg width={1080} height={1920} style={{position: 'absolute', inset: 0, opacity: 1 - pathOut}}>
          <defs>
            <linearGradient id="conn" gradientUnits="userSpaceOnUse" x1={P0.x} y1={P0.y} x2={P3.x} y2={P3.y}>
              <stop offset="0" stopColor={C.rose} /><stop offset="1" stopColor={C.cyan} />
            </linearGradient>
          </defs>
          <path d={`M${P0.x} ${P0.y} C${P1.x} ${P1.y} ${P2.x} ${P2.y} ${P3.x} ${P3.y}`} fill="none" stroke="url(#conn)" strokeWidth={7} strokeLinecap="round"
            pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - pathT} />
        </svg>
      ) : null}

      {showO ? <Portrait src={PEOPLE.otavio.photo} b={ob} ring={sec < T.detach ? (sec < T.chip ? 7 : 4) : 7} opacity={Math.min(1, hookIn * 2) * (1 - oOut)}
        blur={6 * oOut} /> : null}
      {sec >= T.detach && sec < T.cardOut[1] ? (
        <Portrait src={PEOPLE.marina.photo} b={mb} ring={sec >= T.toChip[0] && mToChip > 0.6 ? 4 : 7} opacity={1 - mOut} />
      ) : null}
      {sec >= T.arrive && sec < T.toChip[0] + 0.2 ? (
        <div style={{position: 'absolute', left: PORTRAIT.marina.x - 260, top: PORTRAIT.marina.y - 260, width: 520, height: 520, borderRadius: '30%',
          border: `4px solid ${C.cyan}`, transform: `rotate(4deg) scale(${0.8 + 0.3 * pr(frame, fps, T.arrive, T.arrive + 0.7, EASE.out)})`,
          opacity: 0.8 * (1 - pr(frame, fps, T.arrive, T.arrive + 0.7, EASE.out))}} />
      ) : null}

      {/* rótulos */}
      {sec >= T.labels && sec < T.otavioOut[1] ? (
        <div style={{opacity: 1 - oOut}}>
          <Label x={130} y={928} align="left" name={PEOPLE.otavio.name} role={PEOPLE.otavio.role} accent={PEOPLE.otavio.accent} t={sp(frame, fps, T.labels, SPRING.ui)} />
        </div>
      ) : null}
      {sec >= T.labels + 0.08 && sec < T.toChip[0] + 0.25 ? (
        <div style={{opacity: 1 - pr(frame, fps, T.toChip[0], T.toChip[0] + 0.2, EASE.out)}}>
          <Label x={910} y={962} align="right" name={PEOPLE.marina.name} role={PEOPLE.marina.role} accent={PEOPLE.marina.accent} t={sp(frame, fps, T.labels + 0.08, SPRING.ui)} />
        </div>
      ) : null}

      {/* o convite viaja e vira a notificação no app da Marina */}
      {showTok ? (
        <div style={{position: 'absolute', left: tok.x - 170, top: tok.y - 50, width: 340, height: 100, borderRadius: 26, background: '#FFFFFF',
          boxShadow: '0 18px 40px rgba(18,38,52,0.18), 0 3px 8px rgba(18,38,52,0.08)', display: 'flex', alignItems: 'center', gap: 18, padding: '0 22px', boxSizing: 'border-box',
          transform: `rotate(${angle * 0.08}deg) scale(${tokScale})`, opacity: Math.min(1, tokIn * 2) * (1 - pr(frame, fps, T.tokenToBell[1] - 0.12, T.tokenToBell[1], EASE.out))}}>
          <div style={{width: 58, height: 58, borderRadius: 16, background: '#E7F4F7', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0}}>
            <Icon name="calendar" size={30} color={C.petrol} stroke={2} />
          </div>
          <div style={{whiteSpace: 'nowrap'}}>
            <div style={{fontFamily: FONT.text, fontWeight: 700, fontSize: 24, color: C.graphite}}>Convite para evento</div>
            <div style={{fontFamily: FONT.text, fontWeight: 500, fontSize: 21, color: '#6E8296', marginTop: 2}}>{EVENT2.title}</div>
          </div>
        </div>
      ) : null}
    </>
  );
};

/** Chamada editorial ligada ao pino dourado (fora do app). */
const Callout: React.FC = () => {
  const {frame, fps, sec} = useF();
  if (sec < T.callout[0] || sec > T.callout[1] + 0.3) return null;
  const t = sp(frame, fps, T.callout[0], SPRING.ui);
  const o = 1 - pr(frame, fps, T.callout[1], T.callout[1] + 0.25, EASE.out);
  const pin = camPoint(camB(sec), 195, 340);
  const box = {x: 80, y: 1290};
  const lineT = pr(frame, fps, T.callout[0] + 0.05, T.callout[0] + 0.4, EASE.out);
  const ax = box.x + 150;
  return (
    <div style={{position: 'absolute', inset: 0, opacity: o}}>
      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
        <line x1={pin.x} y1={pin.y + 30} x2={lerp(lineT, pin.x, ax)} y2={lerp(lineT, pin.y + 30, box.y)} stroke={C.gold} strokeWidth={3} strokeLinecap="round" strokeDasharray="2 9" />
        <circle cx={pin.x} cy={pin.y + 30} r={6} fill={C.gold} opacity={lineT} />
      </svg>
      <div style={{position: 'absolute', left: box.x, top: box.y, padding: '20px 30px 20px 20px', borderRadius: 30, background: 'rgba(255,255,255,0.97)',
        display: 'flex', alignItems: 'center', gap: 20, boxShadow: '0 16px 36px rgba(18,38,52,0.14)', opacity: Math.min(1, t * 2),
        transform: `translateY(${(1 - t) * 20}px) scale(${0.95 + 0.05 * t})`, transformOrigin: '20% 0%'}}>
        <div style={{width: 64, height: 64, borderRadius: 20, background: '#FBF1DA', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
          <svg width={32} height={32} viewBox="0 0 24 24" fill="none" stroke={TONE.goldText} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
            <rect width="18" height="11" x="3" y="11" rx="2" /><path d="M7 11V7a5 5 0 0 1 10 0v4" />
          </svg>
        </div>
        <div style={{whiteSpace: 'nowrap'}}>
          <div style={{fontFamily: FONT.display, fontWeight: 600, fontSize: 30, color: C.graphite, letterSpacing: '-0.02em'}}>{EVENT2.title}</div>
          <div style={{fontFamily: FONT.text, fontWeight: 500, fontSize: 23, color: TONE.goldText, marginTop: 2}}>Evento privado · só para convidados</div>
        </div>
      </div>
    </div>
  );
};

/** Gancho tipográfico. */
const Hook: React.FC = () => {
  const {sec} = useF();
  if (sec > T.hookOut + 0.4) return null;
  const size = Math.min(230, Math.floor((880 / textWidth('galera?', '800 100px Poppins', -4)) * 100));
  return (
    <>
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

const Patterns: React.FC = () => {
  const {sec} = useF();
  const v = keyed(sec, PATTERNS);
  const img = (src: string, x: number, y: number, o: number, s: number, rot: number) => (o > 0.002 ? (
    <Img src={staticFile(src)} style={{position: 'absolute', left: x - 550 * s, top: y - 550 * s, width: 1100 * s, height: 1100 * s, opacity: o, transform: `rotate(${rot}deg)`}} />
  ) : null);
  return (
    <>
      {img('ep02/pattern-pink.png', v.px, v.py, v.po, v.ps, sec * 1.2)}
      {img('ep02/pattern-cyan.png', v.cx, v.cy, v.co, v.cs, -sec * 1.2)}
    </>
  );
};

/** Véu de papel no topo: título e selo sempre legíveis quando a câmera está perto. */
const Scrim: React.FC = () => {
  const {sec} = useF();
  const o = keyed(sec, SCRIM).o;
  return o > 0.002 ? (
    <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 760, opacity: o,
      background: 'linear-gradient(180deg, #F9FAFD 0%, #F9FAFD 77%, rgba(249,250,253,0) 100%)'}} />
  ) : null;
};

const SignatureAvatars: React.FC = () => {
  const {frame, fps, sec} = useF();
  const L0 = signatureLogoAt(T.signature, 0.85);
  if (sec < L0) return null;
  const a = (src: string, cx: number, at: number) => {
    const t = sp(frame, fps, at, SPRING.settle);
    return (
      <Portrait src={src} ring={7} opacity={Math.min(1, t * 2)} b={{x: cx, y: ICON_TOP + ICON - 34 + (1 - t) * 30, size: 128 * lerp(t, 0.85, 1), r: 50, rot: 0}} />
    );
  };
  return (
    <>
      {a(PEOPLE.otavio.photo, W / 2 - ICON / 2 + 18, L0 + 0.3)}
      {a(PEOPLE.marina.photo, W / 2 + ICON / 2 - 18, L0 + 0.37)}
    </>
  );
};

export const Episode02: React.FC<{guides: boolean}> = ({guides}) => {
  const {sec} = useF();
  return (
    <FontGate>
      <AbsoluteFill>
        <Paper />
        <Patterns />
        <MarinaPhone />
        <OtavioPhone />
        <Scrim />
        <Hook />
        {HEADLINES.map((h, i) => (sec >= h.at - 0.1 && sec <= h.out + 0.4 ? (
          <Headline key={i} lines={h.lines} at={h.at} out={h.out} x={MARGIN_X} y={372} color={C.graphite} />
        ) : null))}
        <Characters />
        <Callout />
        <Signature at={T.signature} tempo={0.85} bigSize={124} leadLater words={[{t: 'Seu evento.'}, {t: 'Sua galera.', color: TONE.cyanText}]}
          ctaPre="Baixe o" ctaAccent="TNEVE." url={BRAND.url} />
        <SignatureAvatars />
        <Grain opacity={0.045} />
        {guides ? <SafeOverlay label="EP02" /> : null}
      </AbsoluteFill>
    </FontGate>
  );
};
