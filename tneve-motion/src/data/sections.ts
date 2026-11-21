import {DURATION} from './cues';

// Blocos exportáveis com offsets ABSOLUTOS na timeline mestre (frames @30fps, fim exclusivo).
// Os cortes caem nos pontos de transição visual, não no meio de um movimento.
export const SECTIONS = [
  {id: 'SECTION-01-HOOK', from: 0, to: 66, fala: 'Ainda decidindo o que fazer hoje?'},
  {id: 'SECTION-02-DESCOBERTA', from: 66, to: 162, fala: 'Que tal descobrir o que tá acontecendo perto de você?'},
  {id: 'SECTION-03-EVENTOS', from: 162, to: 236, fala: 'No TNEVE, você encontra eventos,'},
  {id: 'SECTION-04-LUGARES', from: 236, to: 264, fala: 'explora lugares'},
  {id: 'SECTION-05-EXPERIENCIAS', from: 264, to: 336, fala: 'e descobre novas experiências.'},
  {id: 'SECTION-06-APP', from: 336, to: 414, fala: 'Tudo pra facilitar seu próximo programa.'},
  {id: 'SECTION-07-CTA', from: 414, to: 486, fala: 'Baixe o app e comece a explorar.'},
  {id: 'SECTION-08-END-CARD', from: 486, to: DURATION, fala: 'TNEVE: Descubra sua próxima experiência.'},
] as const;

export const END_CARD_FROM = 486;
/** Proposta (depende de aprovação): segurar o end card além do fim da voz para leitura. */
export const END_CARD_HOLD_FRAMES = 60;
