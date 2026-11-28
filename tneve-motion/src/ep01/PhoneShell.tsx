import React from 'react';
import {Icon} from '../campaign/Icons';
import {TONE} from '../campaign/palette';
import {C} from '../theme/tokens';
import {U} from './data';
import {CARD} from './EventCard';

const p = (v: number) => v * U;
export const SCREEN = {w: 430, h: 932};
export const BEZEL = 12;
/** Posição do card dentro da tela (pt), medida nas capturas. */
export const CARD_SLOT = {x: 28, y: 139.6};

/** Página "Detalhes do evento" (sem barra do navegador nem relógio). O card entra como filho. */
const Page: React.FC<{card: React.ReactNode}> = ({card}) => (
  <div style={{position: 'absolute', inset: 0, background: TONE.page, fontFamily: 'Inter'}}>
    <div style={{position: 'absolute', left: p(20), top: p(71)}}><Icon name="chevronLeft" size={p(24)} color={C.petrol} stroke={2.2} /></div>
    <div style={{position: 'absolute', left: 0, right: 0, top: p(70), textAlign: 'center', fontWeight: 700, fontSize: p(19), color: C.petrol, letterSpacing: '-0.01em'}}>Detalhes do evento</div>
    <div style={{position: 'absolute', left: 0, right: 0, top: p(113.6), height: Math.max(1, p(0.6)), background: TONE.line}} />
    <div style={{position: 'absolute', left: p(CARD_SLOT.x), top: p(CARD_SLOT.y), width: p(CARD.w), height: p(CARD.h)}}>{card}</div>
    {/* abas */}
    <div style={{position: 'absolute', left: p(30), width: p(119), top: p(693), textAlign: 'center', fontWeight: 700, fontSize: p(15), color: C.petrol}}>Comentários</div>
    <div style={{position: 'absolute', left: p(165), width: p(100), top: p(693), textAlign: 'center', fontWeight: 600, fontSize: p(15), color: C.lightBlue}}>Postagens</div>
    <div style={{position: 'absolute', left: p(290), width: p(100), top: p(693), textAlign: 'center', fontWeight: 600, fontSize: p(15), color: C.lightBlue}}>Convites</div>
    <div style={{position: 'absolute', left: p(27), right: p(27), top: p(722), height: Math.max(1, p(0.6)), background: TONE.line}} />
    <div style={{position: 'absolute', left: p(30), width: p(119), top: p(719.5), height: p(3), borderRadius: p(2), background: C.cyan}} />
    {/* busca */}
    <div style={{position: 'absolute', left: p(27), width: p(316.5), top: p(743.7), height: p(47), borderRadius: p(24), background: '#E9EEF3',
      display: 'flex', alignItems: 'center', gap: p(10), paddingLeft: p(16), boxSizing: 'border-box'}}>
      <Icon name="search" size={p(18)} color="#9AA8B5" stroke={2} />
      <span style={{fontSize: p(16), color: '#9AA8B5'}}>Buscar comentários</span>
    </div>
    <div style={{position: 'absolute', left: p(355.6), width: p(47.4), top: p(743.7), height: p(47), borderRadius: p(16), background: '#FFF',
      boxShadow: `inset 0 0 0 ${p(0.8)}px #DCE3EA`, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
      <Icon name="sliders" size={p(18)} color={C.petrol} stroke={2} />
    </div>
    <div style={{position: 'absolute', left: p(29), top: p(803), fontWeight: 700, fontSize: p(17), color: C.petrol}}>Nenhum comentário</div>
    <div style={{position: 'absolute', left: p(27), right: p(27), top: p(836), height: p(80), borderRadius: p(18), background: '#FFF', boxShadow: `inset 0 0 0 ${p(0.6)}px #E6ECF1`}} />
  </div>
);

/** Aparelho com espessura real (camadas em Z), ilha, reflexo contido. */
export const PhoneShell: React.FC<{card: React.ReactNode; glare: number}> = ({card, glare}) => {
  const W = SCREEN.w + BEZEL * 2;
  const Hh = SCREEN.h + BEZEL * 2;
  return (
    <div style={{position: 'absolute', left: 0, top: 0, width: p(W), height: p(Hh), transformStyle: 'preserve-3d'}}>
      {Array.from({length: 7}).map((_, i) => (
        <div key={i} style={{position: 'absolute', inset: 0, borderRadius: p(62), transform: `translateZ(${-(i + 1) * p(1.3)}px)`,
          background: i === 6 ? '#161B21' : 'linear-gradient(90deg, #707A83, #2E363D 16%, #4A535B 50%, #2A3138 84%, #6C757E)'}} />
      ))}
      <div style={{position: 'absolute', inset: 0, borderRadius: p(62), background: 'linear-gradient(135deg, #8C959D 0%, #3A434B 22%, #262D33 50%, #3D464E 78%, #9BA3AA 100%)',
        boxShadow: `inset 0 0 0 ${p(0.6)}px rgba(255,255,255,0.35)`}} />
      <div style={{position: 'absolute', inset: p(4), borderRadius: p(58), background: '#0B0F13'}} />
      <div style={{position: 'absolute', left: p(BEZEL), top: p(BEZEL), width: p(SCREEN.w), height: p(SCREEN.h), borderRadius: p(52), overflow: 'hidden'}}>
        <Page card={card} />
        <div style={{position: 'absolute', top: p(11), left: '50%', width: p(122), height: p(35), marginLeft: -p(61), borderRadius: p(18), background: '#06080A'}} />
        <div style={{position: 'absolute', bottom: p(8), left: '50%', width: p(140), height: p(5), marginLeft: -p(70), borderRadius: p(3), background: 'rgba(20,28,36,0.85)'}} />
        <div style={{position: 'absolute', inset: 0, pointerEvents: 'none',
          background: `linear-gradient(118deg, rgba(255,255,255,0) 32%, rgba(255,255,255,${0.14 * glare}) 44%, rgba(255,255,255,0) 57%)`}} />
      </div>
    </div>
  );
};
