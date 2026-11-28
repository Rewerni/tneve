// ============================================================================
// MÍDIA SUBSTITUÍVEL — footage e capturas REAIS do app
// ----------------------------------------------------------------------------
// Nenhuma filmagem nem captura do app foi fornecida. Enquanto `src` for null,
// a peça mostra um PLACEHOLDER inequívoco (rotulado) no lugar.
// Para usar material real: copie o arquivo para /public/... e informe o caminho
// relativo aqui, ex.: src: 'footage/c03_evento.mp4'. Depois renderize de novo.
// ============================================================================

export type SlotId = 'c01' | 'c02a' | 'c02b' | 'c02c' | 'c03' | 'c04' | 'c05';

export type MediaSlot = {
  src: string | null;
  kind: 'video' | 'image';
  /** segundos a pular no início do clipe */
  trimStart?: number;
  label: string;
  brief: string;
  /** cores do placeholder (gradiente de marca) */
  palette: [string, string, string];
};

export const FOOTAGE: Record<SlotId, MediaSlot> = {
  c01: {src: null, kind: 'video', label: 'C01 · GANCHO', brief: 'pessoa indecisa com o celular · cidade ao entardecer', palette: ['#1C3E52', '#3E6A82', '#E9B9A0']},
  c02a: {src: null, kind: 'video', label: 'C02 · CIDADE VIVA A', brief: 'rua / praça movimentada', palette: ['#8BA9C4', '#4E7E98', '#1C3E52']},
  c02b: {src: null, kind: 'video', label: 'C02 · CIDADE VIVA B', brief: 'pessoas caminhando · luz natural', palette: ['#F7E3B5', '#D9B15A', '#7A8C88']},
  c02c: {src: null, kind: 'video', label: 'C02 · CIDADE VIVA C', brief: 'orla / horizonte', palette: ['#4EB2C9', '#8BA9C4', '#F7E3B5']},
  c03: {src: null, kind: 'video', label: 'C03 · EVENTOS', brief: 'evento real · show, feira ou apresentação', palette: ['#14303F', '#1C3E52', '#D9B15A']},
  c04: {src: null, kind: 'video', label: 'C04 · LUGARES', brief: 'orla, parque, café ou espaço cultural', palette: ['#4EB2C9', '#2F7F97', '#F7E3B5']},
  c05: {src: null, kind: 'video', label: 'C05 · EXPERIÊNCIAS', brief: 'gastronomia, cultura ou experiência vivida', palette: ['#D9B15A', '#C97F6C', '#1C3E52']},
};

/**
 * Captura REAL do app para a tela do celular (C06).
 * Recomendado: PNG 1170×2532 (ou proporção 9:19,5). Se a imagem for mais alta
 * que a tela, ela rola suavemente (simula navegação SEM inventar UI).
 */
export const APP_SCREEN: {src: string | null; scroll: boolean} = {src: null, scroll: true};

export const BRAND = {
  logo: 'brand/tneve-logo-oficial.png', // 600×556, fundo transparente (fornecido)
  logoSplitY: 426 / 556, // linha transparente entre símbolo e wordmark (medida no PNG)
  appIcon: 'brand/tneve-app-icon.png', // 400×400 (fornecido)
  appIconBlue: 'brand/tneve-app-icon-azul.png', // ícone azul oficial (1600² → 1024²), usado nas assinaturas das campanhas
  url: 'tneve.com.br', // do brand overview fornecido
};
