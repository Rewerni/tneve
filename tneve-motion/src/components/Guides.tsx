import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {CUES} from '../data/cues';
import {FONT, SAFE} from '../theme/tokens';

/** Revisão: safe areas do Reels + frase/palavra ativa e timecode. Nunca vai para o export final. */
export const Guides: React.FC = () => {
  const f = useCurrentFrame();
  const w = CUES.words.find((x) => f >= x.start_f && f < x.end_f);
  const ph = CUES.phrases.find((x) => f >= x.start_f - 6 && f < x.end_f + 6);
  const zone = 'rgba(255,40,90,0.13)';
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: SAFE.top, background: zone}} />
      <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: SAFE.bottom, background: zone}} />
      <div style={{position: 'absolute', right: 0, top: SAFE.top, bottom: SAFE.bottom, width: SAFE.right, background: zone}} />
      <div style={{position: 'absolute', left: SAFE.left, right: SAFE.right, top: SAFE.top, bottom: SAFE.bottom, border: '2px dashed rgba(255,40,90,0.6)'}} />
      <div style={{position: 'absolute', left: 24, bottom: 24, fontFamily: FONT.text, fontSize: 28, fontWeight: 600, color: '#fff', background: 'rgba(0,0,0,0.6)', padding: '10px 16px', borderRadius: 10}}>
        f{String(f).padStart(3, '0')} · {(f / 30).toFixed(2)}s · {ph?.id ?? '—'} · {w ? w.text : '·'}
      </div>
    </AbsoluteFill>
  );
};
