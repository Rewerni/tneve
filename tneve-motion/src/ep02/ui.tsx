import React from 'react';
import {Img, staticFile} from 'remotion';
import {AnimatedCounter, CounterChange} from '../campaign/Counter';
import {Icon, IconName} from '../campaign/Icons';
import {lerp, mixHex} from '../campaign/motion';
import {TONE} from '../campaign/palette';
import {C} from '../theme/tokens';
import {EVENT2, OTHER_FRIENDS, PEOPLE, U} from './data';

// ============================================================================
// Interface do TNEVE reconstruída em camadas (pt × U). Medidas tiradas das capturas
// reais; dados pessoais substituídos pelos personagens fictícios.
// ============================================================================
export const p = (v: number) => v * U;
export const SCREEN = {w: 390, h: 844};
const INTER = 'Inter';
const POPPINS = 'Poppins';
const ink = '#1F3A4E';
const muted = '#8BA9C4';
const line = '#E3E9EF';

const abs = (x: number, y: number, w?: number, h?: number): React.CSSProperties => ({
  position: 'absolute', left: p(x), top: p(y), ...(w !== undefined ? {width: p(w)} : {}), ...(h !== undefined ? {height: p(h)} : {}),
});

// ---------------------------------------------------------------------------
export const Avatar: React.FC<{src?: string; letter?: string; size: number; ring?: number; ringColor?: string; style?: React.CSSProperties}> = ({
  src, letter, size, ring = 0, ringColor = '#FFFFFF', style,
}) => (
  <div style={{width: size, height: size, borderRadius: '50%', overflow: 'hidden', flexShrink: 0, background: C.petrol,
    boxShadow: ring ? `0 0 0 ${ring}px ${ringColor}` : undefined, display: 'flex', alignItems: 'center', justifyContent: 'center', ...style}}>
    {src ? <Img src={staticFile(src)} style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: '50% 35%', display: 'block'}} />
      : <span style={{fontFamily: INTER, fontWeight: 600, color: '#FFFFFF', fontSize: size * 0.38}}>{letter}</span>}
  </div>
);

/** Prefixo dos @ no app (floco/asterisco da marca). */
export const Snow: React.FC<{size: number; color: string}> = ({size, color}) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={1.7} strokeLinecap="round" style={{display: 'block'}}>
    <path d="M12 2v20M3.3 7l17.4 10M3.3 17l17.4-10" />
    <path d="M9.6 3.8 12 6.2l2.4-2.4M9.6 20.2 12 17.8l2.4 2.4" />
  </svg>
);

export const MapPin: React.FC<{color: string; w: number; dot?: string}> = ({color, w, dot = '#FFFFFF'}) => (
  <svg width={w} height={w * 1.3} viewBox="0 0 40 52" style={{display: 'block', overflow: 'visible'}}>
    <path d="M20 51 C20 51 3 31.5 3 20 A17 17 0 0 1 37 20 C37 31.5 20 51 20 51 Z" fill={color} />
    <circle cx="20" cy="20" r="7" fill={dot} />
  </svg>
);

// ---------------------------------------------------------------------------
// Mapa vetorial (estilo claro do mapa do app). Não é recorte de tile real.
// ---------------------------------------------------------------------------
export const VIEW = {x: 155, y: 150};
export const MAP_AREA = {y: 104, h: 496};
const COAST: [number, number][] = [[560, -60], [540, 80], [505, 200], [500, 290], [540, 360], [615, 420], [640, 470], [590, 520], [500, 580], [455, 680], [430, 860]];
const LAND = `M-80 -80 L${COAST.map(([x, y]) => `${x} ${y}`).join(' L')} L-80 860 Z`;
const COAST_ROAD = `M${COAST.map(([x, y]) => `${x - 14} ${y}`).join(' L')}`;
const streetFamily = (angle: number, spacing: number, count: number, major: number, minorW: number, majorW: number) => {
  const a = (angle * Math.PI) / 180;
  const d = [Math.cos(a), Math.sin(a)];
  const n = [-Math.sin(a), Math.cos(a)];
  const out: {d: string; w: number}[] = [];
  for (let i = -count; i <= count; i++) {
    const cx = 350 + n[0] * i * spacing;
    const cy = 400 + n[1] * i * spacing;
    out.push({d: `M${(cx - d[0] * 900).toFixed(1)} ${(cy - d[1] * 900).toFixed(1)} L${(cx + d[0] * 900).toFixed(1)} ${(cy + d[1] * 900).toFixed(1)}`, w: i % major === 0 ? majorW : minorW});
  }
  return out;
};
const STREETS = [...streetFamily(-14, 21, 26, 5, 2.6, 5.5), ...streetFamily(76, 25, 22, 4, 2.6, 5)];
const AVENUES = [...streetFamily(28, 160, 2, 1, 7, 7), ...streetFamily(-48, 210, 1, 1, 6, 6)];
const LABELS = [
  {t: 'MANGABEIRAS', x: 178, y: 312}, {t: 'JATIÚCA', x: 372, y: 318}, {t: 'PONTA VERDE', x: 420, y: 512},
  {t: 'POÇO', x: 230, y: 560}, {t: 'PAJUÇARA', x: 330, y: 636}, {t: 'JACINTINHO', x: 190, y: 196},
];
/** Pins de eventos públicos (genéricos) no mapa da Marina. */
export const PUBLIC_PINS: [number, number][] = [[286, 300], [300, 308], [262, 452], [455, 268]];
/** Local escolhido pelo Otávio = centro da área do mapa após o ajuste (pan final). */
export const FINAL_PAN = {x: -14, y: 10};

