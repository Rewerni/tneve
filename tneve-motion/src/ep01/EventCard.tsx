import React, {createContext, useContext} from 'react';
import {Img, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {AnimatedCounter, counterGlow} from '../campaign/Counter';
import {Icon, IconName} from '../campaign/Icons';
import {EASE, mixHex, pr, wobble} from '../campaign/motion';
import {TONE} from '../campaign/palette';
import {C} from '../theme/tokens';
import {CounterChange} from '../campaign/Counter';
import {COUNTERS, EVENT, ROW_LIFTS, STATE_CHANGES, U} from './data';
import {ParticipationButton, StateChange} from './ParticipationButton';

/** Configuração do card — permite reutilizar o mesmo componente em outros episódios. */
export type CardCfg = {
  event: {title: string; cover?: string; coverFocusY?: number; tag: string; start: string; end: string; venue: string;
    venueInitial?: string; venueIcon?: 'pin'; address: string; creator: string; creatorPhoto?: string};
  counters: Record<'vao' | 'interesse' | 'visto', {initial: number; changes: CounterChange[]}>;
  rowLifts: [number, number][];
  changes: StateChange[];
  coverNode?: React.ReactNode; // capa gráfica (quando não há foto)
};
const DEFAULT_CFG: CardCfg = {event: EVENT, counters: COUNTERS, rowLifts: ROW_LIFTS, changes: STATE_CHANGES};
const CardCtx = createContext<CardCfg>(DEFAULT_CFG);

const p = (v: number) => v * U;
export const CARD = {w: 374, h: 532, cover: 243, r: 18};

const Divider: React.FC<{y: number}> = ({y}) => (
  <div style={{position: 'absolute', left: p(22), right: p(22), top: p(y), height: Math.max(1, p(0.6)), background: TONE.line}} />
);

const Pill: React.FC<{x: number; w: number; text: string; fill: string; stroke: string; ink: string}> = ({x, w, text, fill, stroke, ink}) => (
  <div style={{position: 'absolute', left: p(x), top: p(337), width: p(w), height: p(31), borderRadius: p(16), background: fill,
    boxShadow: `inset 0 0 0 ${p(1.2)}px ${stroke}`, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: `0 ${p(6)}px`, boxSizing: 'border-box'}}>
    <span style={{fontFamily: 'Inter', fontWeight: 600, fontSize: p(13), color: ink, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis'}}>{text}</span>
  </div>
);

const CounterGroup: React.FC<{x0: number; x1: number; icon: IconName; k: keyof CardCfg['counters']; label: string}> = ({x0, x1, icon, k, label}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const {counters: COUNTERS} = useContext(CardCtx);
  const g = counterGlow(frame / fps, COUNTERS[k].changes);
  return (
    <div style={{position: 'absolute', left: p(x0), width: p(x1 - x0), top: p(376), height: p(38), display: 'flex', alignItems: 'center', justifyContent: 'center', gap: p(6)}}>
      <Icon name={icon} size={p(17)} color={mixHex('#6F8FAE', g.tone, g.k)} stroke={2} />
      <AnimatedCounter initial={COUNTERS[k].initial} changes={COUNTERS[k].changes} size={p(18)} color={C.graphite} />
      <span style={{fontFamily: 'Inter', fontWeight: 400, fontSize: p(15), color: mixHex(TONE.muted, g.tone, g.k * 0.6)}}>{label}</span>
    </div>
  );
};

/** Card de detalhes do evento, reconstruído em camadas independentes (a partir das capturas reais). */
export const EventCard: React.FC<{cfg?: CardCfg}> = ({cfg = DEFAULT_CFG}) => (
  <CardCtx.Provider value={cfg}>
    <EventCardInner />
  </CardCtx.Provider>
);

const EventCardInner: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const sec = frame / fps;
  const cfg = useContext(CardCtx);
  const EVENT = cfg.event;
  const ROW_LIFTS = cfg.rowLifts;

  // linha de contadores emerge do card durante as mudanças
  let lift = 0;
  for (const [a, b] of ROW_LIFTS) lift = Math.max(lift, pr(frame, fps, a, a + 0.28, EASE.out) * (1 - pr(frame, fps, b - 0.35, b, EASE.inOut)));

  const zoom = 1.04 + 0.07 * Math.min(1, sec / 18);
  const coverImg = p(CARD.w);
  const coverTop = -(coverImg - p(CARD.cover)) * (EVENT.coverFocusY ?? 0.5);

  return (
    <div style={{position: 'absolute', inset: 0, borderRadius: p(CARD.r), background: '#FFFFFF', boxShadow: `inset 0 0 0 ${p(0.6)}px #E6ECF1`}}>
      {/* capa: foto oficial, recorte proporcional + slow zoom/parallax */}
      <div style={{position: 'absolute', left: 0, top: 0, width: p(CARD.w), height: p(CARD.cover), overflow: 'hidden', borderRadius: `${p(CARD.r)}px ${p(CARD.r)}px 0 0`}}>
        {cfg.coverNode ?? (EVENT.cover ? <Img src={staticFile(EVENT.cover)} style={{position: 'absolute', left: 0, top: coverTop, width: coverImg, height: coverImg,
          transformOrigin: '50% 62%', transform: `translate(${wobble(sec, 2, p(1.5), 0.5)}px, ${wobble(sec, 5, p(1), 0.5)}px) scale(${zoom})`}} /> : null)}
        <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(10,16,22,0.18) 0%, rgba(10,16,22,0) 26%, rgba(10,16,22,0) 46%, rgba(10,16,22,0.68) 100%)'}} />
        <div style={{position: 'absolute', left: p(13), top: p(14), height: p(29), padding: `0 ${p(12)}px`, borderRadius: p(15), background: 'rgba(255,255,255,0.9)',
          display: 'flex', alignItems: 'center', fontFamily: 'Inter', fontWeight: 600, fontSize: p(12.5), letterSpacing: '0.06em', color: C.graphite}}>{EVENT.tag}</div>
        <div style={{position: 'absolute', left: p(14), right: p(14), bottom: p(16), fontFamily: 'Inter', fontWeight: 700, fontSize: p(22), lineHeight: 1.12,
          color: '#FFFFFF', letterSpacing: '-0.015em', textShadow: `0 ${p(1)}px ${p(8)}px rgba(0,0,0,0.25)`}}>{EVENT.title}</div>
      </div>
      <ParticipationButton changes={cfg.changes} />

      {/* datas */}
      <div style={{position: 'absolute', left: p(22), top: p(281 - 9), display: 'flex', alignItems: 'center', gap: p(6)}}>
        <Icon name="play" size={p(15)} color={C.cyan} stroke={2} />
        <span style={{fontFamily: 'Inter', fontWeight: 600, fontSize: p(14), color: C.graphite, whiteSpace: 'nowrap'}}>{EVENT.start}</span>
      </div>
      <div style={{position: 'absolute', left: p(170), top: p(281 - 9), display: 'flex', alignItems: 'center', gap: p(6)}}>
        <Icon name="flag" size={p(15)} color={C.cyan} stroke={2} />
        <span style={{fontFamily: 'Inter', fontWeight: 600, fontSize: p(14), color: C.graphite, whiteSpace: 'nowrap'}}>{EVENT.end}</span>
      </div>
      <div style={{position: 'absolute', left: p(320), top: p(265), width: p(32), height: p(32), borderRadius: '50%', boxShadow: `inset 0 0 0 ${p(0.8)}px #DCE3EA`,
        display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
        <Icon name="info" size={p(16)} color={C.cyan} stroke={2} />
      </div>
      <Divider y={311} />

      {/* evento existe? / começou? */}
      <div style={{position: 'absolute', left: p(22), width: p(156), top: p(318), textAlign: 'center', fontFamily: 'Inter', fontWeight: 500, fontSize: p(10.5), color: '#5BA6BB'}}>Evento existe?</div>
      <div style={{position: 'absolute', left: p(195), width: p(157), top: p(318), textAlign: 'center', fontFamily: 'Inter', fontWeight: 500, fontSize: p(10.5), color: '#5BA6BB'}}>Evento começou?</div>
      <Pill x={22} w={76} text="0 Existe" fill="#D6F1F6" stroke="#6CC3D6" ink="#217A90" />
      <Pill x={102} w={76.5} text="0 Não existe" fill="#FBE1E8" stroke={C.rose} ink="#BF4E6E" />
      <div style={{position: 'absolute', left: p(186.5), top: p(330), width: Math.max(1, p(0.6)), height: p(40), background: TONE.line}} />
      <Pill x={195} w={77} text="0 Começou" fill="#FCEDC9" stroke={C.gold} ink="#946F1C" />
      <Pill x={275.5} w={76.5} text="0 Não começou" fill="#DAE7F1" stroke="#7E9EBE" ink="#34597C" />
      <Divider y={376} />

      {/* contadores reais: vão · interesse · visto */}
      <div style={{position: 'absolute', left: p(16), width: p(342), top: p(376), height: p(38), transformOrigin: '50% 50%',
        transform: `translateY(${-p(12) * lift}px) scale(${1 + 0.25 * lift})`, borderRadius: p(14),
        background: `rgba(255,255,255,${lift})`, boxShadow: `0 ${p(10) * lift}px ${p(26) * lift}px rgba(18,38,52,${0.18 * lift}), 0 ${p(1) * lift}px ${p(4) * lift}px rgba(18,38,52,${0.08 * lift})`}}>
        <div style={{position: 'absolute', left: -p(16), top: -p(376), width: p(CARD.w), height: p(CARD.h)}}>
          <CounterGroup x0={22} x1={131.6} icon="users" k="vao" label="vão" />
          <div style={{position: 'absolute', left: p(131.6), top: p(385), width: Math.max(1, p(0.6)), height: p(20), background: TONE.line}} />
          <CounterGroup x0={131.6} x1={242} icon="star" k="interesse" label="interesse" />
          <div style={{position: 'absolute', left: p(242), top: p(385), width: Math.max(1, p(0.6)), height: p(20), background: TONE.line}} />
          <CounterGroup x0={242} x1={352} icon="eye" k="visto" label="visto" />
        </div>
      </div>
      <Divider y={414} />

      {/* local */}
      <div style={{position: 'absolute', left: p(21.5), top: p(424.5), width: p(31), height: p(31), borderRadius: '50%', background: C.petrol, color: '#FFF',
        display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'Inter', fontWeight: 600, fontSize: p(14),
        ...(EVENT.venueIcon === 'pin' ? {background: '#E8F1F5'} : {})}}>{EVENT.venueIcon === 'pin' ? <Icon name="pin" size={p(15)} color={C.petrol} stroke={2} /> : EVENT.venueInitial}</div>
      <div style={{position: 'absolute', left: p(61), top: p(422), fontFamily: 'Inter', fontWeight: 600, fontSize: p(17), color: '#1F3A4E'}}>{EVENT.venue}</div>
      <div style={{position: 'absolute', left: p(61), top: p(445), display: 'flex', alignItems: 'center', gap: p(5)}}>
        <Icon name="pin" size={p(13)} color={TONE.muted} stroke={2} />
        <span style={{fontFamily: 'Inter', fontWeight: 400, fontSize: p(13.5), color: TONE.muted}}>{EVENT.address}</span>
      </div>
      <div style={{position: 'absolute', left: p(336), top: p(432)}}><Icon name="chevronRight" size={p(16)} color={C.cyan} stroke={2.2} /></div>
      <Divider y={473.5} />

      {/* criador */}
      <div style={{position: 'absolute', left: p(21.5), top: p(483.5), width: p(27), height: p(27), borderRadius: '50%', background: C.petrol, color: '#FFF',
        display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'Inter', fontWeight: 600, fontSize: p(12), overflow: 'hidden'}}>
        {EVENT.creatorPhoto ? <Img src={staticFile(EVENT.creatorPhoto)} style={{width: '100%', height: '100%', objectFit: 'cover', display: 'block'}} /> : EVENT.creator.charAt(0).toUpperCase()}</div>
      <div style={{position: 'absolute', left: p(57), top: p(487), fontFamily: 'Inter', fontSize: p(13), color: TONE.muted, whiteSpace: 'nowrap'}}>
        Criado por <span style={{fontWeight: 700, fontSize: p(16), color: C.graphite}}>{EVENT.creator}</span>
      </div>
    </div>
  );
};
