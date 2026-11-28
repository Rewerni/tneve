import {CounterChange} from '../campaign/Counter';
import {EASE, Key} from '../campaign/motion';
import {TONE} from '../campaign/palette';
import {C} from '../theme/tokens';
import {CardCfg} from '../ep01/EventCard';

// ============================================================================
// EP02 — Crie eventos privados e convide seus amigos.
// Conteúdo, personagens e tempos (segundos) ficam todos aqui.
// ============================================================================
export const FPS = 60;
export const DURATION_S = 32.4;
export const U = 3; // px por pt da interface

/** Personagens FICTÍCIOS (fotos criadas para a campanha). */
export const PEOPLE = {
  otavio: {name: 'Otávio', handle: 'otavio', role: 'Criador', photo: 'ep02/otavio.jpg', accent: TONE.roseText, world: C.rose},
  marina: {name: 'Marina', handle: 'marina', role: 'Convidada', photo: 'ep02/marina.jpg', accent: TONE.cyanText, world: C.cyan},
} as const;

/** Outros amigos sugeridos (fictícios, só letra no avatar — como usuários sem foto no app). */
export const OTHER_FRIENDS = [
  {name: 'Bia Andrade', handle: 'bia.andrade', letter: 'B'},
  {name: 'Caio Lins', handle: 'caio.lins', letter: 'C'},
];

/** Evento FICTÍCIO único da narrativa. */
export const EVENT2 = {
  title: 'Fim de tarde com amigos',
  dateLabel: 'Sáb, 12 Dez',
  time: '16:00',
  start: 'Sáb, 12 Dez · 16h',
  end: 'Sáb, 12 Dez · 20h',
};

export const T = {
  // 01 · gancho
  hookLine: 0.08,
  hookGalera: 0.34,
  hookAvatars: [0.62, 0.7, 0.78] as const,
  hookOut: 2.0,
  chip: 2.05, // avatar do Otávio vira o selo de perspectiva
  // 02 · mapa
  phoneAIn: [1.95, 2.8] as const,
  s2: 2.45,
  fabPress: 3.9,
  select: 4.0, // modo "Selecionar ponto no mapa"
  pinDrop: 4.12,
  mapPan: [4.35, 4.95] as const,
  confirmPress: 5.18,
  formReveal: [5.28, 5.8] as const,
  s2Out: 5.3,
  // 03 · formulário
  s3: 5.86,
  nameLift: 6.0,
  typeStart: 6.42,
  nameReturn: [7.75, 8.05] as const,
  scrollDate: [7.9, 8.5] as const,
  dateLift: 8.38,
  dateReturn: [9.1, 9.38] as const,
  s3Out: 9.32,
  // 04 · privado
  s4: 9.5,
  scrollVis: [9.2, 9.78] as const,
  visLift: 9.78,
  privatePress: 10.55,
  visReturn: [11.3, 11.62] as const,
  createPress: 11.95,
  createExpand: [12.05, 12.45] as const,
  detailsIn: [12.32, 12.58] as const,
  s4Out: 12.3,
  // 05 · convite
  s5: 12.62,
  tabSwitch: [12.95, 13.32] as const,
  rowLift: 13.66,
  invitePress: 14.02,
  rowMove: [14.15, 14.75] as const,
  inviteCount: 14.6,
  rowLand: [14.75, 15.05] as const,
  s5Out: 16.15,
  // 06 · conexão
  detach: 16.3,
  labels: 16.85,
  path: [17.0, 17.5] as const,
  token: [17.25, 18.15] as const,
  arrive: 18.15,
  otavioOut: [18.3, 18.8] as const,
  toChip: [18.5, 19.1] as const,
  phoneBIn: [18.35, 19.15] as const,
  tokenToBell: [18.95, 19.4] as const,
  // 07 · notificação
  s7: 19.3,
  bell: 19.42,
  panelOpen: [20.2, 20.55] as const,
  itemLift: 20.55,
  verPress: 22.45,
  itemReturn: [22.6, 22.85] as const,
  panelClose: [22.75, 23.05] as const,
  s7Out: 22.95,
  // 08 · mapa da convidada
  s8: 23.15,
  goldDrop: 23.55,
  callout: [24.35, 25.7] as const,
  pinToCard: [25.75, 26.3] as const,
  s8Out: 25.95,
  // 09 · resposta
  s9: 26.22,
  stateInterest: 27.0,
  counterInterest: 27.35,
  stateGo: 27.95,
  counterInterestOff: 28.35,
  counterGo: 28.43,
  cardOut: [29.1, 29.45] as const,
  s9Out: 29.05,
  // 10 · assinatura
  signature: 29.4,
};

