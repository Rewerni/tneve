import {IconName} from '../campaign/Icons';

// ============================================================================
// TNEVE · Campanha para TVs de hotel (1920×1080, 30 fps, loop contínuo)
// Tudo que é conteúdo, cor, tempo e enquadramento mora aqui.
// ============================================================================
export const HOTEL = {W: 1920, H: 1080, FPS: 30, SCENE_S: 6, TRANS_S: 0.8, SAFE: 80};

export const COLOR = {
  petrol: '#1C3E52',
  ink2: '#3E5463',
  muted: '#6B7F8C',
  cyan: '#4EB2C9',
  cyanV: '#28BCD3',
  pink: '#E88AA6',
  pinkV: '#F28296',
  pinkText: '#E4527C',
  cyanText: '#1D9AB3', // ciano legível sobre o fundo claro // rosa vivo com contraste para texto grande sobre o fundo quente
  gold: '#EAC168',
  yellow: '#FFC857',
  blue: '#8BA9C4',
  bg: '#F5F3EE',
  off: '#F9FAFD',
  white: '#FFFFFF',
} as const;

export const COPY = {
  headline: ['Já sabe o que', 'vai fazer ', 'hoje?'] as const, // "hoje?" recebe o destaque
  support: 'Descubra eventos, lugares e experiências perto de você.',
  cta: 'Baixe o app!',
  hint: 'Aponte a câmera do celular.',
  site: 'tneve.app', // endereço exibido (o QR continua apontando para https://tneve.com.br)
  instagram: '@tneve.app',
};

export const ASSETS = {
  logo: 'brand/tneve-app-icon-azul.png', // ícone oficial (fornecido)
  qr: 'hotel/qr.png', // QR oficial fornecido → https://tneve.com.br (decodificado e conferido)
  qrV: 'hotel/qr-v2.png', // novo QR oficial (versão vertical) — arquivo fornecido, sem alteração de geometria
};

// ---------------------------------------------------------------------------
// Geometria da região direita (px da tela)
// ---------------------------------------------------------------------------
/** Moldura da foto: quadrilátero levemente inclinado com raios assimétricos. [x, y, raio] */
export const FRAME: [number, number, number][] = [
  [950, 176, 190], // superior esquerdo
  [1806, 104, 70], // superior direito
  [1814, 988, 210], // inferior direito
  [944, 952, 60], // inferior esquerdo
];
export const FRAME_BOX = {x: 944, y: 104, w: 870, h: 884};

// ---------------------------------------------------------------------------
// Componentes flutuantes
// ---------------------------------------------------------------------------
export type Comp =
  | {kind: 'pill'; x: number; y: number; rot: number; icon: IconName; tone: string; cat: string; title: string}
  | {kind: 'ticket'; x: number; y: number; rot: number; icon: IconName; tone: string; cat: string; title: string}
  | {kind: 'pin'; x: number; y: number; rot: number; tone: string; size: number}
  | {kind: 'badge'; x: number; y: number; rot: number; icon: IconName; tone: string; size: number}
  | {kind: 'rings'; x: number; y: number; rot: number; tone: string; size: number}
  | {kind: 'speed'; x: number; y: number; rot: number; tone: string}
  | {kind: 'eq'; x: number; y: number; rot: number; tone: string}
  | {kind: 'segment'; x: number; y: number; rot: number; tone: string}; // seletor real do app: Antes · Agora · Depois

export type Scene = {
  id: string;
  photo: string;
  focus: string; // object-position (enquadramento individual)
  zoom?: number; // escala base
  drift?: [number, number]; // deriva (px) durante o zoom 100→104%
  filter?: string; // ajuste discreto (fotos noturnas)
  a: string; // forma circular de apoio
  b: string; // bloco arredondado com pattern
  pattern: string; // traço do pattern monocromático
  origin: {x: number; y: number}; // de onde a nova foto é revelada
  comps: Comp[];
  /** Pins oficiais do mapa (coordenadas na moldura, ponta do pin); o último é o destacado. */
  pins?: [number, number][];
};

