import data from './cues_reais.json';

// Fonte ÚNICA de tempo. Gerada por scripts/build_cues.py a partir do áudio real.
export const CUES = data;
export const FPS = data.meta.fps;
export const DURATION = data.meta.duration_in_frames; // = duração exata do áudio

type Word = (typeof data.words)[number];
const byId: Record<string, Word> = Object.fromEntries(data.words.map((w) => [w.id, w]));

export type WordId =
  | 'ainda' | 'decidindo' | 'o_1' | 'que_1' | 'fazer' | 'hoje'
  | 'que_2' | 'tal' | 'descobrir' | 'o_2' | 'que_3' | 'ta' | 'acontecendo' | 'perto' | 'de' | 'voce_1'
  | 'no' | 'tneve_1' | 'voce_2' | 'encontra' | 'eventos'
  | 'explora' | 'lugares'
  | 'e_1' | 'descobre' | 'novas' | 'experiencias'
  | 'tudo' | 'pra' | 'facilitar' | 'seu' | 'proximo' | 'programa'
  | 'baixe' | 'o_3' | 'app' | 'e_2' | 'comece' | 'a' | 'explorar'
  | 'tneve_2' | 'descubra' | 'sua' | 'proxima' | 'experiencia';

/** Frame de início real da palavra. */
export const at = (id: WordId): number => {
  const w = byId[id];
  if (!w) throw new Error(`Cue inexistente: ${id}`);
  return w.start_f;
};
/** Frame de fim real da palavra. */
export const end = (id: WordId): number => byId[id].end_f;