/** Câmera: pp = px por pt; (ax, ay) = ponto da TELA do celular (pt) levado a (sx, sy). */
export type Cam = {pp: number; ax: number; ay: number; sx: number; sy: number; r: number};
const A_WIDE: Cam = {pp: 1.3, ax: 195, ay: 422, sx: 600, sy: 1250, r: 0};
const A_LOW: Cam = {...A_WIDE, sy: A_WIDE.sy + 1250};
const A_FAB: Cam = {pp: 1.85, ax: 357, ay: 467, sx: 770, sy: 1150, r: 0};
const A_SELECT: Cam = {pp: 1.75, ax: 195, ay: 560, sx: 560, sy: 1085, r: 0};
const A_FORM: Cam = {pp: 1.5, ax: 195, ay: 443, sx: 560, sy: 1150, r: 0};
const A_DATE: Cam = {pp: 1.5, ax: 195, ay: 496, sx: 560, sy: 1150, r: 0};
const A_VIS: Cam = {pp: 1.55, ax: 195, ay: 500, sx: 560, sy: 1130, r: 0};
const A_DETAILS: Cam = {pp: 1.6, ax: 195, ay: 480, sx: 560, sy: 1100, r: 0};
const A_INVITED: Cam = {pp: 1.78, ax: 195, ay: 600, sx: 560, sy: 1170, r: 0};
const A_AWAY: Cam = {pp: 1.5, ax: 195, ay: 600, sx: 560, sy: 1500, r: 0};

export const CAM_A: Key<Cam>[] = [
  {t: 0, v: A_LOW},
  {t: T.phoneAIn[0], v: A_LOW},
  {t: T.phoneAIn[1], v: A_WIDE, ease: EASE.drawer},
  {t: 3.3, v: A_WIDE},
  {t: 3.85, v: A_FAB},
  {t: 4.02, v: A_FAB},
  {t: 4.7, v: A_SELECT},
  {t: T.formReveal[0], v: A_SELECT},
  {t: 5.95, v: A_FORM},
  {t: T.scrollDate[0], v: A_FORM},
  {t: T.scrollDate[1], v: A_DATE},
  {t: T.scrollVis[0], v: A_DATE},
  {t: T.scrollVis[1], v: A_VIS},
  {t: T.createExpand[0], v: A_VIS},
  {t: 12.7, v: A_DETAILS},
  {t: 15.0, v: A_DETAILS},
  {t: 16.1, v: A_INVITED},
  {t: T.detach, v: A_INVITED},
  {t: 16.9, v: A_AWAY},
];

const B_WIDE: Cam = {pp: 1.3, ax: 195, ay: 422, sx: 480, sy: 1250, r: 0};
const B_LOW: Cam = {...B_WIDE, sy: B_WIDE.sy + 1250};
const B_NOTIF: Cam = {pp: 1.65, ax: 195, ay: 262, sx: 540, sy: 1010, r: 0};
const B_MAP: Cam = {pp: 1.55, ax: 195, ay: 352, sx: 540, sy: 1180, r: 0};
const B_PIN: Cam = {pp: 2.3, ax: 195, ay: 352, sx: 560, sy: 1150, r: 0};
const B_CARD: Cam = {pp: 2.1, ax: 195, ay: 156, sx: 505, sy: 600, r: 0}; // card flutuante (ver CARD_B)

export const CAM_B: Key<Cam>[] = [
  {t: 0, v: B_LOW},
  {t: T.phoneBIn[0], v: B_LOW},
  {t: T.phoneBIn[1], v: B_WIDE, ease: EASE.drawer},
  {t: 20.05, v: B_WIDE},
  {t: 20.65, v: B_NOTIF},
  {t: 22.8, v: B_NOTIF},
  {t: 23.45, v: B_MAP},
  {t: 24.0, v: B_MAP},
  {t: 24.9, v: B_PIN},
  {t: T.pinToCard[0], v: B_PIN},
  {t: 26.55, v: B_CARD},
];

/** Retângulo (pt, coordenadas da tela da Marina) onde o card do evento flutua no ep. 09. */
export const CARD_B = {x: 8, y: 156};

/** Opacidade do véu de papel no topo (protege título e selo quando a câmera está perto). */
export const SCRIM: Key<{o: number}>[] = [
  {t: 0, v: {o: 0}},
  {t: 3.3, v: {o: 0}},
  {t: 3.7, v: {o: 1}},
  {t: 16.3, v: {o: 1}},
  {t: 16.7, v: {o: 0}},
  {t: 20.1, v: {o: 0}},
  {t: 20.5, v: {o: 1}},
  {t: 29.1, v: {o: 1}},
  {t: 29.4, v: {o: 0}},
];