export const SCENES: Scene[] = [
  {
    // Mapa real do TNEVE (vista 3D de Maceió, captura limpa) + pins oficiais nas posições reais da captura com pins.
    id: 'mapa', photo: 'hotel/mapa.png', focus: '60% 30%', zoom: 1.15, drift: [-10, -4],
    a: COLOR.yellow, b: COLOR.pinkV, pattern: COLOR.pinkV, origin: {x: 1380, y: 540},
    pins: [[331.5, 343.1], [73.9, 538.5], [553.3, 319.9], [414.9, 491.0], [608.2, 319.9], [750.7, 431.8]],
    comps: [
      {kind: 'pill', x: 868, y: 772, rot: -2, icon: 'pin', tone: COLOR.yellow, cat: 'EXPLORE O MAPA', title: 'Descubra o que tem por perto'},
      {kind: 'segment', x: 1392, y: 150, rot: 3, tone: COLOR.gold},
    ],
  },
  {
    id: 'praia', photo: 'hotel/praia.jpg', focus: '66% 52%', drift: [-10, 0],
    a: COLOR.cyanV, b: COLOR.yellow, pattern: COLOR.cyanV, origin: {x: 1729, y: 564}, // nasce do pin destacado na orla de Ponta Verde
    comps: [
      {kind: 'pill', x: 862, y: 742, rot: -3, icon: 'pin', tone: COLOR.cyanV, cat: 'LUGARES', title: 'Passeios na orla'},
      {kind: 'pin', x: 1640, y: 140, rot: 6, tone: COLOR.yellow, size: 150},
    ],
  },
  {
    id: 'show', photo: 'hotel/show.jpg', focus: '52% 58%', filter: 'brightness(1.12) saturate(0.95)', drift: [0, -8],
    a: COLOR.pinkV, b: COLOR.yellow, pattern: COLOR.pinkV, origin: {x: 1060, y: 820},
    comps: [
      {kind: 'ticket', x: 870, y: 724, rot: -4, icon: 'ticket', tone: COLOR.pinkV, cat: 'EVENTOS', title: 'Shows e eventos'},
      {kind: 'badge', x: 1652, y: 168, rot: 8, icon: 'music', tone: COLOR.yellow, size: 136},
    ],
  },
  {
    id: 'roda-dia', photo: 'hotel/roda-dia.jpg', focus: '36% 46%', drift: [8, 0],
    a: COLOR.yellow, b: COLOR.cyanV, pattern: COLOR.gold, origin: {x: 1300, y: 600},
    comps: [
      {kind: 'pill', x: 866, y: 780, rot: 3, icon: 'ferris', tone: COLOR.yellow, cat: 'EXPLORE MACEIÓ', title: 'Passeios e lazer'},
      {kind: 'rings', x: 1590, y: 120, rot: 0, tone: COLOR.pinkV, size: 230},
    ],
  },
  {
    id: 'restaurante', photo: 'hotel/restaurante.jpg', focus: '62% 50%', filter: 'brightness(1.14) contrast(1.02)', drift: [-8, 0],
    a: COLOR.pinkV, b: COLOR.yellow, pattern: COLOR.pinkV, origin: {x: 1700, y: 900},
    comps: [
      {kind: 'pill', x: 870, y: 736, rot: -2, icon: 'utensils', tone: COLOR.yellow, cat: 'GASTRONOMIA', title: 'Bares e restaurantes'},
      {kind: 'pin', x: 1650, y: 140, rot: 5, tone: COLOR.pinkV, size: 140},
    ],
  },
  {
    id: 'corrida', photo: 'hotel/corrida.jpg', focus: '52% 66%', drift: [-8, 0],
    a: COLOR.cyanV, b: COLOR.pinkV, pattern: COLOR.cyanV, origin: {x: 1000, y: 300},
    comps: [
      {kind: 'pill', x: 866, y: 760, rot: -3, icon: 'footprints', tone: COLOR.cyanV, cat: 'ESPORTE', title: 'Corridas de rua'},
      {kind: 'speed', x: 1560, y: 190, rot: -8, tone: COLOR.pinkV},
    ],
  },
  {
    id: 'pagode', photo: 'hotel/pagode.jpg', focus: '40% 55%', filter: 'brightness(1.1)', drift: [6, 0],
    a: COLOR.pinkV, b: COLOR.cyanV, pattern: COLOR.pinkV, origin: {x: 1750, y: 200},
    comps: [
      {kind: 'pill', x: 868, y: 748, rot: 2, icon: 'music', tone: COLOR.pinkV, cat: 'PAGODE', title: 'Música ao vivo'},
      {kind: 'eq', x: 1640, y: 170, rot: 6, tone: COLOR.cyanV},
    ],
  },
  {
    id: 'roda-noite', photo: 'hotel/roda-noite.jpg', focus: '50% 44%', filter: 'brightness(1.18) contrast(1.04)', drift: [0, -6],
    a: COLOR.yellow, b: COLOR.pinkV, pattern: COLOR.gold, origin: {x: 1380, y: 520},
    comps: [
      {kind: 'pill', x: 870, y: 770, rot: 3, icon: 'ferris', tone: COLOR.yellow, cat: 'LAZER', title: 'Novas experiências'},
      {kind: 'pin', x: 1660, y: 150, rot: -6, tone: COLOR.pinkV, size: 140},
    ],
  },
];

export const TOTAL_S = SCENES.length * HOTEL.SCENE_S;

// utilitário de cor (hex → hex)
export const mixHex2 = (a: string, b: string, t: number) => {
  const p = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const A = p(a);
  const B = p(b);
  const k = Math.min(1, Math.max(0, t));
  return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * k).toString(16).padStart(2, '0')).join('');
};
