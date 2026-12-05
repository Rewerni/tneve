import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {Icon} from '../campaign/Icons';
import {EASE, lerp, pr, sp, SPRING} from '../campaign/motion';
import {FontGate} from '../components/FontGate';
import {ASSETS, COLOR, Comp, COPY, FRAME, FRAME_BOX, HOTEL, mixHex2, Scene, SCENES, TOTAL_S} from './config';

const D = HOTEL.SCENE_S;
const TR = HOTEL.TRANS_S;
const N = SCENES.length;
const SHADOW = (k = 1) => `0 ${26 * k}px ${54 * k}px -${18 * k}px rgba(28,62,82,${0.34 * k}), 0 ${4 * k}px ${12 * k}px rgba(28,62,82,${0.08 * k})`;

// ---------------------------------------------------------------------------
// Geometria
// ---------------------------------------------------------------------------
/** Polígono com cantos arredondados (curvas cúbicas suaves, raios por canto). */
const roundedPoly = (pts: [number, number, number][], dx = 0, dy = 0) => {
  const n = pts.length;
  let d = '';
  for (let i = 0; i < n; i++) {
    const [x, y, r] = pts[i];
    const [px, py] = pts[(i - 1 + n) % n];
    const [nx, ny] = pts[(i + 1) % n];
    const l1 = Math.hypot(px - x, py - y);
    const l2 = Math.hypot(nx - x, ny - y);
    const a = [x + ((px - x) / l1) * r, y + ((py - y) / l1) * r];
    const b = [x + ((nx - x) / l2) * r, y + ((ny - y) / l2) * r];
    const c1 = [a[0] + (x - a[0]) * 0.6, a[1] + (y - a[1]) * 0.6];
    const c2 = [b[0] + (x - b[0]) * 0.6, b[1] + (y - b[1]) * 0.6];
    const f = (p: number[]) => `${(p[0] - dx).toFixed(1)} ${(p[1] - dy).toFixed(1)}`;
    d += `${i === 0 ? 'M' : 'L'}${f(a)} C${f(c1)} ${f(c2)} ${f(b)} `;
  }
  return d + 'Z';
};
const FRAME_D = roundedPoly(FRAME);

/** Pattern autoral (Truchet de quartos de círculo): traços grossos arredondados que formam
 *  trajetos contínuos — lembram ruas e caminhos vistos de cima. Monocromático, em SVG. */
const hash = (i: number, j: number, s: number) => {
  const x = Math.sin(i * 127.1 + j * 311.7 + s * 74.7) * 43758.5453;
  return x - Math.floor(x);
};
const Pattern: React.FC<{cx: number; cy: number; r: number; color: string; opacity: number; seed: number; rot: number; cell?: number; stroke?: number}> = ({
  cx, cy, r, color, opacity, seed, rot, cell = 64, stroke = 11,
}) => {
  const paths: string[] = [];
  const n = Math.ceil(r / cell) + 1;
  const h = cell / 2;
  for (let i = -n; i < n; i++) {
    for (let j = -n; j < n; j++) {
      const x = cx + i * cell;
      const y = cy + j * cell;
      if (Math.hypot(x + h - cx, y + h - cy) > r + cell) continue;
      if (hash(i, j, seed) < 0.5) {
        paths.push(`M${x + h} ${y} A${h} ${h} 0 0 1 ${x} ${y + h}`, `M${x + cell} ${y + h} A${h} ${h} 0 0 0 ${x + h} ${y + cell}`);
      } else {
        paths.push(`M${x + h} ${y} A${h} ${h} 0 0 0 ${x + cell} ${y + h}`, `M${x} ${y + h} A${h} ${h} 0 0 1 ${x + h} ${y + cell}`);
      }
    }
  }
  const id = `pat-${seed}`;
  return (
    <svg width={1920} height={1080} style={{position: 'absolute', inset: 0, opacity}}>
      <defs><clipPath id={id}><circle cx={cx} cy={cy} r={r} /></clipPath></defs>
      <g clipPath={`url(#${id})`}>
        <path d={paths.join(' ')} transform={`rotate(${rot} ${cx} ${cy})`} fill="none" stroke={color} strokeWidth={stroke} strokeLinecap="round" />
      </g>
    </svg>
  );
};

