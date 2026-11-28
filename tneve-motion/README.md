# TNEVE — Commercial Discovery / Motion Master (Remotion)

Sequência mestre de motion design 9:16 (1080×1920, 30 fps), **sincronizada aos instantes reais da locução** (19,566 s = 587 frames), organizada em cenas reutilizáveis e exportável em blocos para montagem no CapCut.

> **Status de mídia:** a narração, o logo oficial e o ícone do app foram usados. **Footage e capturas do app não foram fornecidas**: esses espaços aparecem como **PLACEHOLDER rotulado**. Não há UI, evento, oferta ou badge inventado. Para trocar pela mídia real, veja `src/data/media.ts`.

## Campanhas de funcionalidade
| Episódio | Composição | Arquivo | Documentação |
|---|---|---|---|
| **EP01: Estados de participação** (Tenho interesse · Vou · Não vou) | `EP01-PARTICIPACAO` (60 fps, 18,5 s, sem áudio) | `out/ep01/TNEVE_EP01_PARTICIPACAO_1080x1920_60fps.mp4` | `docs/ep01/EP01_DIRECAO.md` |
| **EP02 v2: Eventos privados e convites** (Floating UI · Otávio cria, Marina recebe e responde) | `EP02-EVENTO-PRIVADO` (60 fps, 24,65 s, sem áudio) | `out/ep02/TNEVE_EP02_EVENTO_PRIVADO_v2_1080x1920_60fps.mp4` | `docs/ep02/EP02_DIRECAO_v2.md` (v1 arquivada: `EP02-V1-ARQUIVO`) |
| **Lançamento: TNEVE para Empresas** (página nova no ar) | `LP-EMPRESAS-LANCAMENTO` (60 fps, 20 s, sem áudio) | `out/lp/TNEVE_EMPRESAS_LANCAMENTO_1080x1920_60fps.mp4` | `src/lp/LaunchLP.tsx` (assets extraídos do artifact da landing em `public/lp/`) |

Renderizar o EP01:

```bash
npx remotion render EP01-PARTICIPACAO out/ep01/TNEVE_EP01_PARTICIPACAO_1080x1920_60fps.mp4 --muted
```

## Documentação
| Arquivo | Conteúdo |
|---|---|
| `docs/AUDITORIA.md` | Fase A: assets presentes/ausentes, análise do áudio, discrepâncias, método dos timecodes |
| `cues_reais.csv` · `src/data/cues_reais.json` | Timecodes reais por frase e por palavra, com fonte e confiança (fonte ÚNICA de tempo) |
| `docs/DIRECAO_POR_CUE.md` | Fase B: tratamento visual de cada cue, vídeo × motion, refinamentos propostos |
| `docs/EXPORTS_CAPCUT.md` | Tabela de exports com offsets absolutos, montagem no CapCut, alpha |
| `docs/REVISAO.md` | Fase D: crítica de design e checklist |

## Rodar localmente
Requisitos: Node 18+ (testado no 22) e ffmpeg (opcional, só para conferências).

```bash
npm ci
```

Abrir o editor visual (preview com áudio, scrub frame a frame):

```bash
npm run studio
```

Renderizar todos os entregáveis em `out/`:

```bash
bash scripts/render_all.sh
```

Renderizar uma composição isolada:

```bash
npx remotion render MASTER-PREVIEW out/master.mp4
```

Recalcular os cues depois de ajustar um tempo em `scripts/build_cues.py`:

```bash
python3 scripts/build_cues.py
```

### Composições
`MASTER-PREVIEW` (com locução) · `MOTION-NO-AUDIO` · `GUIDES-PREVIEW` (safe areas do Reels + palavra ativa) · `END-CARD` · `END-CARD-HOLD` (proposta, +2 s) · `SECTION-01-HOOK` … `SECTION-08-END-CARD` · `ALPHA-OVERLAY-C03-C05` (ProRes 4444).

## Estrutura
```
src/
  data/cues_reais.json   tempos reais (gerado)       data/cues.ts      at('palavra') / end('palavra')
  data/sections.ts       blocos e offsets             data/media.ts     footage / app / marca (substituível)
  theme/tokens.ts        cores, fontes, safe areas    lib/anim.ts       curvas, mix, medição de texto
  components/            Paper+Grain, Plate (footage/placeholder), Reveal (máscara tipográfica), Phone 2,5D, Pin, Guides
  scenes/                S01S02Opening · S03S05Highlights · S06App · S07Cta · S08EndCard
  Master.tsx             timeline mestre (frames absolutos)   Root.tsx  composições
```

## Dependências e licenças
| Pacote | Versão | Licença | Por quê |
|---|---|---|---|
| `remotion`, `@remotion/cli` | 4.0.545 | **Remotion License**: gratuita para pessoa física, ONGs e empresas com **até 3 funcionários**; acima disso exige *Company License* (remotion.pro). **Verifique o enquadramento da METODO REPRESENTACOES E TECNOLOGIA LTDA.** | motor de render pedido no briefing |
| `react`, `react-dom` | 19.1.1 | MIT | runtime |
| `@fontsource/poppins` / `@fontsource/inter` | 5.2.7 / 5.2.8 | SIL OFL 1.1 (fontes) / MIT (pacote) | tipografia da marca, carregada localmente (sem CDN no render) |
| `typescript`, `@types/react` (dev) | 5.9.3 / 19.1.12 | Apache-2.0 / MIT | tipagem |

Nenhuma biblioteca 3D ou de efeitos foi adicionada: o celular 2,5D usa CSS 3D nativo.
Ferramentas usadas **só na auditoria** (fora do projeto): ffmpeg e faster-whisper (MIT) com pesos Whisper *small* (MIT).

## Notas de ambiente
- Em servidores sem acesso ao download do Chrome Headless Shell, use `REMOTION_BROWSER=/caminho/do/chrome-headless-shell bash scripts/render_all.sh`.
- O `.mov` com alpha não foi validado no CapCut (detalhes em `docs/EXPORTS_CAPCUT.md`).
