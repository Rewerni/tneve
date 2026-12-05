import React from 'react';
import {AbsoluteFill, Easing, Img, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {Icon} from '../campaign/Icons';
import {EASE, lerp, pr, sp, SPRING} from '../campaign/motion';
import {FontGate} from '../components/FontGate';
import {ASSETS, COLOR, Comp, COPY, FRAME, FRAME_BOX, HOTEL, mixHex2, Scene, SCENES, TOTAL_S} from './config';

const D = HOTEL.SCENE_S;
const TR = HOTEL.TRANS_S;
const N = SCENES.length;
const SHADOW = (k = 1) => `0 ${20 * k}px ${40 * k}px -${16 * k}px rgba(28,62,82,${0.24 * k}), 0 ${2 * k}px ${6 * k}px rgba(28,62,82,${0.06 * k})`;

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
const AppleGlyph: React.FC<{size: number}> = ({size}) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="#FFFFFF" style={{display: 'block'}}>
    <path d="M16.365 1.43c0 1.14-.493 2.27-1.177 3.08-.744.9-1.99 1.57-2.987 1.57-.12 0-.23-.02-.3-.03-.01-.06-.04-.22-.04-.39 0-1.15.572-2.27 1.206-2.98.804-.94 2.142-1.64 3.248-1.68.03.13.05.28.05.43zm4.565 15.71c-.03.07-.463 1.58-1.518 3.12-.945 1.34-1.94 2.71-3.43 2.71-1.517 0-1.9-.88-3.63-.88-1.698 0-2.302.91-3.67.91-1.377 0-2.332-1.26-3.428-2.8-1.287-1.82-2.323-4.63-2.323-7.28 0-4.28 2.797-6.55 5.552-6.55 1.448 0 2.675.95 3.6.95.865 0 2.222-1.01 3.902-1.01.613 0 2.886.06 4.374 2.19-.13.09-2.383 1.37-2.383 4.19 0 3.26 2.854 4.42 2.955 4.45z" />
  </svg>
);
const PlayGlyph: React.FC<{size: number}> = ({size}) => (
  <svg width={size} height={size} viewBox="0 0 24 24" style={{display: 'block'}}>
    <path d="M4 2 L12 12 L4 22 Z" fill="#28BCD3" />
    <path d="M4 2 L16.2 9.2 L12 12 Z" fill="#7BD88F" />
    <path d="M4 22 L12 12 L16.2 14.8 Z" fill="#F28296" />
    <path d="M16.2 9.2 L21 12 L16.2 14.8 L12 12 Z" fill="#FFC857" />
  </svg>
);
const StoreBadge: React.FC<{kind: 'apple' | 'play'; w: number}> = ({kind, w}) => (
  <div style={{width: w, height: 66, borderRadius: 18, background: COLOR.petrol, display: 'flex', alignItems: 'center', gap: 12, padding: '0 14px', boxSizing: 'border-box'}}>
    {kind === 'apple' ? <AppleGlyph size={30} /> : <PlayGlyph size={30} />}
    <div style={{lineHeight: 1, whiteSpace: 'nowrap'}}>
      <div style={{fontFamily: 'Poppins', fontWeight: 500, fontSize: 14, color: 'rgba(255,255,255,0.78)', letterSpacing: '0.02em'}}>{kind === 'apple' ? 'Baixe na' : 'Disponível no'}</div>
      <div style={{fontFamily: 'Poppins', fontWeight: 600, fontSize: 24, color: '#FFFFFF', marginTop: 4, letterSpacing: '-0.01em'}}>{kind === 'apple' ? 'App Store' : 'Google Play'}</div>
    </div>
  </div>
);

const FixedBrandPanel: React.FC = () => (
  <>
    {/* logo: ícone oficial arredondado + nome em Poppins */}
    <div style={{position: 'absolute', left: 80, top: 60, display: 'flex', alignItems: 'center', gap: 22}}>
      <div style={{width: 92, height: 92, borderRadius: '23.5%', overflow: 'hidden', boxShadow: '0 6px 14px -8px rgba(28,62,82,0.4)'}}>
        <Img src={staticFile(ASSETS.logo)} style={{display: 'block', width: '100%', height: '100%'}} />
      </div>
      <span style={{fontFamily: 'Poppins', fontWeight: 600, fontSize: 62, color: COLOR.petrol, letterSpacing: '-0.025em', lineHeight: 1}}>tneve</span>
    </div>
    {/* headline: elemento tipográfico principal */}
    <div style={{position: 'absolute', left: 74, top: 184, fontFamily: 'Poppins', fontWeight: 800, fontSize: HEAD, lineHeight: 1.02, letterSpacing: '-0.032em', wordSpacing: '0.04em', color: COLOR.petrol, whiteSpace: 'nowrap'}}>
      <div>{COPY.headline[0]}</div>
      <div>{COPY.headline[1]}<span style={{color: COLOR.pinkText}}>{COPY.headline[2]}</span></div>
    </div>
    <div style={{position: 'absolute', left: 80, top: 410, width: 780, fontFamily: 'Poppins', fontWeight: 500, fontSize: 43, lineHeight: 1.26, color: COLOR.ink2, letterSpacing: '-0.015em'}}>
      Descubra <b style={{fontWeight: 700, color: COLOR.petrol}}>eventos, lugares</b><br /><b style={{fontWeight: 700, color: COLOR.petrol}}>e experiências</b> perto de você.
    </div>
    <QRCodeBlock />
  </>
);