export const MapCanvas: React.FC<{pan: {x: number; y: number}; pinsOpacity: number}> = ({pan, pinsOpacity}) => {
  const vx = VIEW.x - pan.x;
  const vy = VIEW.y - pan.y;
  return (
    <svg width={p(SCREEN.w)} height={p(MAP_AREA.h)} viewBox={`${vx} ${vy} ${SCREEN.w} ${MAP_AREA.h}`} style={{position: 'absolute', left: 0, top: p(MAP_AREA.y), display: 'block'}}>
      <defs><clipPath id="land"><path d={LAND} /></clipPath></defs>
      <rect x={-200} y={-200} width={1200} height={1200} fill="#C5CCD3" />
      <path d={LAND} fill="#ECEEF0" />
      <g clipPath="url(#land)" stroke="#FFFFFF" strokeLinecap="round" fill="none">
        {STREETS.map((s, i) => <path key={i} d={s.d} strokeWidth={s.w} />)}
        {AVENUES.map((s, i) => <path key={`a${i}`} d={s.d} strokeWidth={s.w} />)}
        <path d={COAST_ROAD} strokeWidth={7} />
      </g>
      <path d={`M${COAST.map(([x, y]) => `${x} ${y}`).join(' L')}`} fill="none" stroke="#B5BDC5" strokeWidth={1.2} />
      {LABELS.map((l) => (
        <text key={l.t} x={l.x} y={l.y} textAnchor="middle" fontFamily={INTER} fontStyle="italic" fontWeight={500} fontSize={11.5} letterSpacing={1.4} fill="#58616B">{l.t}</text>
      ))}
      <g opacity={pinsOpacity}>
        {PUBLIC_PINS.map(([x, y], i) => (
          <g key={i} transform={`translate(${x - 12} ${y - 31})`}>
            <path d="M12 30.6 C12 30.6 1.8 18.9 1.8 12 A10.2 10.2 0 0 1 22.2 12 C22.2 18.9 12 30.6 12 30.6 Z" fill={C.petrol} />
            <circle cx={12} cy={12} r={4.2} fill="#FFFFFF" />
          </g>
        ))}
      </g>
    </svg>
  );
};

