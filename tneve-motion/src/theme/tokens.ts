// TNEVE — tokens de identidade (fonte: direção criativa + brand overview fornecidos)
export const C = {
  petrol: '#1C3E52', // âncora da marca
  cyan: '#4EB2C9', // palavras ativas / acentos
  lightBlue: '#8BA9C4', // profundidade
  gold: '#D9B15A', // acento ocasional
  rose: '#E88AA6', // acento raro
  cream: '#F7E3B5', // calor editorial pontual
  paper: '#F9FAFD', // fundo padrão
  graphite: '#2B343D', // texto principal
  ink: '#202932', // grafite profundo (brand overview)
  white: '#FFFFFF',
} as const;

export const FONT = {
  display: "'Poppins', 'Inter', sans-serif", // nome TNEVE, palavras-chave, CTA
  text: "'Inter', 'Poppins', sans-serif", // apoio, kickers, URL
} as const;

export const FPS = 30;
export const W = 1080;
export const H = 1920;

// Safe areas aproximadas da UI do Instagram Reels (1080×1920).
// Topo: cabeçalho/abas; base: legenda, usuário, áudio; direita: botões de ação.
export const SAFE = {top: 250, bottom: 440, left: 72, right: 140} as const;
export const MARGIN_X = 80; // alinhamento editorial à esquerda usado em toda a peça