// ---------------------------------------------------------------------------
// Região esquerda — 100% estática
// ---------------------------------------------------------------------------
const FixedBrandPanel: React.FC = () => (
  <>
    {/* logo: ícone oficial arredondado + nome em Poppins */}
    <div style={{position: 'absolute', left: 80, top: 64, display: 'flex', alignItems: 'center', gap: 22}}>
      <div style={{width: 88, height: 88, borderRadius: '23.5%', overflow: 'hidden', boxShadow: '0 10px 24px -10px rgba(28,62,82,0.45)'}}>
        <Img src={staticFile(ASSETS.logo)} style={{display: 'block', width: '100%', height: '100%'}} />
      </div>
      <span style={{fontFamily: 'Poppins', fontWeight: 600, fontSize: 58, color: COLOR.petrol, letterSpacing: '-0.025em', lineHeight: 1}}>tneve</span>
    </div>
    <div style={{position: 'absolute', left: 76, top: 212, fontFamily: 'Poppins', fontWeight: 600, fontSize: 100, lineHeight: 1.02, letterSpacing: '-0.04em', color: COLOR.petrol, whiteSpace: 'nowrap'}}>
      <div>{COPY.headline[0]}</div>
      <div>{COPY.headline[1]}<span style={{color: COLOR.pinkText}}>{COPY.headline[2]}</span></div>
    </div>
    <div style={{position: 'absolute', left: 80, top: 446, width: 640, fontFamily: 'Poppins', fontWeight: 400, fontSize: 30, lineHeight: 1.42, color: COLOR.ink2}}>
      Descubra eventos, lugares e<br />experiências perto de você.
    </div>
    <QRCodeBlock />
  </>
);

const QR = {x: 80, y: 566, img: 344, pad: 12, band: 64};
const QRCodeBlock: React.FC = () => {
  const w = QR.img + QR.pad * 2;
  return (
    <>
      <div style={{position: 'absolute', left: QR.x, top: QR.y, width: w, borderRadius: 34, overflow: 'hidden', background: COLOR.white, boxShadow: SHADOW(0.8)}}>
        <div style={{height: QR.band, background: COLOR.petrol, display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontFamily: 'Poppins', fontWeight: 600, fontSize: 31, color: COLOR.white, letterSpacing: '-0.01em'}}>{COPY.cta}</div>
        <div style={{padding: QR.pad, background: COLOR.white}}>
          <Img src={staticFile(ASSETS.qr)} style={{display: 'block', width: QR.img, height: QR.img}} />
        </div>
      </div>
      {/* instrução + site */}
      <div style={{position: 'absolute', left: QR.x + w + 44, top: QR.y + 96}}>
        <div style={{width: 80, height: 80, borderRadius: 40, background: COLOR.cyanV, display: 'flex', alignItems: 'center', justifyContent: 'center',
          boxShadow: '0 14px 26px -12px rgba(40,188,211,0.8)'}}>
          <Icon name="arrowLeft" size={40} color={COLOR.white} stroke={2.6} />
        </div>
        <div style={{marginTop: 26, fontFamily: 'Poppins', fontWeight: 500, fontSize: 33, lineHeight: 1.3, color: COLOR.petrol, letterSpacing: '-0.01em'}}>
          Aponte a câmera<br />do celular.
        </div>
      </div>
      <div style={{position: 'absolute', left: QR.x + w + 44, top: QR.y + QR.band + w - 40, fontFamily: 'Poppins', fontWeight: 600, fontSize: 30, color: COLOR.petrol, letterSpacing: '-0.01em'}}>
        {COPY.site}
      </div>
    </>
  );
};