const HEAD = 100;
const QR = {x: 80, y: 548, img: 336, pad: 12, band: 64};
const COLX = QR.x + QR.img + QR.pad * 2 + 40; // coluna ao lado do QR
const QRCodeBlock: React.FC = () => {
  const w = QR.img + QR.pad * 2;
  const bottom = QR.y + QR.band + w;
  return (
    <>
      <div style={{position: 'absolute', left: QR.x, top: QR.y, width: w, borderRadius: 34, overflow: 'hidden', background: COLOR.white,
        boxShadow: '0 1px 2px rgba(28,62,82,0.06), 0 10px 24px -14px rgba(28,62,82,0.22)'}}>
        <div style={{height: QR.band, background: COLOR.petrol, display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontFamily: 'Poppins', fontWeight: 600, fontSize: 32, color: COLOR.white, letterSpacing: '-0.01em'}}>{COPY.cta}</div>
        <div style={{padding: QR.pad, background: COLOR.white}}>
          <Img src={staticFile(ASSETS.qr)} style={{display: 'block', width: QR.img, height: QR.img}} />
        </div>
      </div>
      {/* instrução: seta e texto como um só bloco, alinhado ao topo do QR */}
      <div style={{position: 'absolute', left: COLX, top: QR.y + 4, display: 'flex', alignItems: 'flex-start', gap: 18}}>
        <div style={{width: 64, height: 64, flexShrink: 0, borderRadius: 32, background: COLOR.cyanV, display: 'flex', alignItems: 'center', justifyContent: 'center',
          boxShadow: '0 8px 16px -10px rgba(40,188,211,0.7)', marginTop: 2}}>
          <Icon name="arrowLeft" size={34} color={COLOR.white} stroke={2.8} />
        </div>
        <div style={{fontFamily: 'Poppins', fontWeight: 600, fontSize: 40, lineHeight: 1.16, color: COLOR.petrol, letterSpacing: '-0.02em'}}>
          Aponte a<br />câmera do<br />celular.
        </div>
      </div>
      {/* lojas */}
      <div style={{position: 'absolute', left: COLX, top: bottom - 66 - 72 - 18 - 66, display: 'flex', gap: 12}}>
        <StoreBadge kind="apple" w={172} />
        <StoreBadge kind="play" w={188} />
      </div>
      {/* site + Instagram */}
      <div style={{position: 'absolute', left: COLX, top: bottom - 66 - 72, height: 66, padding: '0 28px 0 18px', borderRadius: 33, background: '#E6F6F9',
        boxShadow: 'inset 0 0 0 2px rgba(40,188,211,0.28)', display: 'flex', alignItems: 'center', gap: 12}}>
        <Icon name="globe" size={30} color={COLOR.petrol} stroke={2.1} />
        <span style={{fontFamily: 'Poppins', fontWeight: 600, fontSize: 34, color: COLOR.petrol, letterSpacing: '-0.015em'}}>{COPY.site}</span>
      </div>
      <div style={{position: 'absolute', left: COLX + 4, top: bottom - 52, height: 52, display: 'flex', alignItems: 'center', gap: 12}}>
        <Icon name="instagram" size={32} color={COLOR.pinkText} stroke={2.1} />
        <span style={{fontFamily: 'Poppins', fontWeight: 600, fontSize: 32, color: COLOR.petrol, letterSpacing: '-0.015em'}}>{COPY.instagram}</span>
      </div>
    </>
  );
};