// ---------------------------------------------------------------------------
export const HeaderBar: React.FC<{bellAngle?: number; badge?: number}> = ({bellAngle = 0, badge = 0}) => (
  <div style={{...abs(0, 0, SCREEN.w, 104), background: '#FFFFFF', borderBottom: `${p(0.6)}px solid ${line}`}}>
    <Img src={staticFile('ep02/logo-symbol.png')} style={{...abs(18, 63, 38), height: p(30), objectFit: 'contain'}} />
    <div style={{...abs(60, 60), fontFamily: POPPINS, fontWeight: 700, fontSize: p(23), color: C.petrol, letterSpacing: '-0.02em'}}>tneve</div>
    <div style={{...abs(286, 57, 42, 42), borderRadius: '50%', background: '#EEF3F6', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
      <div style={{transform: `rotate(${bellAngle}deg)`, transformOrigin: '50% 8%'}}><Icon name="bell" size={p(20)} color={ink} stroke={2} /></div>
    </div>
    {badge > 0.01 ? (
      <div style={{...abs(314, 53, 17, 17), borderRadius: '50%', background: C.cyan, color: '#FFF', fontFamily: INTER, fontWeight: 700, fontSize: p(10.5),
        display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: `0 0 0 ${p(2)}px #FFFFFF`, transform: `scale(${badge})`, opacity: Math.min(1, badge * 1.5)}}>1</div>
    ) : null}
    <div style={{...abs(343, 66)}}><Icon name="menu" size={p(24)} color={ink} stroke={2} /></div>
  </div>
);

const Pill: React.FC<{style: React.CSSProperties; children: React.ReactNode}> = ({style, children}) => (
  <div style={{position: 'absolute', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: INTER, ...style}}>{children}</div>
);

/** Controles flutuantes sobre o mapa (versão web). */
export const MapChrome: React.FC<{fabScale?: number; fabGlow?: number}> = ({fabScale = 1, fabGlow = 0}) => (
  <>
    <div style={{...abs(12, 116, 366, 50), borderRadius: p(25), background: 'rgba(255,255,255,0.96)', boxShadow: `0 ${p(3)}px ${p(12)}px rgba(20,40,55,0.12)`}}>
      <div style={{...abs(14, 17)}}><Icon name="pin" size={p(16)} color={C.cyan} stroke={2} /></div>
      <div style={{...abs(34, 13), fontFamily: INTER, fontWeight: 700, fontSize: p(15), color: ink}}>Maceió</div>
      <div style={{...abs(92, 19)}}><Icon name="chevronDown" size={p(12)} color={ink} stroke={2.2} /></div>
      <div style={{...abs(116, 6, 244, 38), borderRadius: p(19), background: '#EEF2F5'}}>
        <div style={{...abs(12, 11)}}><Icon name="search" size={p(16)} color="#6B7A88" stroke={2} /></div>
        <div style={{...abs(36, 9), fontFamily: INTER, fontSize: p(15), color: '#94A3B8'}}>Busque locais</div>
        <div style={{...abs(186, 11)}}><Icon name="filter" size={p(16)} color={ink} stroke={1.8} /></div>
        <div style={{...abs(214, 11)}}><Icon name="calendar" size={p(16)} color={ink} stroke={1.8} /></div>
      </div>
    </div>
    <div style={{...abs(50, 176, 290, 40), borderRadius: p(20), background: 'rgba(255,255,255,0.96)', boxShadow: `0 ${p(2)}px ${p(10)}px rgba(20,40,55,0.1)`}}>
      {['Antes', 'Agora', 'Depois'].map((t, i) => (
        <Pill key={t} style={{left: p(4 + i * 94), top: p(4), width: p(94), height: p(32), borderRadius: p(16), background: i === 2 ? '#E2C27A' : 'transparent',
          fontWeight: 600, fontSize: p(14), color: i === 2 ? '#2B2A1E' : '#5E6A75'}}>{t}</Pill>
      ))}
    </div>
    {[['Hoje', 80, 44], ['Amanhã', 130, 66], ['Final de semana', 202, 114]].map(([t, x, w]) => (
      <Pill key={t as string} style={{left: p(x as number), top: p(224), width: p(w as number), height: p(26), borderRadius: p(13), background: 'rgba(255,255,255,0.92)',
        fontWeight: 600, fontSize: p(12.5), color: '#3F4A55', boxShadow: `0 ${p(1)}px ${p(4)}px rgba(20,40,55,0.08)`}}>{t as string}</Pill>
    ))}
    <div style={{...abs(349, 330, 32, 96), borderRadius: p(8), background: '#FFFFFF', boxShadow: `0 ${p(2)}px ${p(8)}px rgba(20,40,55,0.12)`}}>
      <div style={{...abs(7, 7)}}><Icon name="plus" size={p(18)} color={ink} stroke={2.4} /></div>
      <div style={{...abs(4, 32, 24), height: Math.max(1, p(0.6)), background: line}} />
      <div style={{...abs(7, 39)}}><Icon name="minus" size={p(18)} color={ink} stroke={2.4} /></div>
      <div style={{...abs(4, 64, 24), height: Math.max(1, p(0.6)), background: line}} />
      <div style={{...abs(7, 71)}}><Icon name="target" size={p(18)} color={ink} stroke={2} /></div>
    </div>
    <div style={{...abs(334, 446, 46, 46), borderRadius: p(12), background: C.petrol, display: 'flex', alignItems: 'center', justifyContent: 'center',
      transform: `scale(${fabScale})`, boxShadow: `0 ${p(4)}px ${p(12)}px rgba(18,38,52,0.25), 0 0 0 ${p(6) * fabGlow}px rgba(78,178,201,${0.35 * fabGlow})`}}>
      <Icon name="plus" size={p(22)} color="#FFFFFF" stroke={2.6} />
    </div>
    <div style={{...abs(357, 510, 20, 20), borderRadius: '50%', background: '#111', color: '#FFF', fontFamily: 'Georgia, serif', fontWeight: 700, fontSize: p(13),
      display: 'flex', alignItems: 'center', justifyContent: 'center'}}>i</div>
  </>
);

/** Área abaixo do mapa (home). */
export const HomeBelow: React.FC<{y: number}> = ({y}) => (
  <div style={{...abs(0, y, SCREEN.w, 300), background: '#F6F8FA'}}>
    <div style={{...abs(16, 22), fontFamily: INTER, fontWeight: 600, fontSize: p(12), letterSpacing: '0.14em', color: '#5BA6BB'}}>PERTO DE VOCÊ</div>
    <div style={{...abs(16, 42), fontFamily: POPPINS, fontWeight: 700, fontSize: p(23), color: ink, letterSpacing: '-0.02em'}}>Próximos eventos</div>
    <div style={{...abs(318, 30, 56, 44), borderRadius: p(10), background: C.petrol, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
      <Icon name="arrowDown" size={p(20)} color="#FFFFFF" stroke={2.2} />
    </div>
    <div style={{...abs(16, 98, 358, 180), borderRadius: p(18), overflow: 'hidden'}}>
      <Img src={staticFile('ep01/samba-casa-mare.jpg')} style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: '50% 55%'}} />
    </div>
  </div>
);

/** Card real de seleção de ponto ("Selecionar ponto no mapa"). */
export const SelectionCard: React.FC<{y: number; confirmScale?: number; confirmGlow?: number}> = ({y, confirmScale = 1, confirmGlow = 0}) => (
  <div style={{...abs(16, y, 358, 142), borderRadius: p(16), background: '#FFFFFF', boxShadow: `inset 0 0 0 ${p(0.8)}px #E3E7ED, 0 ${p(4)}px ${p(16)}px rgba(20,40,55,0.06)`}}>
    <div style={{...abs(14, 14), fontFamily: INTER, fontWeight: 700, fontSize: p(17), color: ink, letterSpacing: '-0.01em'}}>Selecionar ponto no mapa</div>
    <div style={{...abs(14, 40, 330), fontFamily: INTER, fontSize: p(13.5), color: C.graphite, lineHeight: 1.33}}>
      Mova o mapa e deixe o pin no local do evento. Depois confirme para continuar.
    </div>
    <Pill style={{left: p(14), top: p(88), width: p(158), height: p(40), borderRadius: p(20), background: '#FFF', boxShadow: `inset 0 0 0 ${p(0.8)}px #DCE3EA`,
      fontWeight: 700, fontSize: p(15), color: ink}}>Cancelar</Pill>
    <Pill style={{left: p(182), top: p(88), width: p(162), height: p(40), borderRadius: p(20), background: C.petrol, fontWeight: 700, fontSize: p(15), color: '#FFF',
      transform: `scale(${confirmScale})`, boxShadow: `0 0 0 ${p(5) * confirmGlow}px rgba(78,178,201,${0.3 * confirmGlow})`}}>Confirmar ponto</Pill>
  </div>
);

// ---------------------------------------------------------------------------
// Formulário "Criar evento" (página rolável; y = coordenadas do conteúdo)
// ---------------------------------------------------------------------------
export const FORM = {
  name: {x: 16, y: 400, w: 358, h: 66},
  date: {x: 16, y: 752, w: 358, h: 68},
  publico: {x: 16, y: 1226, w: 358, h: 70},
  privado: {x: 16, y: 1310, w: 358, h: 70},
  create: {x: 200, y: 1420, w: 174, h: 46},
};
const SectionLabel: React.FC<{y: number; t: string}> = ({y, t}) => (
  <div style={{...abs(16, y), fontFamily: INTER, fontWeight: 600, fontSize: p(11.5), letterSpacing: '0.09em', color: '#5E6A75'}}>{t}</div>
);
const Divider: React.FC<{y: number}> = ({y}) => <div style={{...abs(16, y, 358), height: Math.max(1, p(0.6)), background: line}} />;

/** Campo "Nome do evento" (rótulo + input). focus 0→1, caret = cursor de texto visível. */
export const NameField: React.FC<{text: string; focus: number; caret: boolean}> = ({text, focus, caret}) => (
  <div style={{position: 'absolute', inset: 0}}>
    <div style={{...abs(0, 0), fontFamily: INTER, fontWeight: 700, fontSize: p(13.5), color: C.graphite}}>Nome do evento <span style={{color: '#C2413B'}}>*</span></div>
    <div style={{...abs(0, 20, 358, 46), borderRadius: p(14), background: '#FFFFFF',
      boxShadow: `inset 0 0 0 ${p(0.8 + 0.9 * focus)}px ${mixHex('#E1E5EA', C.cyan, focus)}, 0 0 0 ${p(4) * focus}px rgba(78,178,201,${0.16 * focus})`}}>
      <div style={{...abs(16, 12), fontFamily: INTER, fontSize: p(15), color: text ? C.graphite : '#94A3B8', whiteSpace: 'nowrap', display: 'flex', alignItems: 'center',
        opacity: text ? 1 : 1 - focus * 0.6}}>
        {text || 'Dê um nome memorável ao evento'}
        {caret ? <span style={{display: 'inline-block', width: p(1.6), height: p(19), marginLeft: p(1.5), background: C.cyan, borderRadius: p(1)}} /> : null}
      </div>
    </div>
  </div>
);

/** Data e horário (campos demonstrativos: valores entram por máscara). */
export const DateFields: React.FC<{reveal: [number, number]}> = ({reveal}) => {
  const field = (x: number, w: number, label: string, icon: IconName, value: string, ph: string, t: number) => (
    <>
      <div style={{...abs(x, 0), fontFamily: INTER, fontWeight: 700, fontSize: p(13.5), color: C.graphite}}>{label}</div>
      <div style={{...abs(x, 22, w, 46), borderRadius: p(14), background: '#FFF', boxShadow: `inset 0 0 0 ${p(0.8 + 0.8 * Math.min(1, t * 1.5))}px ${mixHex('#E1E5EA', C.cyan, Math.min(1, t * 1.5) * (1 - Math.max(0, t - 0.999)))}`,
        overflow: 'hidden'}}>
        <div style={{...abs(14, 14)}}><Icon name={icon} size={p(17)} color={C.petrol} stroke={2} /></div>
        <div style={{...abs(40, 12), fontFamily: INTER, fontSize: p(15), color: '#94A3B8', opacity: 1 - t}}>{ph}</div>
        <div style={{...abs(40, 12), fontFamily: INTER, fontWeight: 600, fontSize: p(15), color: C.graphite, transform: `translateY(${(1 - t) * 110}%)`, opacity: t}}>{value}</div>
      </div>
    </>
  );
  return (
    <div style={{position: 'absolute', inset: 0}}>
      {field(0, 172, 'Data', 'calendar', EVENT2.dateLabel, 'dd/mm/aaaa', reveal[0])}
      {field(184, 174, 'Início', 'clock', EVENT2.time, '--:--', reveal[1])}
    </div>
  );
};

const Lock: React.FC<{size: number; color: string; shackle: number}> = ({size, color, shackle}) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" style={{display: 'block', overflow: 'visible'}}>
    <rect width="18" height="11" x="3" y="11" rx="2" />
    <path d="M7 11V7a5 5 0 0 1 10 0v4" transform={`translate(0 ${-shackle * 3})`} />
  </svg>
);

/** Opção de visibilidade (real). sel 0→1 = selecionada. */
export const VisCard: React.FC<{kind: 'publico' | 'privado'; sel: number; shackle?: number; checkDraw?: number}> = ({kind, sel, shackle = 0, checkDraw = 1}) => {
  const w = 358;
  const h = 70;
  const title = kind === 'publico' ? 'Público' : 'Privado';
  const body = kind === 'publico' ? 'Qualquer pessoa pode ver e participar.' : 'Apenas convidados têm acesso.';
  return (
    <div style={{position: 'absolute', inset: 0, borderRadius: p(16), background: mixHex('#FFFFFF', '#EDF3F9', sel)}}>
      <svg width={p(w)} height={p(h)} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
        <rect x={p(0.5)} y={p(0.5)} width={p(w - 1)} height={p(h - 1)} rx={p(15.5)} fill="none" stroke="#E1E5EA" strokeWidth={p(0.8)} />
        <rect x={p(0.8)} y={p(0.8)} width={p(w - 1.6)} height={p(h - 1.6)} rx={p(15.2)} fill="none" stroke={C.petrol} strokeWidth={p(1.6)}
          pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - sel} opacity={sel > 0.001 ? 1 : 0} />
      </svg>
      <div style={{...abs(18, 23)}}>
        {kind === 'publico' ? <Icon name="globe" size={p(24)} color={C.graphite} stroke={1.8} /> : <Lock size={p(24)} color={C.graphite} shackle={shackle} />}
      </div>
      <div style={{...abs(56, 13), fontFamily: INTER, fontWeight: 700, fontSize: p(16), color: C.graphite}}>{title}</div>
      <div style={{...abs(56, 38), fontFamily: INTER, fontSize: p(13.5), color: '#4A5563'}}>{body}</div>
      {kind === 'privado' ? (
        <svg width={p(24)} height={p(24)} viewBox="0 0 24 24" fill="none" stroke={C.graphite} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"
          style={{...abs(318, 23), opacity: sel > 0.02 ? 1 : 0}}>
          <circle cx="12" cy="12" r="10" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - Math.min(1, checkDraw * 1.6)} />
          <path d="m9 12 2 2 4-4" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - Math.max(0, checkDraw * 1.6 - 0.6)} />
        </svg>
      ) : null}
    </div>
  );
};

