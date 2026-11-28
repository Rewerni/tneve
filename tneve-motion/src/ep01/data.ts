import {CounterChange} from '../campaign/Counter';
import {Key} from '../campaign/motion';
import {TONE} from '../campaign/palette';
import {C} from '../theme/tokens';

// ============================================================================
// EP01 — Estados de participação. Tudo que é conteúdo ou tempo mora aqui:
// trocar foto, textos, dados ou ritmo não exige mexer nos componentes.
// ============================================================================

export const FPS = 60;
export const DURATION_S = 18.5; // +0,5 s de leitura da assinatura (prompt: ~18 s)
/** px por pt da interface (renderizada grande para close-ups nítidos). */
export const U = 3;

/** Evento FICTÍCIO, só para demonstrar a funcionalidade. */
export const EVENT = {
  title: 'Samba na Casa Maré',
  cover: 'ep01/samba-casa-mare.jpg', // foto oficial da campanha (1254×1254)
  coverFocusY: 0.6, // recorte proporcional preservando músicos e instrumentos
  tag: 'DEPOIS',
  start: 'Sáb, 05 Dez · 17h',
  end: 'Sáb, 05 Dez · 22h',
  venue: 'Casa Maré',
  venueInitial: 'C',
  address: 'Maceió, AL · evento demonstrativo',
  creator: 'Tneve',
  seen: 5,
};

export type PState = 'visto' | 'interesse' | 'vou' | 'naoVou';

/** Estados reais do botão (capturas de referência). */
export const STATES: Record<PState, {label: string; icon: 'eye' | 'star' | 'check' | 'x'; bg: string; fg: string}> = {
  visto: {label: 'Visto', icon: 'eye', bg: '#FFFFFF', fg: C.graphite},
  interesse: {label: 'Tenho interesse', icon: 'star', bg: C.gold, fg: '#FFFFFF'},
  vou: {label: 'Vou', icon: 'check', bg: C.cyan, fg: '#FFFFFF'},
  naoVou: {label: 'Não vou', icon: 'x', bg: '#FFFFFF', fg: C.graphite},
};

/** Linha do tempo (segundos). Cada mudança encadeia: botão → câmera → contador → estabilização. */
export const T = {
  tiltDown: [1.95, 2.85] as const, // gancho → interface
  s2: 2.5,
  s2Out: 4.78,
  lift: 4.25, // card emerge do celular
  s3: 4.98,
  change1: 5.85, // Visto → Tenho interesse
  counter1: 6.85, // interesse 0 → 1
  s3Out: 7.82,
  s4: 7.98,
  change2: 8.75, // Tenho interesse → Vou
  counter2a: 9.2, // interesse 1 → 0
  counter2b: 9.28, // vão 0 → 1
  s4Out: 10.82,
  s5: 10.98,
  change3: 11.7, // Vou → Não vou
  counter3: 12.15, // vão 1 → 0
  s5Out: 13.5,
  dock: [13.55, 14.15] as const, // card volta ao celular
  tiltUp: [14.1, 14.85] as const, // interface → assinatura
  signature: 14.68,
};

export const STATE_CHANGES: {at: number; to: PState}[] = [
  {at: T.change1, to: 'interesse'},
  {at: T.change2, to: 'vou'},
  {at: T.change3, to: 'naoVou'},
];

export const COUNTERS: Record<'vao' | 'interesse' | 'visto', {initial: number; changes: CounterChange[]}> = {
  vao: {initial: 0, changes: [
    {at: T.counter2b, to: 1, tone: TONE.cyanText, emph: 1.42},
    {at: T.counter3, to: 0, tone: TONE.blueText, emph: 1.32},
  ]},
  interesse: {initial: 0, changes: [
    {at: T.counter1, to: 1, tone: TONE.goldText, emph: 1.42},
    {at: T.counter2a, to: 0, tone: TONE.blueText, emph: 1.2},
  ]},
  visto: {initial: EVENT.seen, changes: []},
};

/** Janelas em que a linha de contadores "emerge" do card. */
export const ROW_LIFTS: [number, number][] = [
  [T.counter1 - 0.3, T.counter1 + 0.9],
  [T.counter2a - 0.3, T.counter2b + 0.9],
  [T.counter3 - 0.3, T.counter3 + 0.9],
];

