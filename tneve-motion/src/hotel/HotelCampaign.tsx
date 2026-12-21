import React, {createContext, useContext} from 'react';
import {AbsoluteFill, Easing, Img, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {Icon} from '../campaign/Icons';
import {EASE, lerp, pr, sp, SPRING} from '../campaign/motion';
import {FontGate} from '../components/FontGate';
import {ASSETS, COLOR, Comp, COPY, FRAME, FRAME_BOX, HOTEL, mixHex2, Scene, SCENES, TOTAL_S} from './config';

// ---------------------------------------------------------------------------
// Layout: horizontal (TV 16:9, original) e vertical (9:16). A região dinâmica é a mesma
// composição, reposicionada/escalada a partir da moldura horizontal (s = escala).
// ---------------------------------------------------------------------------
type Layout = {W: number; H: number; vertical: boolean; s: number; box: {x: number; y: number; w: number; h: number}; frameD: string;
  map: (x: number, y: number) => {x: number; y: number}; comp: (c: Comp) => {x: number; y: number}};
const mkLayout = (vertical: boolean): Layout => {
  const s = vertical ? 0.8 : 1;
  const ox = vertical ? 300 : FRAME_BOX.x;
  const oy = vertical ? 618 : FRAME_BOX.y;
  const W = vertical ? 1080 : 1920;
  const map = (x: number, y: number) => ({x: ox + (x - FRAME_BOX.x) * s, y: oy + (y - FRAME_BOX.y) * s});
  const width = (c: Comp) => (c.kind === 'segment' ? 540 : c.kind === 'ticket' ? 540 : c.kind === 'rings' ? c.size : c.kind === 'speed' ? 260 : c.kind === 'pill' ? 0 : c.kind === 'eq' ? 150 : c.size);
  return {
    W, H: vertical ? 1920 : 1080, vertical, s, map,
    box: {x: ox, y: oy, w: FRAME_BOX.w * s, h: FRAME_BOX.h * s},
    frameD: roundedPoly(FRAME.map(([x, y, r]) => { const m = map(x, y); return [m.x, m.y, r * s] as [number, number, number]; })),
    comp: (c) => {
      if (!vertical) return {x: c.x, y: c.y};
      const m = map(c.x, c.y);
      // cards principais ancoram na borda esquerda (transbordam a moldura, como na versão horizontal)
      const x = c.kind === 'pill' || c.kind === 'ticket' ? Math.max(84, m.x - 22) : Math.min(m.x, W - 44 - width(c));
      return {x, y: m.y};
    },
  };
};
const LayoutCtx = createContext<Layout>(null as unknown as Layout);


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
    <svg width={useContext(LayoutCtx).W} height={useContext(LayoutCtx).H} style={{position: 'absolute', inset: 0, opacity}}>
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
const DarkCtx = createContext(false);
/** Tema escuro (azul-oceano): só cores; layout, tipografia e animações idênticos à versão clara. */
const DK = {bg: '#0C4055', title: '#F9FAFD', pink: '#F7889E', sub: '#E0EDF2', strong: '#FFFFFF', cyanLight: '#7ADCEC', icon: '#9FC0D6'};
const FixedBrandPanel: React.FC = () => {
  const dark = useContext(DarkCtx);
  return (
  <>
    {/* logo oficial */}
    <div style={{position: 'absolute', left: 80, top: 66, display: 'flex', alignItems: 'center', gap: 20}}>
      <div style={{width: 84, height: 84, borderRadius: '23.5%', overflow: 'hidden', boxShadow: dark ? '0 0 0 2.5px rgba(249,250,253,0.28), 0 8px 18px -8px rgba(0,14,22,0.6)' : '0 4px 10px -6px rgba(28,62,82,0.35)'}}>
        <Img src={staticFile(ASSETS.logo)} style={{display: 'block', width: '100%', height: '100%'}} />
      </div>
      <span style={{fontFamily: 'Poppins', fontWeight: 600, fontSize: 56, color: dark ? DK.title : COLOR.petrol, letterSpacing: '-0.025em', lineHeight: 1}}>tneve</span>
    </div>

    {/* título */}
    <div style={{position: 'absolute', left: 76, top: 206, fontFamily: 'Poppins', fontWeight: 600, fontSize: 106, lineHeight: 1.0, letterSpacing: '-0.042em',
      color: dark ? DK.title : COLOR.petrol, whiteSpace: 'nowrap'}}>
      <div>{COPY.headline[0]}</div>
      <div>{COPY.headline[1]}<span style={{color: dark ? DK.pink : COLOR.pinkText, fontWeight: 700}}>{COPY.headline[2]}</span></div>
    </div>

    {/* subtítulo */}
    <div style={{position: 'absolute', left: 80, top: 452, width: 700, fontFamily: 'Poppins', fontWeight: 400, fontSize: 37, lineHeight: 1.36, color: dark ? DK.sub : COLOR.ink2, letterSpacing: '-0.012em'}}>
      Descubra <span style={{fontWeight: 500, color: dark ? DK.strong : COLOR.petrol}}>eventos, lugares e experiências</span> perto de você.
    </div>

    <QRCodeBlock />
  </>
  );
};

const QR = {x: 80, y: 600, img: 316, pad: 14, band: 56};
const QRCodeBlock: React.FC = () => {
  const dark = useContext(DarkCtx);
  const w = QR.img + QR.pad * 2;
  const bottom = QR.y + QR.band + w; // 986
  const cx = QR.x + w + 52; // coluna de texto ao lado do QR
  return (
    <>
      {/* cartão do QR (arquivo oficial, fundo branco, margem preservada) */}
      <div style={{position: 'absolute', left: QR.x, top: QR.y, width: w, borderRadius: 30, overflow: 'hidden', background: COLOR.white,
        boxShadow: dark ? '0 2px 4px rgba(0,14,22,0.25), 0 22px 44px -22px rgba(0,14,22,0.6)' : '0 1px 2px rgba(28,62,82,0.05), 0 14px 30px -20px rgba(28,62,82,0.28)'}}>
        <div style={{height: QR.band, background: dark ? COLOR.cyanV : COLOR.petrol, display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontFamily: 'Poppins', fontWeight: 600, fontSize: 28, color: dark ? '#0B3142' : COLOR.white, letterSpacing: '-0.005em'}}>{COPY.cta}</div>
        <div style={{padding: QR.pad, background: COLOR.white}}>
          <Img src={staticFile(ASSETS.qr)} style={{display: 'block', width: QR.img, height: QR.img}} />
        </div>
      </div>

      {/* instrução: botão circular com seta (aponta para o QR) e texto logo abaixo */}
      <div style={{position: 'absolute', left: cx, top: QR.y + QR.band + 26}}>
        <div style={{width: 76, height: 76, borderRadius: 38, background: dark ? DK.title : COLOR.cyanV, display: 'flex', alignItems: 'center', justifyContent: 'center',
          boxShadow: dark ? '0 12px 22px -12px rgba(0,14,22,0.6)' : '0 10px 20px -12px rgba(40,188,211,0.75)'}}>
          <Icon name="arrowLeft" size={38} color={dark ? '#0B3142' : COLOR.white} stroke={2.6} />
        </div>
        <div style={{marginTop: 26, fontFamily: 'Poppins', fontWeight: 500, fontSize: 38, lineHeight: 1.22, color: dark ? DK.title : COLOR.petrol, letterSpacing: '-0.018em', whiteSpace: 'nowrap'}}>
          Aponte a câmera<br />do <span style={{color: dark ? DK.cyanLight : COLOR.cyanText}}>celular.</span>
        </div>
      </div>

      {/* rodapé discreto: site e Instagram */}
      <div style={{position: 'absolute', left: cx, top: bottom - 96, fontFamily: 'Poppins', fontWeight: 500, fontSize: 29, color: dark ? DK.sub : COLOR.petrol, letterSpacing: '-0.01em', lineHeight: 1}}>
        <div style={{display: 'flex', alignItems: 'center', gap: 14, height: 40}}>
          <Icon name="globe" size={27} color={dark ? DK.icon : COLOR.muted} stroke={2} />{COPY.site}
        </div>
        <div style={{display: 'flex', alignItems: 'center', gap: 14, height: 40, marginTop: 14}}>
          <Icon name="instagram" size={27} color={dark ? DK.icon : COLOR.muted} stroke={2} />{COPY.instagram}
        </div>
      </div>
    </>
  );
};

/** Versão vertical (9:16): marca e título no topo, QR + instrução na base. Tudo estático. */
const QRV = {x: 80, y: 1374, img: 404, pad: 16, band: 62};
const VerticalBrandPanel: React.FC = () => {
  const dark = useContext(DarkCtx);
  const w = QRV.img + QRV.pad * 2;
  const bottom = QRV.y + QRV.band + w;
  const cx = QRV.x + w + 56;
  return (
    <>
      <div style={{position: 'absolute', left: 80, top: 76, display: 'flex', alignItems: 'center', gap: 26}}>
        <div style={{width: 118, height: 118, borderRadius: '23.5%', overflow: 'hidden', boxShadow: dark ? '0 0 0 2.5px rgba(249,250,253,0.28), 0 8px 18px -8px rgba(0,14,22,0.6)' : '0 4px 10px -6px rgba(28,62,82,0.35)'}}>
          <Img src={staticFile(ASSETS.logo)} style={{display: 'block', width: '100%', height: '100%'}} />
        </div>
        <span style={{fontFamily: 'Poppins', fontWeight: 600, fontSize: 78, color: dark ? DK.title : COLOR.petrol, letterSpacing: '-0.025em', lineHeight: 1}}>tneve</span>
      </div>

      <div style={{position: 'absolute', left: 74, top: 240, fontFamily: 'Poppins', fontWeight: 600, fontSize: 118, lineHeight: 1.0, letterSpacing: '-0.042em',
        color: dark ? DK.title : COLOR.petrol, whiteSpace: 'nowrap'}}>
        <div>{COPY.headline[0]}</div>
        <div>{COPY.headline[1]}<span style={{color: dark ? DK.pink : COLOR.pinkText, fontWeight: 700}}>{COPY.headline[2]}</span></div>
      </div>

      <div style={{position: 'absolute', left: 80, top: 498, width: 760, fontFamily: 'Poppins', fontWeight: 400, fontSize: 38, lineHeight: 1.36, color: dark ? DK.sub : COLOR.ink2, letterSpacing: '-0.012em'}}>
        Descubra <span style={{fontWeight: 500, color: dark ? DK.strong : COLOR.petrol}}>eventos, lugares e experiências</span> perto de você.
      </div>

      <div style={{position: 'absolute', left: QRV.x, top: QRV.y, width: w, borderRadius: 32, overflow: 'hidden', background: COLOR.white,
        boxShadow: dark ? '0 2px 4px rgba(0,14,22,0.25), 0 22px 44px -22px rgba(0,14,22,0.6)' : '0 1px 2px rgba(28,62,82,0.05), 0 14px 30px -20px rgba(28,62,82,0.28)'}}>
        <div style={{height: QRV.band, background: dark ? COLOR.cyanV : COLOR.petrol, display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontFamily: 'Poppins', fontWeight: 600, fontSize: 34, color: dark ? '#0B3142' : COLOR.white, letterSpacing: '-0.005em'}}>{COPY.cta}</div>
        <div style={{padding: QRV.pad, background: COLOR.white}}>
          <Img src={staticFile(ASSETS.qrV)} style={{display: 'block', width: QRV.img, height: QRV.img}} />
        </div>
      </div>

      <div style={{position: 'absolute', left: cx, top: QRV.y + QRV.band + 30}}>
        <div style={{width: 76, height: 76, borderRadius: 38, background: dark ? DK.title : COLOR.cyanV, display: 'flex', alignItems: 'center', justifyContent: 'center',
          boxShadow: dark ? '0 12px 22px -12px rgba(0,14,22,0.6)' : '0 10px 20px -12px rgba(40,188,211,0.75)'}}>
          <Icon name="arrowLeft" size={38} color={dark ? '#0B3142' : COLOR.white} stroke={2.6} />
        </div>
        <div style={{marginTop: 28, fontFamily: 'Poppins', fontWeight: 500, fontSize: 44, lineHeight: 1.22, color: dark ? DK.title : COLOR.petrol, letterSpacing: '-0.018em', whiteSpace: 'nowrap'}}>
          Aponte a câmera<br />do <span style={{color: dark ? DK.cyanLight : COLOR.cyanText}}>celular.</span>
        </div>
      </div>

      <div style={{position: 'absolute', left: cx, top: bottom - 104, fontFamily: 'Poppins', fontWeight: 500, fontSize: 33, color: dark ? DK.sub : COLOR.petrol, letterSpacing: '-0.01em', lineHeight: 1}}>
        <div style={{display: 'flex', alignItems: 'center', gap: 14, height: 40}}>
          <Icon name="globe" size={27} color={dark ? DK.icon : COLOR.muted} stroke={2} />{COPY.site}
        </div>
        <div style={{display: 'flex', alignItems: 'center', gap: 14, height: 40, marginTop: 14}}>
          <Icon name="instagram" size={27} color={dark ? DK.icon : COLOR.muted} stroke={2} />{COPY.instagram}
        </div>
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
  if (c.kind === 'segment') {
    return (
      <div style={{display: 'flex', gap: 6, padding: 8, borderRadius: 48, background: '#FFFFFF', boxShadow: EDGE}}>
        {['Antes', 'Agora', 'Depois'].map((t) => (
          <div key={t} style={{height: 72, padding: '0 30px', borderRadius: 36, display: 'flex', alignItems: 'center', fontFamily: 'Poppins', fontWeight: 600, fontSize: 30,
            letterSpacing: '-0.01em', background: t === 'Agora' ? c.tone : 'transparent', color: t === 'Agora' ? COLOR.petrol : '#5E6A75'}}>{t}</div>
        ))}
      </div>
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

/** Zoom interno 100%→104% em toda a vida da foto (entrada + 6 s), com deriva própria; a moldura não se move. */
/** Pin oficial do mapa do TNEVE: gota azul-petróleo com ponto branco. */
const OfficialPin: React.FC<{w: number}> = ({w}) => (
  <svg width={w} height={w * 1.38} viewBox="0 0 29 40" style={{display: 'block', overflow: 'visible'}}>
    <path d="M14.5 39.5 C14.5 39.5 1.5 24.5 1.5 14.5 A13 13 0 0 1 27.5 14.5 C27.5 24.5 14.5 39.5 14.5 39.5 Z" fill="#1C3E52" stroke="rgba(255,255,255,0.55)" strokeWidth={1} />
    <circle cx="14.5" cy="14" r="4.6" fill="#FFFFFF" />
  </svg>
);

/** Pins caem um a um (mola, sombra de contato); o último — na orla de Ponta Verde — é o destacado. */
const MapPins: React.FC<{pins: [number, number][]; age: number}> = ({pins, age}) => {
  const {fps} = useVideoConfig();
  const f = Math.round(age * fps);
  const PW = 38;
  return (
    <>
      {pins.map(([x, y], i) => {
        const hl = i === pins.length - 1;
        const at = 0.75 + i * 0.2 * (1 - 0.06 * i) + (hl ? 0.25 : 0);
        const d = sp(f, fps, at, SPRING.settle);
        if (d <= 0) return null;
        const w = hl ? PW * (1 + 0.16 * pr(f, fps, at + 0.35, at + 0.8, EASE.out)) : PW;
        const ring = (k: number) => {
          const r = pr(f, fps, at + 0.4 + k * 0.55, at + 1.6 + k * 0.55, EASE.out);
          return r > 0 && r < 1 ? (
            <div key={k} style={{position: 'absolute', left: x - 46, top: y - 18, width: 92, height: 36, borderRadius: '50%', border: `3px solid ${COLOR.cyanV}`,
              transform: `scale(${0.3 + 1.4 * r})`, opacity: 0.9 * (1 - r)}} />
          ) : null;
        };
        return (
          <React.Fragment key={i}>
            {hl ? [0, 1, 2].map(ring) : null}
            <div style={{position: 'absolute', left: x - 13, top: y - 4, width: 26, height: 8, borderRadius: '50%', background: 'rgba(20,40,55,0.32)', filter: 'blur(2px)',
              transform: `scale(${lerp(d, 0.4, 1)})`, opacity: Math.min(1, d * 1.5)}} />
            <div style={{position: 'absolute', left: x - w / 2, top: y - w * 1.38, transform: `translateY(${-60 * (1 - d)}px)`, transformOrigin: '50% 100%', opacity: Math.min(1, d * 3),
              filter: 'drop-shadow(0 4px 4px rgba(20,40,55,0.25))'}}>
              <OfficialPin w={w} />
            </div>
          </React.Fragment>
        );
      })}
    </>
  );
};

/** Zoom interno 100%→104% em toda a vida da foto (entrada + 6 s), com deriva própria; a moldura não se move. */
const Photo: React.FC<{s: Scene; age: number; clip?: string; dim?: number; opacity?: number}> = ({s, age, clip, dim = 0, opacity = 1}) => {
  const {box: FB, s: k0} = useContext(LayoutCtx);
  const life = Math.min(1, Math.max(0, age / (D + TR)));
  const k = life * life * (3 - 2 * life) * 0.35 + life * 0.65; // quase linear, sem trancos nas pontas
  const z = (s.zoom ?? 1) * (1 + 0.04 * k);
  const [dx, dy] = (s.drift ?? [0, 0]).map((v) => v * k0);
  return (
    <div style={{position: 'absolute', left: FB.x, top: FB.y, width: FB.w, height: FB.h, overflow: 'hidden', clipPath: clip, opacity}}>
      <div style={{position: 'absolute', inset: 0, transform: `translate(${dx * k}px, ${dy * k}px) scale(${z})`, transformOrigin: s.focus}}>
        <Img src={staticFile(s.photo)} style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: s.focus, filter: s.filter, display: 'block'}} />
        {s.pins ? <MapPins pins={s.pins.map(([x, y]) => [x * k0, y * k0] as [number, number])} age={age} /> : null}
      </div>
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

export const HotelCampaign: React.FC<{dark?: boolean; vertical?: boolean}> = ({dark = false, vertical = false}) => {
  const L = React.useMemo(() => mkLayout(vertical), [vertical]);
  const {box: FB, s: S, map: M} = L;
  const frameCenter = {x: FB.x + FB.w / 2, y: FB.y + FB.h / 2};
  const AR = vertical ? M(1010, 840) : M(1004, 906); // anel de acento
  const SH = dark ? '0,14,22' : '28,62,82';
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
  const O = M(cur.origin.x, cur.origin.y);
  const ox = O.x - FB.x;
  const oy = O.y - FB.y;
  const R = trE * 1450 * S;
  const blob = blobPath(ox, oy, R, slot * 1.3 + trE * 1.2);
  const newOpacity = Math.min(1, 0.35 + tr * 1.6);

  // planos de profundidade: fundo (formas) ~ lento; foto ~ fixa; componentes ~ mais amplos
  const fA = floatXY(phi, 1, 7);
  const fB = floatXY(phi, 4, 9);
  const fP = floatXY(phi, 7, 5);

  return (
    <FontGate>
      <LayoutCtx.Provider value={L}>
      <DarkCtx.Provider value={dark}>
      <AbsoluteFill style={{background: dark ? DK.bg : COLOR.bg}}>
        {dark ? (
          <AbsoluteFill style={{background: 'radial-gradient(70% 90% at 72% 46%, rgba(20,104,130,0.55), rgba(20,104,130,0) 70%), radial-gradient(60% 70% at 8% 100%, rgba(5,34,46,0.55), rgba(5,34,46,0) 70%)'}} />
        ) : null}
        {/* ===== plano de fundo (formas de apoio; se movem pouco) ===== */}
        <div style={{position: 'absolute', inset: 0, transform: `translate(${fP.x}px, ${fP.y}px)`}}>
          <Pattern cx={M(1840, 470).x} cy={M(1840, 470).y} r={290 * S} color={col('pattern')} opacity={dark ? 0.62 : 0.42} seed={11} rot={3 * Math.sin(phi * 3) + 6 * swell} />
        </div>
        {(() => {
          const C = vertical ? M(985, 318) : M(1000, 214);
          const Lx = C.x - 190 * S + fA.x;
          const Tp = C.y - 190 * S + fA.y;
          const spread = colE * 1900;
          return (
            <div style={{position: 'absolute', left: Lx, top: Tp, width: 380 * S, height: 380 * S, borderRadius: '50%', overflow: 'hidden', background: prev.a,
              transform: `scale(${1 + 0.04 * swell})`}}>
              <div style={{position: 'absolute', inset: 0, background: cur.a, clipPath: colE < 1 ? `circle(${spread}px at ${O.x - Lx}px ${O.y - Tp}px)` : undefined}} />
            </div>
          );
        })()}
        <div style={{position: 'absolute', left: M(1770, 950).x - 220 * S + fB.x, top: M(1770, 950).y - 180 * S + fB.y, width: 440 * S, height: 360 * S, borderRadius: 160 * S, overflow: 'hidden', background: prev.b,
          transform: `rotate(${-14 + 2.5 * Math.sin(phi * 2) + 4 * swell}deg)`}}>
          <div style={{position: 'absolute', inset: 0, background: cur.b,
            clipPath: colE < 1 ? `circle(${colE * 1900}px at ${O.x - (M(1770, 950).x - 220 * S + fB.x)}px ${O.y - (M(1770, 950).y - 180 * S + fB.y)}px)` : undefined}} />
          <svg width={440} height={360} style={{position: 'absolute', inset: 0, transformOrigin: '0 0', transform: `scale(${S})`}}>
            <g fill="none" stroke={mixHex2(cur.b, COLOR.petrol, 0.16)} strokeWidth={9} strokeLinecap="round" opacity={0.55}
              transform={`translate(${-30 * Math.sin(phi * 4)} 0) rotate(${5 * Math.sin(phi)} 220 180)`}>
              {[0, 1, 2, 3, 4, 5].map((k) => (
                <path key={k} d={`M -80 ${40 + k * 56} C 20 ${10 + k * 56}, 100 ${80 + k * 56}, 200 ${40 + k * 56} S 380 ${10 + k * 56}, 480 ${50 + k * 56} S 640 ${10 + k * 56}, 740 ${40 + k * 56}`} />
              ))}
            </g>
          </svg>
        </div>

        {/* ===== foto principal: moldura imóvel, sombra leve ===== */}
        <div style={{position: 'absolute', inset: 0, filter: dark ? 'drop-shadow(0 24px 34px rgba(0,14,22,0.45)) drop-shadow(0 2px 4px rgba(0,14,22,0.2))' : 'drop-shadow(0 18px 26px rgba(28,62,82,0.16)) drop-shadow(0 2px 4px rgba(28,62,82,0.06))'}}>
          <div style={{position: 'absolute', inset: 0, clipPath: `path('${L.frameD}')`}}>
            {tr < 1 ? <Photo s={prev} age={D + local} dim={0.06 * trE} /> : null}
            {tr < 1 ? (
              <>
                {/* halo cromático da próxima cena precede a foto */}
                <svg width={FB.w} height={FB.h} style={{position: 'absolute', left: FB.x, top: FB.y}}>
                  <defs><filter id="soft" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="22" /></filter></defs>
                  <path d={blobPath(ox, oy, R * 1.12 + 40, slot * 1.3 + trE * 1.2 + 0.4)} fill={cur.a} opacity={0.55 * (1 - trE) * Math.min(1, tr * 6)} filter="url(#soft)" />
                </svg>
                <div style={{position: 'absolute', inset: 0, WebkitMaskImage: `url("data:image/svg+xml;utf8,${encodeURIComponent(
                  `<svg xmlns='http://www.w3.org/2000/svg' width='${L.W}' height='${L.H}'><defs><filter id='f' x='-20%' y='-20%' width='140%' height='140%'><feGaussianBlur stdDeviation='26'/></filter></defs><path transform='translate(${FB.x} ${FB.y})' d='${blob}' fill='white' filter='url(%23f)'/></svg>`,
                ).replace(/%2523/g, '%23')}")`, WebkitMaskSize: `${L.W}px ${L.H}px`, WebkitMaskRepeat: 'no-repeat'}}>
                  <Photo s={cur} age={local} opacity={newOpacity} />
                </div>
              </>
            ) : <Photo s={cur} age={local} />}
          </div>
        </div>

        {/* anel de acento (plano intermediário) */}
                <svg width={L.W} height={L.H} style={{position: 'absolute', inset: 0, transform: `translate(${fA.x * 0.6}px, ${fA.y * 0.6}px)`}}>
          <circle cx={AR.x} cy={AR.y} r={176 * S} fill="none" stroke={col('b')} strokeWidth={9} strokeLinecap="round" pathLength={1}
            strokeDasharray={`${0.3 + 0.04 * Math.sin(phi * 2)} 1`} transform={`rotate(${96 + 10 * Math.sin(phi * 3) + 20 * swell} ${AR.x} ${AR.y})`} />
        </svg>

        {/* ===== componentes 2.5D: emergem da foto, flutuam, com sombra de contato ===== */}
        {cur.comps.map((c0, k) => {
          const c = {...c0, ...L.comp(c0)} as Comp;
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
                background: `radial-gradient(closest-side, rgba(${SH},${dark ? 0.55 : 0.32}), rgba(${SH},0))`, opacity: op * (0.75 - 0.25 * (lift / 30)),
                filter: `blur(${8 + lift * 0.4}px)`, transform: `rotate(${c.rot}deg) scaleX(${0.9 + 0.1 * e})`}} />
              <div style={{position: 'absolute', left: c.x, top: c.y, opacity: op, transformOrigin: '50% 60%',
                filter: e < 0.98 ? `blur(${(1 - e) * 6}px)` : undefined,
                transform: `translate(${tx}px, ${ty}px) perspective(1400px) rotateX(${tiltX}deg) rotateY(${tiltY}deg) rotate(${lerp(e, c.rot * 0.3, c.rot)}deg) scale(${lerp(e, 0.88, 1) * (1 - 0.04 * out)})`}}>
                <div style={{filter: `drop-shadow(0 ${10 + lift * 0.5}px ${16 + lift * 0.6}px rgba(${SH},${(dark ? 0.32 : 0.14) + 0.04 * depth}))`}}>
                  <FloatingExperienceCard c={c} sec={t} local={local} k={k} />
                </div>
              </div>
            </React.Fragment>
          );
        })}

        {/* ===== região esquerda: fixa durante todo o loop ===== */}
        {vertical ? <VerticalBrandPanel /> : <FixedBrandPanel />}
      </AbsoluteFill>
      </DarkCtx.Provider>
      </LayoutCtx.Provider>
    </FontGate>
  );
};

export const HOTEL_FRAMES = Math.round(TOTAL_S * HOTEL.FPS);