export const FormPage: React.FC<{
  scroll: number; name: React.ReactNode; date: React.ReactNode; publico: React.ReactNode; privado: React.ReactNode;
  hide: {name: boolean; date: boolean; vis: boolean}; createScale: number; createGlow: number;
}> = ({scroll, name, date, publico, privado, hide, createScale, createGlow}) => (
  <div style={{position: 'absolute', inset: 0, background: '#F7F9FC', overflow: 'hidden'}}>
    <div style={{position: 'absolute', left: 0, top: 0, width: p(SCREEN.w), height: p(1520), transform: `translateY(${-p(scroll)}px)`}}>
      <div style={{...abs(16, 76, 36, 36), borderRadius: '50%', background: '#EEF1F5', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
        <Icon name="arrowLeft" size={p(18)} color={C.graphite} stroke={2.2} />
      </div>
      <div style={{...abs(66, 70), fontFamily: POPPINS, fontWeight: 700, fontSize: p(23), color: C.graphite, letterSpacing: '-0.02em'}}>Criar evento</div>
      <div style={{...abs(66, 101), fontFamily: INTER, fontSize: p(12.5), color: '#4A5563'}}>Compartilhe uma experiência com a comunidade.</div>
      <SectionLabel y={150} t="CAPA" />
      <div style={{...abs(16, 172, 358, 150), borderRadius: p(16), border: `${p(1)}px dashed #D7DDE4`, boxSizing: 'border-box'}}>
        <div style={{...abs(155, 30, 48, 48), borderRadius: p(12), background: '#EEF1F5', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
          <Icon name="image" size={p(22)} color={C.graphite} stroke={1.8} />
        </div>
        <div style={{...abs(0, 88, 356), textAlign: 'center', fontFamily: INTER, fontWeight: 700, fontSize: p(14), color: C.graphite}}>Adicionar imagem de capa</div>
        <div style={{...abs(0, 110, 356), textAlign: 'center', fontFamily: INTER, fontWeight: 500, fontSize: p(12), color: '#5E6A75'}}>Clique para selecionar</div>
      </div>
      <Divider y={346} />
      <SectionLabel y={372} t="INFORMAÇÕES PRINCIPAIS" />
      <div style={{...abs(FORM.name.x, FORM.name.y, FORM.name.w, FORM.name.h), opacity: hide.name ? 0 : 1}}>{name}</div>
      <div style={{...abs(16, 486), fontFamily: INTER, fontWeight: 700, fontSize: p(13.5), color: C.graphite}}>Descrição</div>
      <div style={{...abs(330, 486), fontFamily: INTER, fontWeight: 600, fontSize: p(12), color: '#5E6A75'}}>0/500</div>
      <div style={{...abs(16, 506, 358, 100), borderRadius: p(14), background: '#FFF', boxShadow: `inset 0 0 0 ${p(0.8)}px #E1E5EA`}}>
        <div style={{...abs(16, 12, 320), fontFamily: INTER, fontSize: p(15), color: '#94A3B8', lineHeight: 1.35}}>Descreva o evento — o que os participantes podem esperar...</div>
      </div>
      <Divider y={632} />
      <SectionLabel y={658} t="DATA E HORÁRIO" />
      <div style={{...abs(16, 680, 358, 52), borderRadius: p(14), background: '#FFF', boxShadow: `inset 0 0 0 ${p(0.8)}px #E1E5EA`}}>
        <div style={{...abs(14, 16, 20, 20), borderRadius: p(5), boxShadow: `inset 0 0 0 ${p(1.2)}px #A9B4BF`}} />
        <div style={{...abs(46, 15), fontFamily: INTER, fontWeight: 700, fontSize: p(14.5), color: C.graphite}}>Evento recorrente</div>
      </div>
      <div style={{...abs(FORM.date.x, FORM.date.y, FORM.date.w, FORM.date.h), opacity: hide.date ? 0 : 1}}>{date}</div>
      <Divider y={842} />
      <SectionLabel y={868} t="LOCAL SELECIONADO" />
      <div style={{...abs(16, 890, 358, 66), borderRadius: p(16), background: '#FFF', boxShadow: `inset 0 0 0 ${p(0.8)}px #E1E5EA`}}>
        <div style={{...abs(14, 15, 36, 36), borderRadius: p(10), background: '#EEF3F7', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
          <Icon name="pin" size={p(18)} color={C.graphite} stroke={2} />
        </div>
        <div style={{...abs(62, 13), fontFamily: INTER, fontWeight: 700, fontSize: p(15.5), color: C.graphite}}>Evento em ponto livre</div>
        <div style={{...abs(62, 36), fontFamily: INTER, fontSize: p(13.5), color: '#4A5563'}}>Endereço não informado</div>
      </div>
      <div style={{...abs(16, 968), fontFamily: INTER, fontWeight: 700, fontSize: p(14.5), color: ink}}>Alterar local</div>
      <div style={{...abs(16, 994), fontFamily: INTER, fontSize: p(12.5), color: muted}}>Este ponto será registrado ao criar o evento.</div>
      <Divider y={1026} />
      <SectionLabel y={1052} t="TAGS" />
      <div style={{...abs(16, 1074, 358, 62), borderRadius: p(16), background: '#FFF', boxShadow: `inset 0 0 0 ${p(0.8)}px #E1E5EA`}}>
        <div style={{...abs(16, 12), fontFamily: INTER, fontSize: p(15.5), color: '#94A3B8'}}>Digite para buscar uma tag...</div>
        <div style={{...abs(318, 40), fontFamily: INTER, fontWeight: 600, fontSize: p(11), color: '#94A3B8'}}>0/10</div>
      </div>
      <Divider y={1176} />
      <SectionLabel y={1202} t="VISIBILIDADE" />
      <div style={{...abs(FORM.publico.x, FORM.publico.y, FORM.publico.w, FORM.publico.h), opacity: hide.vis ? 0 : 1}}>{publico}</div>
      <div style={{...abs(FORM.privado.x, FORM.privado.y, FORM.privado.w, FORM.privado.h), opacity: hide.vis ? 0 : 1}}>{privado}</div>
      <Pill style={{left: p(16), top: p(1420), width: p(174), height: p(46), borderRadius: p(23), background: '#EEF1F5', fontWeight: 500, fontSize: p(15.5), color: C.graphite}}>Cancelar</Pill>
      <Pill style={{left: p(200), top: p(1420), width: p(174), height: p(46), borderRadius: p(23), background: C.petrol, fontWeight: 600, fontSize: p(15.5), color: '#FFF',
        transform: `scale(${createScale})`, boxShadow: `0 0 0 ${p(6) * createGlow}px rgba(28,62,82,${0.16 * createGlow})`}}>Criar evento</Pill>
    </div>
  </div>
);

// ---------------------------------------------------------------------------
// Detalhes do evento → aba Convites
// ---------------------------------------------------------------------------
export const INVITE = {rowY: 380, rowH: 66, invitedY0: 596, shift: 66};

const ConvidarPill: React.FC = () => (
  <div style={{position: 'absolute', inset: 0, borderRadius: p(17), background: C.cyan, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: p(6)}}>
    <Icon name="plus" size={p(15)} color="#FFF" stroke={2.4} />
    <span style={{fontFamily: INTER, fontWeight: 700, fontSize: p(14.5), color: '#FFF'}}>Convidar</span>
  </div>
);
const NaoVistoPill: React.FC = () => (
  <div style={{position: 'absolute', inset: 0, borderRadius: p(17), background: '#FFF', boxShadow: `inset 0 0 0 ${p(1)}px #D5DDE5`, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: p(6)}}>
    <Icon name="eyeOff" size={p(15)} color="#7D97AE" stroke={2} />
    <span style={{fontFamily: INTER, fontWeight: 700, fontSize: p(14.5), color: '#7D97AE'}}>Não visto</span>
  </div>
);

/** Linha de amigo. invited 0→1 troca subtítulo e o botão "+ Convidar" → "Não visto". */
export const FriendRow: React.FC<{person: {name: string; handle: string; photo?: string; letter?: string}; invited: number; press?: number; avatarScale?: number}> = ({
  person, invited, press = 1, avatarScale = 1,
}) => {
  const a = Math.min(1, Math.max(0, invited));
  return (
    <div style={{position: 'absolute', inset: 0}}>
      <div style={{...abs(16, 11), transform: `scale(${avatarScale})`}}><Avatar src={person.photo} letter={person.letter} size={p(44)} /></div>
      <div style={{...abs(72, 12), fontFamily: INTER, fontWeight: 700, fontSize: p(15.5), color: ink}}>{person.name}</div>
      <div style={{...abs(72, 35, 190, 20), overflow: 'hidden'}}>
        <div style={{position: 'absolute', left: 0, top: 0, display: 'flex', alignItems: 'center', gap: p(2), transform: `translateY(${-a * 110}%)`, opacity: 1 - a}}>
          <Snow size={p(12)} color={muted} />
          <span style={{fontFamily: INTER, fontSize: p(13.5), color: muted}}>{person.handle}</span>
        </div>
        <div style={{position: 'absolute', left: 0, top: 0, transform: `translateY(${(1 - a) * 110}%)`, opacity: a, fontFamily: INTER, fontSize: p(13.5), color: muted, whiteSpace: 'nowrap'}}>
          Convite enviado agora
        </div>
      </div>
      <div style={{...abs(264, 16, 110, 34), transform: `scale(${press})`}}>
        <div style={{position: 'absolute', inset: 0, opacity: 1 - a, transform: `scale(${1 - 0.06 * a})`}}><ConvidarPill /></div>
        <div style={{position: 'absolute', inset: 0, opacity: a, transform: `scale(${0.94 + 0.06 * a})`}}><NaoVistoPill /></div>
      </div>
    </div>
  );
};

export const DetailsPage: React.FC<{
  tab: number; // 0 = Comentários, 1 = Convites
  move: number; // 0→1 linha sobe para preencher o espaço
  emptyOut: number;
  hideMarinaSuggestion: boolean;
  invitedRow: React.ReactNode | null;
  countChanges: CounterChange[];
  countWord: number; // 0 "amigos convidados" → 1 "amigo convidado"
}> = ({tab, move, emptyOut, hideMarinaSuggestion, invitedRow, countChanges, countWord}) => {
  const tabs = [{t: 'Comentários', x: 15, w: 110}, {t: 'Postagens', x: 140, w: 110}, {t: 'Convites', x: 265, w: 110}];
  const indX = lerp(tab, 15, 265);
  const shift = INVITE.shift * move;
  return (
    <div style={{position: 'absolute', inset: 0, background: '#F7F9FC', overflow: 'hidden'}}>
      <div style={{...abs(0, 0, SCREEN.w, 104), background: '#FFF', borderBottom: `${p(0.6)}px solid ${line}`}}>
        <div style={{...abs(16, 64)}}><Icon name="chevronLeft" size={p(24)} color={C.petrol} stroke={2.2} /></div>
        <div style={{...abs(0, 63, SCREEN.w), textAlign: 'center', fontFamily: INTER, fontWeight: 700, fontSize: p(19), color: C.petrol}}>Detalhes do evento</div>
      </div>
      {/* parte inferior do card do evento */}
      <div style={{...abs(14, 104, 362, 130), background: '#FFF', borderRadius: `0 0 ${p(18)}px ${p(18)}px`, boxShadow: `inset 0 0 0 ${p(0.6)}px #E6ECF1`}}>
        <div style={{...abs(14, 14, 32, 32), borderRadius: '50%', background: '#E8F1F5', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
          <Icon name="pin" size={p(16)} color={C.petrol} stroke={2} />
        </div>
        <div style={{...abs(56, 12), fontFamily: INTER, fontWeight: 600, fontSize: p(16), color: ink}}>Evento em ponto livre</div>
        <div style={{...abs(56, 33), fontFamily: INTER, fontSize: p(13.5), color: muted}}>Endereço não informado</div>
        <div style={{...abs(14, 62, 334), height: Math.max(1, p(0.6)), background: line}} />
        <div style={{...abs(14, 74)}}><Avatar src={PEOPLE.otavio.photo} size={p(28)} /></div>
        <div style={{...abs(52, 78), fontFamily: INTER, fontSize: p(13), color: muted}}>Criado por <span style={{fontWeight: 700, fontSize: p(16), color: C.graphite}}>{PEOPLE.otavio.name}</span></div>
      </div>
      {/* abas reais */}
      {tabs.map((t, i) => {
        const act = i === 0 ? 1 - tab : i === 2 ? tab : 0;
        return (
          <div key={t.t} style={{...abs(t.x, 244, t.w), textAlign: 'center', fontFamily: INTER, fontWeight: 700, fontSize: p(15), color: mixHex(C.lightBlue, ink, act)}}>{t.t}</div>
        );
      })}
      <div style={{...abs(12, 274, 366), height: Math.max(1, p(0.6)), background: line}} />
      <div style={{...abs(indX, 271, 110, 3), borderRadius: p(2), background: C.cyan}} />
      {/* Comentários */}
      <div style={{position: 'absolute', inset: 0, transform: `translateX(${-p(120) * tab}px)`, opacity: 1 - tab}}>
        <div style={{...abs(16, 290, 300, 44), borderRadius: p(22), background: '#E9EEF3', display: 'flex', alignItems: 'center', gap: p(10), paddingLeft: p(16), boxSizing: 'border-box'}}>
          <Icon name="search" size={p(17)} color="#9AA8B5" stroke={2} /><span style={{fontFamily: INTER, fontSize: p(15.5), color: '#9AA8B5'}}>Buscar comentários</span>
        </div>
        <div style={{...abs(16, 352), fontFamily: INTER, fontWeight: 700, fontSize: p(16.5), color: C.petrol}}>Nenhum comentário</div>
      </div>
      {/* Convites */}
      <div style={{position: 'absolute', inset: 0, transform: `translateX(${p(390) * (1 - tab)}px)`}}>
        <div style={{...abs(16, 290, 358, 44), borderRadius: p(22), background: '#EEF2F5', display: 'flex', alignItems: 'center', gap: p(10), paddingLeft: p(16), boxSizing: 'border-box'}}>
          <Icon name="search" size={p(17)} color="#9AA8B5" stroke={2} /><span style={{fontFamily: INTER, fontSize: p(15.5), color: '#94A3B8'}}>Buscar amigos para convidar</span>
        </div>
        <div style={{...abs(16, 352), fontFamily: INTER, fontWeight: 700, fontSize: p(15.5), color: ink}}>Sugestões de amigos</div>
        {!hideMarinaSuggestion ? (
          <div style={{...abs(0, INVITE.rowY, SCREEN.w, INVITE.rowH)}}><FriendRow person={{...PEOPLE.marina}} invited={0} /></div>
        ) : null}
        {OTHER_FRIENDS.map((f, i) => (
          <div key={f.name} style={{...abs(0, INVITE.rowY + INVITE.rowH * (i + 1) - shift, SCREEN.w, INVITE.rowH)}}>
            <FriendRow person={f} invited={0} />
          </div>
        ))}
        <div style={{...abs(16, INVITE.invitedY0 - shift), fontFamily: INTER, fontWeight: 700, fontSize: p(15.5), color: ink}}>Amigos convidados</div>
        <div style={{...abs(16, INVITE.invitedY0 + 22 - shift), display: 'flex', alignItems: 'center', fontFamily: INTER, fontSize: p(13.5), color: muted}}>
          <span style={{display: 'inline-block', marginLeft: -p(1.5)}}><AnimatedCounter initial={0} changes={countChanges} size={p(13.5)} color={muted} weight={400} /></span>
          <span style={{position: 'relative', display: 'inline-block', height: p(18), width: p(160), overflow: 'hidden', marginLeft: p(1)}}>
            <span style={{position: 'absolute', left: 0, top: 0, transform: `translateY(${-countWord * 110}%)`, opacity: 1 - countWord}}>amigos convidados</span>
            <span style={{position: 'absolute', left: 0, top: 0, transform: `translateY(${(1 - countWord) * 110}%)`, opacity: countWord}}>amigo convidado</span>
          </span>
        </div>
        <div style={{position: 'absolute', inset: 0, opacity: 1 - emptyOut}}>
          <div style={{...abs(179, 664)}}><Icon name="mail" size={p(32)} color="#C9D3DC" stroke={1.6} /></div>
          <div style={{...abs(0, 708, SCREEN.w), textAlign: 'center', fontFamily: INTER, fontSize: p(13.5), color: muted}}>Convide amigos para acompanhar este evento.</div>
        </div>
        {invitedRow}
      </div>
    </div>
  );
};

// ---------------------------------------------------------------------------
// Central de notificações (sobreposta à home, como na captura web)
// ---------------------------------------------------------------------------
export const NOTIF_ITEM = {x: 13, y: 196, w: 364, h: 172};

/** Conteúdo do item "Convite para evento". s = progresso da formação (0→1), press do "Ver convite". */
export const NotifItem: React.FC<{s: number; press?: number; pressTint?: number}> = ({s, press = 1, pressTint = 0}) => {
  const st = (k: number) => Math.min(1, Math.max(0, (s - k * 0.12) / 0.5));
  const piece = (k: number): React.CSSProperties => ({opacity: st(k), transform: `translateY(${(1 - st(k)) * p(8)}px)`});
  return (
    <div style={{position: 'absolute', inset: 0, background: '#F1F5F9', borderRadius: `0 0 ${p(18)}px ${p(18)}px`}}>
      <div style={{...abs(10, 77, 6, 6), borderRadius: '50%', background: C.cyan, ...piece(0)}} />
      <div style={{...abs(23, 16, 40, 40), borderRadius: p(11), background: '#E6EBF0', display: 'flex', alignItems: 'center', justifyContent: 'center', ...piece(0)}}>
        <Icon name="calendar" size={p(20)} color={C.graphite} stroke={1.9} />
      </div>
      <div style={{...abs(74, 18), fontFamily: INTER, fontWeight: 600, fontSize: p(15.5), color: C.graphite, ...piece(1)}}>Convite para evento</div>
      <div style={{...abs(74, 42, 272), fontFamily: INTER, fontSize: p(13.5), lineHeight: 1.38, color: '#5E6A75', ...piece(2)}}>
        <b style={{fontWeight: 600, color: C.graphite}}>{PEOPLE.otavio.name}</b> convidou você para participar do evento {EVENT2.title}.
      </div>
      <div style={{...abs(74, 98), fontFamily: INTER, fontSize: p(13), color: '#8A96A3', ...piece(3)}}>agora</div>
      <div style={{...abs(74, 122, 104, 36), ...piece(4)}}>
        <div style={{position: 'absolute', inset: 0, borderRadius: p(18), background: mixHex('#FFFFFF', '#E3EDF4', pressTint), boxShadow: `inset 0 0 0 ${p(1.2)}px #8FA5B8`,
          display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${press})`,
          fontFamily: INTER, fontWeight: 700, fontSize: p(14.5), color: C.petrol}}>Ver convite</div>
      </div>
    </div>
  );
};

export const NotifPanel: React.FC<{open: number; item: React.ReactNode; hideItem: boolean}> = ({open, item, hideItem}) => (
  <>
    <div style={{...abs(0, 104, SCREEN.w, 740), background: `rgba(6,38,54,${0.86 * open})`}} />
    <div style={{...abs(13, 132, 364, 236), borderRadius: p(18), background: '#FFFFFF', transformOrigin: '82% 0%',
      transform: `translateY(${-(1 - open) * p(10)}px) scale(${0.95 + 0.05 * open})`, opacity: open,
      boxShadow: `0 ${p(10)}px ${p(30)}px rgba(0,0,0,${0.18 * open})`}}>
      <div style={{...abs(17, 22), fontFamily: POPPINS, fontWeight: 700, fontSize: p(18), color: C.graphite}}>Notificações</div>
      <div style={{...abs(150, 26), fontFamily: INTER, fontWeight: 500, fontSize: p(12.5), color: '#5E7487'}}>Marcar todas como lidas</div>
      <div style={{...abs(316, 15, 34, 34), borderRadius: '50%', background: '#EEF2F5', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
        <Icon name="plus" size={p(18)} color={C.graphite} stroke={2} style={{transform: 'rotate(45deg)'}} />
      </div>
      <div style={{...abs(0, 63, 364), height: Math.max(1, p(0.6)), background: line}} />
      <div style={{...abs(0, 64, 364, 172), opacity: hideItem ? 0 : 1}}>{item}</div>
    </div>
  </>
);

// ---------------------------------------------------------------------------
// Celular: moldura fina preta (referência enviada), ilha dinâmica, sem barra de status.
// ---------------------------------------------------------------------------
export const BEZEL = 9;
export const Phone2: React.FC<{children: React.ReactNode}> = ({children}) => (
  <div style={{position: 'absolute', left: 0, top: 0, width: p(SCREEN.w + BEZEL * 2), height: p(SCREEN.h + BEZEL * 2), borderRadius: p(58), background: '#0C0F12',
    boxShadow: `inset 0 0 0 ${p(0.7)}px #3B424A, 0 ${p(22)}px ${p(46)}px rgba(18,38,52,0.22), 0 ${p(4)}px ${p(10)}px rgba(18,38,52,0.12)`}}>
    <div style={{...abs(-1.4, 120, 2, 34), borderRadius: p(1), background: '#1B2025'}} />
    <div style={{...abs(-1.4, 168, 2, 58), borderRadius: p(1), background: '#1B2025'}} />
    <div style={{...abs(SCREEN.w + BEZEL * 2 - 0.6, 190, 2, 86), borderRadius: p(1), background: '#1B2025'}} />
    <div style={{...abs(BEZEL, BEZEL, SCREEN.w, SCREEN.h), borderRadius: p(49), overflow: 'hidden', background: '#FFF'}}>
      {children}
      <div style={{...abs(136, 11, 118, 34), borderRadius: p(17), background: '#050607'}} />
      <div style={{...abs(127, 830, 136, 5), borderRadius: p(3), background: 'rgba(15,20,26,0.85)'}} />
    </div>
  </div>
);