/** Padrões orgânicos (PNG enviados): rosa = mundo do Otávio, ciano = mundo da Marina. */
export const PATTERNS: Key<{px: number; py: number; po: number; ps: number; cx: number; cy: number; co: number; cs: number}>[] = [
  {t: 0, v: {px: 860, py: 1360, po: 0.2, ps: 1, cx: 220, cy: 420, co: 0.14, cs: 0.8}},
  {t: 2.2, v: {px: 860, py: 1360, po: 0.2, ps: 1, cx: 220, cy: 420, co: 0.14, cs: 0.8}},
  {t: 3.1, v: {px: 820, py: 1250, po: 0.24, ps: 1.05, cx: 120, cy: 300, co: 0, cs: 0.8}},
  {t: 16.3, v: {px: 820, py: 1250, po: 0.24, ps: 1.05, cx: 760, cy: 1300, co: 0, cs: 0.7}},
  {t: 16.9, v: {px: 330, py: 730, po: 0.26, ps: 0.85, cx: 760, cy: 1300, co: 0, cs: 0.7}},
  {t: 18.1, v: {px: 330, py: 730, po: 0.26, ps: 0.85, cx: 730, cy: 1230, co: 0.1, cs: 0.75}},
  {t: 18.8, v: {px: 200, py: 700, po: 0, ps: 0.8, cx: 700, cy: 1220, co: 0.28, cs: 0.9}},
  {t: 19.5, v: {px: 200, py: 700, po: 0, ps: 0.8, cx: 360, cy: 1300, co: 0.24, cs: 1.05}},
  {t: 29.2, v: {px: 200, py: 700, po: 0, ps: 0.8, cx: 360, cy: 1300, co: 0.24, cs: 1.05}},
  {t: 30.2, v: {px: 220, py: 1420, po: 0.16, ps: 0.9, cx: 860, cy: 500, co: 0.16, cs: 0.9}},
];

export const HEADLINES = [
  {at: T.s2, out: T.s2Out, lines: [{size: 88, weight: 700, words: [{t: 'Escolha'}, {t: 'o'}, {t: 'lugar.', color: TONE.goldText}]}]},
  {at: T.s3, out: T.s3Out, lines: [
    {size: 84, weight: 700, words: [{t: 'Crie'}, {t: 'seu'}, {t: 'próprio'}]},
    {size: 84, weight: 700, words: [{t: 'evento.', color: C.petrol}]},
  ]},
  {at: T.s4, out: T.s4Out, lines: [
    {size: 84, weight: 700, words: [{t: 'Só'}, {t: 'para'}]},
    {size: 84, weight: 700, words: [{t: 'convidados.', color: TONE.goldText}]},
  ]},
  {at: T.s5, out: T.s5Out, lines: [
    {size: 84, weight: 700, words: [{t: 'Agora,'}, {t: 'convide'}]},
    {size: 84, weight: 700, words: [{t: 'seus'}, {t: 'amigos.', color: TONE.cyanText}]},
  ]},
  {at: T.s7, out: T.s7Out, lines: [
    {size: 84, weight: 700, words: [{t: 'Do'}, {t: 'outro'}, {t: 'lado,'}]},
    {size: 84, weight: 700, words: [{t: 'o'}, {t: 'convite'}, {t: 'chegou.', color: TONE.cyanText}]},
  ]},
  {at: T.s8, out: T.s8Out, lines: [
    {size: 70, weight: 700, words: [{t: 'O'}, {t: 'evento'}, {t: 'aparece'}]},
    {size: 70, weight: 700, words: [{t: 'no'}, {t: 'mapa'}, {t: 'de'}, {t: 'quem'}]},
    {size: 70, weight: 700, words: [{t: 'foi'}, {t: 'convidado.', color: TONE.goldText}]},
  ]},
  {at: T.s9, out: T.s9Out, lines: [
    {size: 84, weight: 700, words: [{t: 'E'}, {t: 'ela'}, {t: 'já'}, {t: 'pode'}]},
    {size: 84, weight: 700, words: [{t: 'dizer'}, {t: 'se'}, {t: 'vai.', color: TONE.cyanText}]},
  ]},
];

/** Card do evento na perspectiva da Marina (reaproveita o card do EP01). */
const counters: CardCfg['counters'] = {
  vao: {initial: 0, changes: [{at: T.counterGo, to: 1, tone: TONE.cyanText, emph: 1.42} as CounterChange]},
  interesse: {initial: 0, changes: [
    {at: T.counterInterest, to: 1, tone: TONE.goldText, emph: 1.36},
    {at: T.counterInterestOff, to: 0, tone: TONE.blueText, emph: 1.2},
  ]},
  visto: {initial: 1, changes: []},
};
export const MARINA_CARD: Omit<CardCfg, 'coverNode'> = {
  event: {
    title: EVENT2.title, tag: 'DEPOIS', start: EVENT2.start, end: EVENT2.end,
    venue: 'Evento em ponto livre', venueIcon: 'pin', address: 'Endereço não informado',
    creator: PEOPLE.otavio.name, creatorPhoto: PEOPLE.otavio.photo,
  },
  counters,
  rowLifts: [[T.counterInterest - 0.3, T.stateGo - 0.05], [T.counterInterestOff - 0.3, T.counterGo + 0.75]],
  changes: [{at: T.stateInterest, to: 'interesse'}, {at: T.stateGo, to: 'vou'}],
};