// ---------------------------------------------------------------------------
// Componentes flutuantes (sistema único, formatos variados)
// ---------------------------------------------------------------------------
const EDGE = 'inset 0 -5px 0 rgba(28,62,82,0.06), inset 0 2px 0 rgba(255,255,255,0.9)';
const Pill: React.FC<{c: Extract<Comp, {kind: 'pill'}>}> = ({c}) => (
  <div style={{display: 'flex', alignItems: 'center', gap: 22, height: 116, padding: '0 44px 0 16px', borderRadius: 58, background: '#FFFFFF', whiteSpace: 'nowrap', boxShadow: EDGE}}>
    <div style={{width: 84, height: 84, borderRadius: 42, background: c.tone, display: 'flex', alignItems: 'center', justifyContent: 'center',
      boxShadow: 'inset 0 -4px 0 rgba(28,62,82,0.12), inset 0 3px 0 rgba(255,255,255,0.35)'}}>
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
    <div style={{position: 'relative', width: w, height: h}}>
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
  <svg width={size} height={size * 1.3} viewBox="0 0 40 52" style={{display: 'block', overflow: 'visible'}}>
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
      <div style={{width: c.size, height: c.size, borderRadius: c.size * 0.3, background: c.tone, display: 'flex', alignItems: 'center', justifyContent: 'center',
        boxShadow: 'inset 0 -6px 0 rgba(28,62,82,0.12), inset 0 3px 0 rgba(255,255,255,0.35)'}}>
        <Icon name={c.icon} size={c.size * 0.48} color={COLOR.petrol} stroke={2.1} />
      </div>
    );
  }
  if (c.kind === 'rings') {
    const s = c.size;
    return (
      <svg width={s} height={s} viewBox="-50 -50 100 100" style={{display: 'block', overflow: 'visible'}}>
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
      <svg width={260} height={150} style={{display: 'block', overflow: 'visible'}}>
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
      padding: '0 0 38px', boxSizing: 'border-box', boxShadow: EDGE}}>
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

/** Zoom interno 100%→104% em toda a vida da foto (entrada + 6 s), com deriva própria; a moldura não se move. */
const Photo: React.FC<{s: Scene; age: number; clip?: string; dim?: number; opacity?: number}> = ({s, age, clip, dim = 0, opacity = 1}) => {
  const life = Math.min(1, Math.max(0, age / (D + TR)));
  const k = life * life * (3 - 2 * life) * 0.35 + life * 0.65; // quase linear, sem trancos nas pontas
  const z = (s.zoom ?? 1) * (1 + 0.04 * k);
  const [dx, dy] = s.drift ?? [0, 0];
  return (
    <div style={{position: 'absolute', left: FRAME_BOX.x, top: FRAME_BOX.y, width: FRAME_BOX.w, height: FRAME_BOX.h, overflow: 'hidden', clipPath: clip, opacity}}>
      <Img src={staticFile(s.photo)} style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: s.focus, filter: s.filter,
        transform: `translate(${dx * k}px, ${dy * k}px) scale(${z})`, transformOrigin: s.focus}} />
      {dim > 0 ? <div style={{position: 'absolute', inset: 0, background: `rgba(16,30,40,${dim})`}} /> : null}
    </div>
  );
};

/** Máscara orgânica: blob de contorno ondulado que cresce a partir da origem da cena. */
const blobPath = (cx: number, cy: number, r: number, phase: number) => {
  const n = 64;
  let d = '';
  for (let k = 0; k <= n; k++) {
    const a = (k / n) * Math.PI * 2;
    const rr = r * (1 + 0.11 * Math.sin(3 * a + phase) + 0.07 * Math.sin(5 * a - phase * 1.3) + 0.04 * Math.sin(2 * a + 1.7));
    d += `${k ? 'L' : 'M'}${(cx + Math.cos(a) * rr).toFixed(1)} ${(cy + Math.sin(a) * rr).toFixed(1)}`;
  }
  return d + 'Z';
};

