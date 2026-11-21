import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame} from 'remotion';
import {drift} from '../lib/anim';
import {C} from '../theme/tokens';

/** Fundo off-white com profundidade: luz quente (creme) e fria (azul-claro) respirando devagar. */
export const Paper: React.FC = () => {
  const f = useCurrentFrame();
  const wx = 22 + drift(f, 1, 6, 0.6);
  const wy = 18 + drift(f, 2, 5, 0.6);
  const cx = 82 + drift(f, 3, 6, 0.5);
  const cy = 86 + drift(f, 4, 5, 0.5);
  return (
    <AbsoluteFill
      style={{
        backgroundColor: C.paper,
        backgroundImage: [
          `radial-gradient(60% 38% at ${wx}% ${wy}%, rgba(247,227,181,0.42), rgba(247,227,181,0) 70%)`,
          `radial-gradient(55% 40% at ${cx}% ${cy}%, rgba(139,169,196,0.26), rgba(139,169,196,0) 72%)`,
          `radial-gradient(90% 60% at 50% 50%, rgba(255,255,255,0.7), rgba(255,255,255,0) 80%)`,
        ].join(','),
      }}
    />
  );
};

/** Grão fino de filme (tile estático deslocado a cada 2 frames) — tira o aspecto "digital frio". */
export const Grain: React.FC<{opacity?: number}> = ({opacity = 0.055}) => {
  const f = useCurrentFrame();
  const k = Math.floor(f / 2);
  const ox = (k * 137) % 384;
  const oy = (k * 251) % 384;
  return (
    <AbsoluteFill
      style={{
        backgroundImage: `url(${staticFile('fx/grain.png')})`,
        backgroundPosition: `${ox}px ${oy}px`,
        backgroundSize: '384px 384px',
        mixBlendMode: 'overlay',
        opacity,
        pointerEvents: 'none',
      }}
    />
  );
};

export const PreloadGrain: React.FC = () => <Img src={staticFile('fx/grain.png')} style={{display: 'none'}} />;