// ---------------------------------------------------------------------------
// Câmera virtual. pp = px de tela por pt da UI; (ax, ay) = ponto do card (pt) que vai
// para (sx, sy) na tela; r = giro 2D leve. Origem (0,0) = canto superior esquerdo do card.
// ---------------------------------------------------------------------------
export type Cam = {pp: number; ax: number; ay: number; sx: number; sy: number; r: number};
const WIDE: Cam = {pp: 1.234, ax: 187, ay: 326.4, sx: 540, sy: 1135, r: 0}; // celular inteiro
const WIDE_LOW: Cam = {...WIDE, sy: WIDE.sy + 1800}; // celular abaixo do quadro (gancho)
const WIDE_PUSH: Cam = {pp: 1.42, ax: 200, ay: 300, sx: 540, sy: 1150, r: 0};
const BUTTON: Cam = {pp: 3.0, ax: 322, ay: 30, sx: 640, sy: 780, r: 0}; // close no botão
const CARD_A: Cam = {pp: 2.15, ax: 187, ay: 0, sx: 505, sy: 575, r: 0}; // botão + contadores
const CARD_B: Cam = {pp: 2.15, ax: 187, ay: 0, sx: 515, sy: 580, r: -1.1};
const CARD_C: Cam = {pp: 2.1, ax: 187, ay: 0, sx: 500, sy: 590, r: 0.8};
const WIDE_UP: Cam = {...WIDE, sy: WIDE.sy + 1900}; // celular sai por baixo (assinatura)

export const CAMERA: Key<Cam>[] = [
  {t: 0, v: WIDE_LOW},
  {t: T.tiltDown[0], v: WIDE_LOW},
  {t: T.tiltDown[1], v: WIDE},
  {t: T.lift, v: WIDE_PUSH},
  {t: 5.45, v: BUTTON},
  {t: 6.3, v: BUTTON},
  {t: 6.95, v: CARD_A},
  {t: 7.85, v: CARD_A},
  {t: 8.55, v: CARD_B},
  {t: 10.85, v: CARD_B},
  {t: 11.5, v: CARD_C},
  {t: T.dock[0], v: CARD_C},
  {t: T.dock[1], v: WIDE},
  {t: T.tiltUp[1], v: WIDE_UP},
];

/** Inclinação 3D do celular (só na cena de descoberta; zera antes do card emergir). */
export const PHONE_TILT: Key<{rx: number; ry: number; rz: number}>[] = [
  {t: 0, v: {rx: 18, ry: -20, rz: 5}},
  {t: T.tiltDown[0], v: {rx: 18, ry: -20, rz: 5}},
  {t: T.tiltDown[1] + 0.1, v: {rx: 8, ry: -10, rz: 2}},
  {t: 4.15, v: {rx: 0, ry: 0, rz: 0}},
];

/** Curvas de nível: posição em TELA (parallax mais lento que a câmera). */
export const TOPO: Key<{cx: number; cy: number; s: number; o: number}>[] = [
  {t: 0, v: {cx: 400, cy: 920, s: 1, o: 1}},
  {t: T.tiltDown[0], v: {cx: 400, cy: 920, s: 1, o: 1}},
  {t: T.tiltDown[1], v: {cx: 430, cy: 230, s: 1.05, o: 0.85}},
  {t: 5.45, v: {cx: 720, cy: 300, s: 1.15, o: 0.7}},
  {t: T.dock[0], v: {cx: 760, cy: 340, s: 1.2, o: 0.7}},
  {t: T.dock[1], v: {cx: 620, cy: 220, s: 1.1, o: 0.8}},
  {t: T.tiltUp[1], v: {cx: 540, cy: 640, s: 1.0, o: 0.9}},
];

/** Títulos de cena. */
export const HEADLINES = [
  {at: T.s2, out: T.s2Out, lines: [
    {size: 92, weight: 700, words: [{t: 'Encontrou'}]},
    {size: 92, weight: 700, words: [{t: 'um'}, {t: 'evento?', color: C.petrol}]},
  ]},
  {at: T.s3, out: T.s3Out, lines: [
    {size: 104, weight: 700, words: [{t: 'Gostou?'}]},
    {size: 60, weight: 500, words: [{t: 'Marque'}, {t: 'seu'}, {t: 'interesse.', color: TONE.goldText, weight: 600}]},
  ]},
  {at: T.s4, out: T.s4Out, lines: [
    {size: 104, weight: 700, words: [{t: 'Decidiu?'}]},
    {size: 60, weight: 500, words: [{t: 'Marque'}, {t: 'que'}, {t: 'vai.', color: TONE.cyanText, weight: 600}]},
  ]},
  {at: T.s5, out: T.s5Out, lines: [
    {size: 104, weight: 700, words: [{t: 'Mudou'}, {t: 'de'}]},
    {size: 104, weight: 700, words: [{t: 'planos?', color: TONE.blueText}]},
  ]},
];