/** Flutuação lenta e periódica no loop (sem emendas): soma de senos com períodos que dividem o total. */
const floatXY = (phi: number, seed: number, amp: number) => ({
  x: amp * (0.6 * Math.sin(phi * 7 + seed * 1.9) + 0.4 * Math.sin(phi * 11 + seed * 3.3)),
  y: amp * (0.6 * Math.cos(phi * 6 + seed * 2.3) + 0.4 * Math.sin(phi * 9 + seed * 0.7)),
});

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
  const trE = Easing.bezier(0.45, 0, 0.2, 1)(tr); // crescimento mais uniforme da máscara
  const colE = EASE.inOut(Math.min(1, Math.max(0, local / (TR + 0.25)))); // cor um pouco mais longa que a foto
  const col = (k: 'a' | 'b' | 'pattern') => mixHex2(prev[k], cur[k], colE);
  const swell = Math.sin(Math.PI * colE);

  // ---- transição: blob orgânico + dissolução suave nas bordas (feather) + leve "respiro" da foto antiga
  const ox = cur.origin.x - FRAME_BOX.x;
  const oy = cur.origin.y - FRAME_BOX.y;
  const R = trE * 1450;
  const blob = blobPath(ox, oy, R, slot * 1.3 + trE * 1.2);
  const newOpacity = Math.min(1, 0.35 + tr * 1.6);

  // planos de profundidade: fundo (formas) ~ lento; foto ~ fixa; componentes ~ mais amplos
  const fA = floatXY(phi, 1, 7);
  const fB = floatXY(phi, 4, 9);
  const fP = floatXY(phi, 7, 5);

  return (
    <FontGate>
      <AbsoluteFill style={{background: COLOR.bg}}>
        {/* ===== plano de fundo (formas de apoio; se movem pouco) ===== */}
        <div style={{position: 'absolute', inset: 0, transform: `translate(${fP.x}px, ${fP.y}px)`}}>
          <Pattern cx={1840} cy={470} r={290} color={col('pattern')} opacity={0.42} seed={11} rot={3 * Math.sin(phi * 3) + 6 * swell} />
        </div>
        {(() => {
          const L = 1000 - 190 + fA.x;
          const Tp = 214 - 190 + fA.y;
          const spread = colE * 1900;
          return (
            <div style={{position: 'absolute', left: L, top: Tp, width: 380, height: 380, borderRadius: '50%', overflow: 'hidden', background: prev.a,
              transform: `scale(${1 + 0.04 * swell})`}}>
              <div style={{position: 'absolute', inset: 0, background: cur.a, clipPath: colE < 1 ? `circle(${spread}px at ${cur.origin.x - L}px ${cur.origin.y - Tp}px)` : undefined}} />
            </div>
          );
        })()}
        <div style={{position: 'absolute', left: 1770 - 220 + fB.x, top: 950 - 180 + fB.y, width: 440, height: 360, borderRadius: 160, overflow: 'hidden', background: prev.b,
          transform: `rotate(${-14 + 2.5 * Math.sin(phi * 2) + 4 * swell}deg)`}}>
          <div style={{position: 'absolute', inset: 0, background: cur.b,
            clipPath: colE < 1 ? `circle(${colE * 1900}px at ${cur.origin.x - (1770 - 220 + fB.x)}px ${cur.origin.y - (950 - 180 + fB.y)}px)` : undefined}} />
          <svg width={440} height={360} style={{position: 'absolute', inset: 0}}>
            <g fill="none" stroke={mixHex2(cur.b, COLOR.petrol, 0.16)} strokeWidth={9} strokeLinecap="round" opacity={0.55}
              transform={`translate(${-30 * Math.sin(phi * 4)} 0) rotate(${5 * Math.sin(phi)} 220 180)`}>
              {[0, 1, 2, 3, 4, 5].map((k) => (
                <path key={k} d={`M -80 ${40 + k * 56} C 20 ${10 + k * 56}, 100 ${80 + k * 56}, 200 ${40 + k * 56} S 380 ${10 + k * 56}, 480 ${50 + k * 56} S 640 ${10 + k * 56}, 740 ${40 + k * 56}`} />
              ))}
            </g>
          </svg>
        </div>

        {/* ===== foto principal: moldura imóvel, sombra leve ===== */}
        <div style={{position: 'absolute', inset: 0, filter: 'drop-shadow(0 18px 26px rgba(28,62,82,0.16)) drop-shadow(0 2px 4px rgba(28,62,82,0.06))'}}>
          <div style={{position: 'absolute', inset: 0, clipPath: `path('${FRAME_D}')`}}>
            {tr < 1 ? <Photo s={prev} age={D + local} dim={0.06 * trE} /> : null}
            {tr < 1 ? (
              <>
                {/* halo cromático da próxima cena precede a foto */}
                <svg width={FRAME_BOX.w} height={FRAME_BOX.h} style={{position: 'absolute', left: FRAME_BOX.x, top: FRAME_BOX.y}}>
                  <defs><filter id="soft" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="22" /></filter></defs>
                  <path d={blobPath(ox, oy, R * 1.12 + 40, slot * 1.3 + trE * 1.2 + 0.4)} fill={cur.a} opacity={0.55 * (1 - trE) * Math.min(1, tr * 6)} filter="url(#soft)" />
                </svg>
                <div style={{position: 'absolute', inset: 0, WebkitMaskImage: `url("data:image/svg+xml;utf8,${encodeURIComponent(
                  `<svg xmlns='http://www.w3.org/2000/svg' width='1920' height='1080'><defs><filter id='f' x='-20%' y='-20%' width='140%' height='140%'><feGaussianBlur stdDeviation='26'/></filter></defs><path transform='translate(${FRAME_BOX.x} ${FRAME_BOX.y})' d='${blob}' fill='white' filter='url(%23f)'/></svg>`,
                ).replace(/%2523/g, '%23')}")`, WebkitMaskSize: '1920px 1080px', WebkitMaskRepeat: 'no-repeat'}}>
                  <Photo s={cur} age={local} opacity={newOpacity} />
                </div>
              </>
            ) : <Photo s={cur} age={local} />}
          </div>
        </div>

        {/* anel de acento (plano intermediário) */}
        <svg width={1920} height={1080} style={{position: 'absolute', inset: 0, transform: `translate(${fA.x * 0.6}px, ${fA.y * 0.6}px)`}}>
          <circle cx={1004} cy={906} r={176} fill="none" stroke={col('b')} strokeWidth={9} strokeLinecap="round" pathLength={1}
            strokeDasharray={`${0.3 + 0.04 * Math.sin(phi * 2)} 1`} transform={`rotate(${96 + 10 * Math.sin(phi * 3) + 20 * swell} 1004 906)`} />
        </svg>

        {/* ===== componentes 2.5D: emergem da foto, flutuam, com sombra de contato ===== */}
        {cur.comps.map((c, k) => {
          const start = slot * D + TR * 0.55 + k * 0.18;
          const e = sp(frame, fps, start, SPRING.soft);
          if (e <= 0) return null;
          const out = pr(frame, fps, slot * D + D - 0.55 + k * 0.08, slot * D + D - 0.12 + k * 0.08, EASE.inOut);
          const depth = k === 0 ? 1 : 0.7; // o card principal está mais perto do espectador
          const from = {x: (frameCenter.x - c.x) * 0.16, y: (frameCenter.y - c.y) * 0.16};
          const fl = floatXY(phi, 10 + k * 5, 6 * depth);
          const lift = 18 * depth + fl.y * 0.6; // altura sobre a foto → distância da sombra
          const tiltX = 8 * (1 - e) + 2.2 * Math.sin(phi * 5 + k);
          const tiltY = (k ? -1 : 1) * (10 * (1 - e) + 2.5 * Math.sin(phi * 4 + k * 2));
          const op = Math.min(1, e * 1.6) * (1 - out);
          const tx = lerp(e, from.x, 0) + fl.x;
          const ty = lerp(e, from.y, 0) + fl.y - 18 * out;
          return (
            <React.Fragment key={`${cur.id}-${k}`}>
              {/* sombra de contato: suave, desloca e abre conforme a altura */}
              <div style={{position: 'absolute', left: c.x + tx + 30, top: c.y + ty + lift + (c.kind === 'pin' ? c.size * 1.15 : c.kind === 'rings' ? c.size * 0.8 : 70),
                width: c.kind === 'pill' ? 420 : c.kind === 'ticket' ? 480 : 120, height: 34, borderRadius: '50%',
                background: 'radial-gradient(closest-side, rgba(28,62,82,0.32), rgba(28,62,82,0))', opacity: op * (0.75 - 0.25 * (lift / 30)),
                filter: `blur(${8 + lift * 0.4}px)`, transform: `rotate(${c.rot}deg) scaleX(${0.9 + 0.1 * e})`}} />
              <div style={{position: 'absolute', left: c.x, top: c.y, opacity: op, transformOrigin: '50% 60%',
                filter: e < 0.98 ? `blur(${(1 - e) * 6}px)` : undefined,
                transform: `translate(${tx}px, ${ty}px) perspective(1400px) rotateX(${tiltX}deg) rotateY(${tiltY}deg) rotate(${lerp(e, c.rot * 0.3, c.rot)}deg) scale(${lerp(e, 0.88, 1) * (1 - 0.04 * out)})`}}>
                <div style={{filter: `drop-shadow(0 ${10 + lift * 0.5}px ${16 + lift * 0.6}px rgba(28,62,82,${0.14 + 0.04 * depth}))`}}>
                  <FloatingExperienceCard c={c} sec={t} local={local} k={k} />
                </div>
              </div>
            </React.Fragment>
          );
        })}

        {/* ===== região esquerda: fixa durante todo o loop ===== */}
        <FixedBrandPanel />
      </AbsoluteFill>
    </FontGate>
  );
};

export const HOTEL_FRAMES = Math.round(TOTAL_S * HOTEL.FPS);
