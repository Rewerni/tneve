import React from 'react';
import {Img, OffthreadVideo, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {FOOTAGE, SlotId} from '../data/media';
import {Box, drift} from '../lib/anim';
import {FONT, H, W} from '../theme/tokens';
import {useSettings} from './Settings';

/**
 * Placeholder editorial INEQUÍVOCO para footage ausente: gradiente de marca com luz
 * em movimento + marcas de enquadramento + rótulo "PLACEHOLDER".
 */
const PlaceholderArt: React.FC<{slot: SlotId}> = ({slot}) => {
  const f = useCurrentFrame();
  const {labels} = useSettings();
  const m = FOOTAGE[slot];
  const [a, b, c] = m.palette;
  const seed = slot.charCodeAt(1) + slot.length;
  const l1x = 30 + drift(f, seed, 18, 1.2);
  const l1y = 30 + drift(f, seed + 1, 12, 1.1);
  const l2x = 70 + drift(f, seed + 2, 16, 1.0);
  const l2y = 72 + drift(f, seed + 3, 10, 1.3);
  const corner = (s: React.CSSProperties): React.CSSProperties => ({
    position: 'absolute', width: 70, height: 70, borderColor: 'rgba(255,255,255,0.55)', borderStyle: 'solid', borderWidth: 0, ...s,
  });
  return (
    <div style={{position: 'absolute', inset: 0, overflow: 'hidden', background: `linear-gradient(165deg, ${a} 0%, ${b} 55%, ${c} 100%)`}}>
      <div style={{position: 'absolute', inset: 0, background: `radial-gradient(42% 30% at ${l1x}% ${l1y}%, rgba(255,255,255,0.32), rgba(255,255,255,0) 70%)`}} />
      <div style={{position: 'absolute', inset: 0, background: `radial-gradient(50% 34% at ${l2x}% ${l2y}%, rgba(247,227,181,0.38), rgba(247,227,181,0) 72%)`}} />
      <div
        style={{
          position: 'absolute', left: -400, top: -200, width: 2200, height: 260, transformOrigin: 'center',
          transform: `rotate(-24deg) translateY(${700 + drift(f, seed + 5, 120, 0.8)}px)`,
          background: 'linear-gradient(180deg, rgba(255,255,255,0), rgba(255,255,255,0.12), rgba(255,255,255,0))',
        }}
      />
      {labels ? (
        <>
          <div style={corner({left: 56, top: 290, borderLeftWidth: 4, borderTopWidth: 4})} />
          <div style={corner({right: 56, top: 290, borderRightWidth: 4, borderTopWidth: 4})} />
          <div style={corner({left: 56, bottom: 470, borderLeftWidth: 4, borderBottomWidth: 4})} />
          <div style={corner({right: 56, bottom: 470, borderRightWidth: 4, borderBottomWidth: 4})} />
          <div style={{position: 'absolute', left: 92, top: 318, fontFamily: FONT.text, color: 'rgba(255,255,255,0.92)'}}>
            <div style={{display: 'flex', alignItems: 'center', gap: 14, fontSize: 26, fontWeight: 700, letterSpacing: '0.14em'}}>
              <span style={{width: 14, height: 14, borderRadius: 7, background: '#FF5A5A', boxShadow: '0 0 0 4px rgba(255,90,90,0.25)'}} />
              PLACEHOLDER · {m.label}
            </div>
            <div style={{fontSize: 30, fontWeight: 500, marginTop: 10, maxWidth: 760, lineHeight: 1.25}}>{m.brief}</div>
            <div style={{fontSize: 22, fontWeight: 500, marginTop: 8, opacity: 0.7}}>substituir em src/data/media.ts</div>
          </div>
        </>
      ) : null}
    </div>
  );
};

/** Mídia real (vídeo/imagem) ou placeholder, preenchendo um palco 1080×1920. */
export const Media: React.FC<{slot: SlotId; startAt: number}> = ({slot, startAt}) => {
  const m = FOOTAGE[slot];
  if (!m.src) return <PlaceholderArt slot={slot} />;
  const fill: React.CSSProperties = {position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover'};
  if (m.kind === 'image') return <Img src={staticFile(m.src)} style={fill} />;
  return (
    <Sequence from={startAt} layout="none">
      <OffthreadVideo src={staticFile(m.src)} muted trimBefore={Math.round((m.trimStart ?? 0) * 30)} style={fill} />
    </Sequence>
  );
};

/**
 * Placa de footage posicionada no espaço. O conteúdo é um palco 1080×1920 escalado
 * para cobrir a caixa — quando a placa encolhe, a "câmera" se afasta da imagem.
 */
export const Plate: React.FC<{
  slot: SlotId;
  box: Box;
  startAt: number;
  zoom?: number;
  shade?: number;
  shadow?: number;
  clipPath?: string;
  style?: React.CSSProperties;
}> = ({slot, box, startAt, zoom = 1, shade = 0, shadow = 0, clipPath, style}) => {
  const s = Math.max(box.w / W, box.h / H) * zoom;
  return (
    <div
      style={{
        position: 'absolute', left: box.x, top: box.y, width: box.w, height: box.h,
        borderRadius: box.r ?? 0, overflow: 'hidden', transform: `rotate(${box.rot ?? 0}deg)`,
        boxShadow: shadow ? `0 ${40 * shadow}px ${90 * shadow}px rgba(28,62,82,${0.28 * shadow}), 0 ${8 * shadow}px ${20 * shadow}px rgba(28,62,82,${0.14 * shadow})` : undefined,
        clipPath,
        ...style,
      }}
    >
      <div style={{position: 'absolute', left: box.w / 2 - (W * s) / 2, top: box.h / 2 - (H * s) / 2, width: W, height: H, transform: `scale(${s})`, transformOrigin: '0 0'}}>
        <Media slot={slot} startAt={startAt} />
      </div>
      {shade > 0 ? <div style={{position: 'absolute', inset: 0, background: `rgba(12,24,33,${shade})`}} /> : null}
    </div>
  );
};
