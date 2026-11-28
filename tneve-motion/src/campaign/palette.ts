import {C} from '../theme/tokens';

/** Variações funcionais da paleta TNEVE para TEXTO sobre fundo claro (contraste ≥ 3:1 em display). */
export const TONE = {
  ...C,
  goldText: '#B4872A', // dourado profundo (interesse)
  cyanText: '#2A93AD', // ciano profundo (vou)
  blueText: '#5B7FA3', // azul-claro profundo (neutro / mudança de planos)
  roseText: '#B5527A', // rosa profundo (Otávio · EP02)
  page: '#F4F7FA', // fundo da página do app
  line: '#E3E9EF', // divisórias
  muted: '#8A9AA8', // texto secundário do app
} as const;
