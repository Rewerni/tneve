import React from 'react';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import {Icon} from '../campaign/Icons';
import {EASE, lerp, mixHex, pr, sp, SPRING, textWidth} from '../campaign/motion';
import {PState, STATE_CHANGES, STATES, U} from './data';

const p = (v: number) => v * U;
const H = 32;
const PAD = 12;
const ICON = 15;
const GAP = 6;
const FS = 14;

const widthOf = (s: PState) => PAD * 2 + ICON + GAP + textWidth(STATES[s].label, `500 ${p(FS)}px Inter`) / U;

/** Estado vigente num instante. */
export type StateChange = {at: number; to: PState};
export const stateAt = (sec: number, changes: StateChange[] = STATE_CHANGES, initial: PState = 'visto') => {
  let prev: PState = initial;
  let cur: PState = initial;
  let at = -Infinity;
  for (const c of changes) {
    if (sec >= c.at) {
      prev = cur;
      cur = c.to;
      at = c.at;
    }
  }
  return {prev, cur, at};
};

/** Quanto o botão está "emergindo" da interface (antecipa a mudança e assenta depois). */
export const buttonLift = (frame: number, fps: number, changes: StateChange[] = STATE_CHANGES) => {
  let L = 0;
  for (const c of changes) {
    L = Math.max(L, pr(frame, fps, c.at - 0.42, c.at - 0.1, EASE.out) * (1 - pr(frame, fps, c.at + 0.55, c.at + 0.95, EASE.inOut)));
  }
  return L;
};

const Content: React.FC<{s: PState; style: React.CSSProperties; iconStyle: React.CSSProperties}> = ({s, style, iconStyle}) => (
  <div style={{position: 'absolute', left: p(PAD), top: 0, height: p(H), display: 'flex', alignItems: 'center', gap: p(GAP), whiteSpace: 'nowrap', ...style}}>
    <div style={iconStyle}>
      <Icon name={STATES[s].icon} size={p(ICON)} color={STATES[s].fg} stroke={2} />
    </div>
    <span style={{fontFamily: 'Inter', fontWeight: 500, fontSize: p(FS), color: STATES[s].fg, letterSpacing: '-0.005em'}}>{STATES[s].label}</span>
  </div>
);

/**
 * Botão de participação. Morphing coordenado numa só família de tempo:
 * compressão (0,12 s) → largura por mola com overshoot discreto → cor (0,24 s)
 * → ícone gira/escala → texto troca por máscara. Ancorado à direita, como no app.
 */
export const ParticipationButton: React.FC<{changes?: StateChange[]; initial?: PState}> = ({changes = STATE_CHANGES, initial = 'visto'}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const sec = frame / fps;
  const {prev, cur, at} = stateAt(sec, changes, initial);
  const changed = at > -Infinity;

  const wT = changed ? sp(frame, fps, at, SPRING.settle) : 1;
  const width = changed ? lerp(wT, widthOf(prev), widthOf(cur)) : widthOf(cur);
  const colorT = changed ? pr(frame, fps, at, at + 0.16, EASE.out) : 1;
  const bg = changed ? mixHex(STATES[prev].bg, STATES[cur].bg, colorT) : STATES[cur].bg;
  const whiteness = (s: PState) => (STATES[s].bg === '#FFFFFF' ? 1 : 0);
  const border = changed ? lerp(colorT, whiteness(prev), whiteness(cur)) : whiteness(cur);

  // compressão antes da próxima mudança + liberação elástica
  const next = changes.find((c) => c.at > sec);
  const down = next ? pr(frame, fps, next.at - 0.12, next.at, EASE.out) : 0;
  const release = changed ? sp(frame, fps, at, SPRING.settle) : 1;
  const press = next && sec >= next.at - 0.12 ? 1 - 0.06 * down : 1 - 0.06 * (1 - release);
  const L = buttonLift(frame, fps, changes);

  const outT = changed ? pr(frame, fps, at, at + 0.16, EASE.out) : 1;
  const inT = changed ? sp(frame, fps, at + 0.05, SPRING.ui) : 1;

  return (
    <div style={{
      position: 'absolute', right: p(13), top: p(14), width: p(width), height: p(H), borderRadius: p(H / 2),
      background: bg, overflow: 'hidden', transformOrigin: '70% 50%',
      transform: `translateY(${-p(4) * L}px) scale(${press * (1 + 0.1 * L)})`,
      boxShadow: `0 ${p(2 + 9 * L)}px ${p(8 + 20 * L)}px rgba(18,38,52,${0.16 + 0.18 * L}), inset 0 0 0 ${p(0.75)}px rgba(28,62,82,${0.1 * border})`,
    }}>
      {changed && outT < 1 ? (
        <Content s={prev} style={{transform: `translateY(${-60 * outT}%)`, opacity: 1 - outT}}
          iconStyle={{transform: `scale(${1 - 0.4 * outT}) rotate(${-25 * outT}deg)`}} />
      ) : null}
      <Content s={cur} style={{transform: `translateY(${60 * (1 - inT)}%)`, opacity: Math.min(1, inT * 2)}}
        iconStyle={{transform: `scale(${0.6 + 0.4 * inT}) rotate(${25 * (1 - inT)}deg)`}} />
    </div>
  );
};