// ---------------------------------------------------------------------------
// Componentes flutuantes (sistema único, formatos variados)
// ---------------------------------------------------------------------------
const Pill: React.FC<{c: Extract<Comp, {kind: 'pill'}>}> = ({c}) => (
  <div style={{display: 'flex', alignItems: 'center', gap: 22, height: 116, padding: '0 44px 0 16px', borderRadius: 58, background: 'rgba(255,255,255,0.97)', whiteSpace: 'nowrap', boxShadow: SHADOW()}}>
    <div style={{width: 84, height: 84, borderRadius: 42, background: c.tone, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
      <Icon name={c.icon} size={42} color={COLOR.petrol} stroke={2.1} />
    </div>
    <div>
      <div style={{fontFamily: 'Poppins', fontWeight: 600, fontSize: 17, letterSpacing: '0.2em', color: 'rgba(28,62,82,0.62)'}}>{c.cat}</div>
      <div style={{fontFamily: 'Poppins', fontWeight: 600, fontSize: 38, color: COLOR.petrol, letterSpacing: '-0.02em', lineHeight: 1.1}}>{c.title}</div>
    </div>
  </div>
);

const TicketCard: React.FC<{c: Extract<Comp, {kind: 'ticket'}>}> = ({c}) => {
  const w = 540;
  const h = 156;
  const r = 30;
  const n = 18;
  const d = `M${r} 0 H${w - r} A${r} ${r} 0 0 1 ${w} ${r} V${h / 2 - n} A${n} ${n} 0 0 0 ${w} ${h / 2 + n} V${h - r} A${r} ${r} 0 0 1 ${w - r} ${h} H${r} A${r} ${r} 0 0 1 0 ${h - r} V${h / 2 + n} A${n} ${n} 0 0 0 0 ${h / 2 - n} V${r} A${r} ${r} 0 0 1 ${r} 0 Z`;
  return (
    <div style={{position: 'relative', width: w, height: h, filter: 'drop-shadow(0 22px 26px rgba(28,62,82,0.26)) drop-shadow(0 3px 6px rgba(28,62,82,0.08))'}}>
      <svg width={w} height={h} style={{position: 'absolute', inset: 0}}>
        <path d={d} fill="#FFFFFF" />
        <line x1={150} y1={26} x2={150} y2={h - 26} stroke="rgba(28,62,82,0.18)" strokeWidth={3} strokeDasharray="2 10" strokeLinecap="round" />
      </svg>
      <div style={{position: 'absolute', left: 34, top: h / 2 - 46, width: 92, height: 92, borderRadius: 28, background: c.tone, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
        <Icon name={c.icon} size={46} color={COLOR.petrol} stroke={2.1} style={{transform: 'rotate(-35deg)'}} />
      </div>
      <div style={{position: 'absolute', left: 178, top: h / 2 - 40, whiteSpace: 'nowrap'}}>
        <div style={{fontFamily: 'Poppins', fontWeight: 600, fontSize: 17, letterSpacing: '0.2em', color: 'rgba(28,62,82,0.62)'}}>{c.cat}</div>
        <div style={{fontFamily: 'Poppins', fontWeight: 600, fontSize: 38, color: COLOR.petrol, letterSpacing: '-0.02em', lineHeight: 1.1}}>{c.title}</div>
      </div>
    </div>
  );
};

const BigPin: React.FC<{tone: string; size: number}> = ({tone, size}) => (
  <svg width={size} height={size * 1.3} viewBox="0 0 40 52" style={{display: 'block', overflow: 'visible', filter: 'drop-shadow(0 16px 16px rgba(28,62,82,0.28))'}}>
    <path d="M20 51 C20 51 3 31.5 3 20 A17 17 0 0 1 37 20 C37 31.5 20 51 20 51 Z" fill={tone} />
    <path d="M9 13 A13 13 0 0 1 20 7" fill="none" stroke="rgba(255,255,255,0.45)" strokeWidth={2.4} strokeLinecap="round" />
    <circle cx="20" cy="20" r="7.5" fill="#FFFFFF" />
  </svg>
);

const FloatingExperienceCard: React.FC<{c: Comp; sec: number; local: number; k: number}> = ({c, sec, local, k}) => {
  // ambiente animado dos gráficos (relativo ao tempo local da cena)
  if (c.kind === 'pill') return <Pill c={c} />;
  if (c.kind === 'ticket') return <TicketCard c={c} />;
  if (c.kind === 'pin') return <BigPin tone={c.tone} size={c.size} />;
  if (c.kind === 'badge') {
    return (
      <div style={{width: c.size, height: c.size, borderRadius: c.size * 0.3, background: c.tone, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: SHADOW()}}>
        <Icon name={c.icon} size={c.size * 0.48} color={COLOR.petrol} stroke={2.1} />
      </div>
    );
  }
  if (c.kind === 'rings') {
    const s = c.size;
    return (
      <svg width={s} height={s} viewBox="-50 -50 100 100" style={{display: 'block', overflow: 'visible', filter: 'drop-shadow(0 10px 14px rgba(28,62,82,0.25))'}}>
        {[44, 31, 18].map((r, i) => (
          <circle key={r} r={r} fill="none" stroke={i === 1 ? '#FFFFFF' : c.tone} strokeWidth={6} strokeLinecap="round" pathLength={1}
            strokeDasharray={`${0.62 - i * 0.08} 1`} transform={`rotate(${(i % 2 ? -1 : 1) * local * (24 + i * 10) + i * 70})`} />
        ))}
        <circle r={6} fill={c.tone} />
      </svg>
    );
  }
  if (c.kind === 'speed') {
    const ls = [220, 150, 96];
    return (
      <svg width={260} height={150} style={{display: 'block', overflow: 'visible', filter: 'drop-shadow(0 10px 12px rgba(28,62,82,0.22))'}}>
        {ls.map((L, i) => {
          const dr = Math.min(1, Math.max(0, (local - 0.5 - i * 0.12) / 0.5));
          const slide = Math.sin((local + i * 0.4) * 2.4) * 8;
          return <line key={i} x1={260 - L + slide} y1={20 + i * 50} x2={260 - L + slide + L * dr} y2={20 + i * 50} stroke={i === 1 ? '#FFFFFF' : c.tone} strokeWidth={22} strokeLinecap="round" />;
        })}
      </svg>
    );
  }
  // equalizador
  return (
    <div style={{width: 150, height: 150, borderRadius: 44, background: 'rgba(255,255,255,0.97)', display: 'flex', alignItems: 'flex-end', justifyContent: 'center', gap: 10,
      padding: '0 0 38px', boxSizing: 'border-box', boxShadow: SHADOW()}}>
      {[0, 1, 2, 3].map((i) => {
        const h = 26 + 46 * (0.5 + 0.5 * Math.sin(local * (4.2 + i * 0.9) + i * 1.7 + k));
        return <div key={i} style={{width: 16, height: h, borderRadius: 8, background: i % 2 ? COLOR.pinkV : c.tone}} />;
      })}
    </div>
  );
};

// ---------------------------------------------------------------------------
// Região direita — foto + grafismos + componentes
// ---------------------------------------------------------------------------
const frameCenter = {x: FRAME_BOX.x + FRAME_BOX.w / 2, y: FRAME_BOX.y + FRAME_BOX.h / 2};

const Photo: React.FC<{s: Scene; age: number; clip?: string; dim?: number}> = ({s, age, clip, dim = 0}) => {
  const z = (s.zoom ?? 1) * (1.0 + 0.045 * Math.min(1, age / (D + TR)));
  return (
    <div style={{position: 'absolute', left: FRAME_BOX.x, top: FRAME_BOX.y, width: FRAME_BOX.w, height: FRAME_BOX.h, overflow: 'hidden', clipPath: clip}}>
      <Img src={staticFile(s.photo)} style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: s.focus, filter: s.filter,
        transform: `scale(${z}) translateX(${-8 * (age / D)}px)`, transformOrigin: s.focus}} />
      {dim > 0 ? <div style={{position: 'absolute', inset: 0, background: `rgba(16,30,40,${dim})`}} /> : null}
    </div>
  );
};

export const HotelCampaign: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const phi = (2 * Math.PI * t) / TOTAL_S; // fase do loop (movimentos ambientes periódicos)
  const slot = Math.floor(t / D);
  const i = slot % N;
  const local = t - slot * D;
  const prev = SCENES[(i - 1 + N) % N];
  const cur = SCENES[i];
  const tr = Math.min(1, Math.max(0, local / TR));
  const trE = EASE.inOut(tr);
  const col = (k: 'a' | 'b' | 'pattern') => mixHex2(prev[k], cur[k], trE);
  const swell = Math.sin(Math.PI * trE);

  // revelação da nova foto: círculo que nasce do ponto de origem da cena
  const ox = cur.origin.x - FRAME_BOX.x;
  const oy = cur.origin.y - FRAME_BOX.y;
  const R = trE * 1500;

  return (
    <FontGate>
      <AbsoluteFill style={{background: COLOR.bg}}>
        {/* ===== camadas de apoio (atrás da foto) ===== */}
        <Pattern cx={1840 + 10 * Math.sin(phi * 2)} cy={470} r={290} color={col('pattern')} opacity={0.42} seed={11} rot={4 * Math.sin(phi * 3)} />
        <div style={{position: 'absolute', left: 1000 - 190 + 8 * Math.sin(phi * 2), top: 214 - 190 + 6 * Math.cos(phi * 3), width: 380, height: 380, borderRadius: '50%',
          background: col('a'), transform: `scale(${1 + 0.05 * swell})`}} />
        <div style={{position: 'absolute', left: 1770 - 220, top: 950 - 180, width: 440, height: 360, borderRadius: 160, overflow: 'hidden', background: col('b'),
          transform: `rotate(${-14 + 3 * Math.sin(phi * 2) + 5 * swell}deg)`}}>
          <svg width={440} height={360} style={{position: 'absolute', inset: 0}}>
            <g fill="none" stroke={mixHex2(col('b'), COLOR.petrol, 0.16)} strokeWidth={9} strokeLinecap="round" opacity={0.55}
              transform={`rotate(${6 * Math.sin(phi)} 220 180)`}>
              {[0, 1, 2, 3, 4, 5].map((k) => (
                <path key={k} d={`M -40 ${40 + k * 56} C 60 ${10 + k * 56}, 140 ${80 + k * 56}, 240 ${40 + k * 56} S 420 ${10 + k * 56}, 520 ${50 + k * 56}`} />
              ))}
            </g>
          </svg>
        </div>

        {/* ===== foto principal na moldura autoral ===== */}
        <div style={{position: 'absolute', inset: 0, filter: 'drop-shadow(0 36px 44px rgba(28,62,82,0.26))'}}>
          <div style={{position: 'absolute', inset: 0, clipPath: `path('${FRAME_D}')`}}>
            {tr < 1 ? <Photo s={prev} age={D + local} dim={0.08 * trE} /> : null}
            <Photo s={cur} age={local} clip={tr < 1 ? `circle(${R}px at ${ox}px ${oy}px)` : undefined} />
            {tr > 0 && tr < 1 ? (
              <svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
                <circle cx={cur.origin.x} cy={cur.origin.y} r={R} fill="none" stroke="#FFFFFF" strokeWidth={10 * (1 - trE)} opacity={0.9} />
              </svg>
            ) : null}
          </div>
        </div>

        {/* anel de acento sobre o canto inferior esquerdo da moldura */}
        <svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
          <circle cx={1004} cy={906} r={176} fill="none" stroke={col('b')} strokeWidth={9} strokeLinecap="round" pathLength={1}
            strokeDasharray={`${0.3 + 0.04 * Math.sin(phi * 2)} 1`} transform={`rotate(${96 + 10 * Math.sin(phi * 3)} 1004 906)`} />
        </svg>

        {/* ===== componentes da cena (emergem da foto) ===== */}
        {cur.comps.map((c, k) => {
          const start = slot * D + 0.42 + k * 0.22;
          const e = sp(frame, fps, start, SPRING.soft);
          if (e <= 0) return null;
          const out = pr(frame, fps, slot * D + D - 0.62 + k * 0.08, slot * D + D - 0.22 + k * 0.08, EASE.inOut);
          const from = {x: (frameCenter.x - c.x) * 0.14, y: (frameCenter.y - c.y) * 0.14};
          const float = 5 * Math.sin(local * 1.6 + k * 2);
          return (
            <div key={`${cur.id}-${k}`} style={{position: 'absolute', left: c.x, top: c.y, opacity: Math.min(1, e * 1.8) * (1 - out),
              transform: `translate(${lerp(e, from.x, 0)}px, ${lerp(e, from.y, 0) + float - 14 * out}px) rotate(${lerp(e, c.rot * 0.4, c.rot)}deg) scale(${lerp(e, 0.86, 1) * (1 - 0.04 * out)})`,
              filter: e < 0.98 ? `blur(${(1 - e) * 7}px)` : undefined, transformOrigin: '50% 60%'}}>
              <FloatingExperienceCard c={c} sec={t} local={local} k={k} />
            </div>
          );
        })}

        {/* ===== região esquerda: fixa durante todo o loop ===== */}
        <FixedBrandPanel />
      </AbsoluteFill>
    </FontGate>
  );
};

export const HOTEL_FRAMES = Math.round(TOTAL_S * HOTEL.FPS);
