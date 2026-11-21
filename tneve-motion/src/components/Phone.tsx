import React from 'react';
import {Img, staticFile} from 'remotion';
import {APP_SCREEN} from '../data/media';
import {C, FONT} from '../theme/tokens';
import {useSettings} from './Settings';

export const PHONE = {w: 440, h: 440 * (19.5 / 9), r: 70, bezel: 13};

/** Tela: captura REAL do app (APP_SCREEN.src) ou placeholder rotulado — nunca UI inventada. */
const Screen: React.FC<{scroll: number}> = ({scroll}) => {
  const {labels} = useSettings();
  if (APP_SCREEN.src) {
    return (
      <Img
        src={staticFile(APP_SCREEN.src)}
        style={{
          position: 'absolute', left: 0, top: 0, width: '100%',
          transform: APP_SCREEN.scroll ? `translateY(calc(-${scroll * 100}% + ${scroll * 100}cqh))` : undefined,
        }}
      />
    );
  }
  return (
    <div
      style={{
        position: 'absolute', inset: 0,
        background: `linear-gradient(170deg, #FFFFFF 0%, ${C.paper} 45%, #E8EEF4 100%)`,
        display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 18,
      }}
    >
      <div style={{position: 'absolute', inset: 22, border: `3px dashed rgba(28,62,82,0.22)`, borderRadius: 44}} />
      {labels ? (
        <div style={{fontFamily: FONT.text, textAlign: 'center', color: C.petrol, padding: '0 46px'}}>
          <div style={{display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10, fontSize: 19, fontWeight: 700, letterSpacing: '0.14em'}}>
            <span style={{width: 12, height: 12, borderRadius: 6, background: '#FF5A5A'}} />
            PLACEHOLDER
          </div>
          <div style={{fontSize: 34, fontWeight: 700, lineHeight: 1.15, marginTop: 14, color: C.graphite}}>Captura real do app TNEVE</div>
          <div style={{fontSize: 20, fontWeight: 500, marginTop: 14, opacity: 0.75, lineHeight: 1.35}}>
            inserir em public/app/
            <br />e apontar em src/data/media.ts
          </div>
        </div>
      ) : null}
    </div>
  );
};

/**
 * Mockup 2,5D: corpo com espessura real (camadas em Z), bisel, ilha, reflexo de vidro
 * contido e sombra de contato. Sem reflexos exagerados nem distorção da tela.
 */
export const Phone: React.FC<{rx: number; ry: number; rz: number; scroll?: number; glare?: number}> = ({rx, ry, rz, scroll = 0, glare = 0.5}) => {
  const {w, h, r, bezel} = PHONE;
  const layers = 9;
  return (
    <div style={{width: w, height: h, transformStyle: 'preserve-3d', transform: `rotateX(${rx}deg) rotateY(${ry}deg) rotateZ(${rz}deg)`}}>
      {Array.from({length: layers}).map((_, i) => (
        <div
          key={i}
          style={{
            position: 'absolute', inset: 0, borderRadius: r,
            transform: `translateZ(${-(i + 1) * 1.6}px)`,
            background: i === layers - 1 ? '#1A2027' : `linear-gradient(90deg, #6F7880, #2E363D 18%, #4A535B 50%, #2A3138 82%, #6B747C)`,
          }}
        />
      ))}
      {/* corpo / moldura metálica */}
      <div
        style={{
          position: 'absolute', inset: 0, borderRadius: r,
          background: 'linear-gradient(135deg, #8A939B 0%, #3A434B 22%, #262D33 50%, #3D464E 78%, #9AA2A9 100%)',
          boxShadow: 'inset 0 0 0 1.5px rgba(255,255,255,0.35)',
        }}
      />
      <div style={{position: 'absolute', inset: 5, borderRadius: r - 5, background: '#0C1014'}} />
      {/* tela */}
      <div style={{position: 'absolute', inset: bezel, borderRadius: r - bezel, overflow: 'hidden', background: '#fff', containerType: 'size'}}>
        <Screen scroll={scroll} />
        {/* ilha */}
        <div style={{position: 'absolute', top: 16, left: '50%', width: 118, height: 34, marginLeft: -59, borderRadius: 17, background: '#07090B'}} />
        {/* vidro: reflexo diagonal contido */}
        <div
          style={{
            position: 'absolute', inset: 0,
            background: `linear-gradient(${118 + ry * 1.5}deg, rgba(255,255,255,0) 30%, rgba(255,255,255,${0.16 * glare}) 42%, rgba(255,255,255,0) 56%)`,
          }}
        />
      </div>
      {/* botões laterais */}
      <div style={{position: 'absolute', right: -3, top: 250, width: 4, height: 110, borderRadius: 2, background: '#4A535B'}} />
      <div style={{position: 'absolute', left: -3, top: 210, width: 4, height: 70, borderRadius: 2, background: '#4A535B'}} />
      <div style={{position: 'absolute', left: -3, top: 300, width: 4, height: 70, borderRadius: 2, background: '#4A535B'}} />
    </div>
  );
};
