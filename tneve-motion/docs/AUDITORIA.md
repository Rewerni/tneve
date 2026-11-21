# Fase A — Auditoria de assets e narração

## 1. Assets recebidos × ausentes

| Pasta/tipo pedido no kit | Situação | Uso no projeto |
|---|---|---|
| `assets/audio/` — narração | **Presente** (`audio.mpeg`) | `public/audio/narracao.mp3`, preservado integralmente |
| `assets/logo/` — logo oficial | **Presente** (PNG 600×556 com transparência) | `public/brand/tneve-logo-oficial.png` — end card, sem redesenho |
| Ícone do app | **Presente** (PNG 400×400) | `public/brand/tneve-app-icon.png` — CTA ("app") |
| Brand overview (cores, fontes, tagline, valores, URL) | **Presente** (3 capturas de tela) | Poppins + Inter; `tneve.com.br`; estética "Cartographic Wayfinding / Sinuous Geometry / Coastal Horizon" |
| `assets/app/` — capturas/gravação REAL do app | **AUSENTE** | Tela do celular = placeholder rotulado "Captura real do app TNEVE". Nenhuma UI inventada |
| `assets/filmagens/` — footage | **AUSENTE** | 7 slots de footage com placeholder rotulado (`src/data/media.ts`) |
| `assets/referencias/` — referências de motion | **AUSENTE** (citadas, não anexadas) | Direção guiada pelo texto do prompt e da direção criativa |
| Badges App Store / Google Play oficiais | **AUSENTES** | Não usados (não inventamos badges nem disponibilidade em lojas) |
| Fonte oficial | Não fornecida como arquivo | Poppins + Inter via `@fontsource` (SIL OFL 1.1), como indicado no brand overview |
| Docs do kit `00`, `02`, `04`, `05`, `07`, `08_CUES_SEM_TIMECODES.csv` | **AUSENTES** (só chegaram `01` e `03`) | Roteiro de cues reconstruído a partir do texto oficial do `03` |

> Observação de paleta: o brand overview mostra dourado `#EAC168` e grafite `#202932`; a direção criativa usa `#D9B15A` e `#2B343D`. Segui a direção criativa e mantive `#202932` como `ink` (letterbox da abertura).

## 2. Narração

| Propriedade | Valor |
|---|---|
| Arquivo | `audio.mpeg` (MP3, Lavf) |
| Taxa / canais / bitrate | 44,1 kHz · mono · 128 kb/s |
| Duração (stream, ffprobe) | **19,566 s** → **587 frames @30 fps** |
| Primeira fala / última fala | 0,08 s / 19,36 s |
| Respiro após a última palavra | 0,21 s (6 frames) |
| Nível | média −21,5 dB · pico −5,7 dB |

### Comparação gravação × texto oficial
- Todas as palavras do texto oficial estão na gravação, na ordem. **Nenhuma palavra faltando ou trocada.**
- "TNEVE" é pronunciado **"Teneve"** (duas vezes). Coerente com a marca, apenas registrado.
- "tá" e "pra" são falados como no texto. O Whisper os normaliza para "está"/"para", mas a duração (140 ms para "tá") confirma a forma falada.
- Entonação: "explorar" e "TNEVE" do fim saem exclamativos ("explorar!", "Teneve!"). O texto oficial usa ponto/dois-pontos; a tipografia segue o texto oficial.
- Não há pausa audível nas vírgulas de "eventos, explora lugares e descobre"; os cortes visuais seguem o início real de cada palavra.

## 3. Método de sincronização (timecodes reais)
1. **ASR com timestamps por palavra:** faster-whisper, modelo *small* int8 (pesos MIT da OpenAI; o HuggingFace estava bloqueado na rede, então usei um espelho npm com SHA-256 conferido). Saída bruta: `docs/asr/whisper_small_raw.json`.
2. **Verificação manual:** envelope RMS em janelas de 10 ms (`docs/asr/envelope_check.png`) e `silencedetect` do ffmpeg (−30 dB/60 ms e −35 dB/120 ms). Onde há ataque ou decay claro (inícios de frase, oclusões de /p/ e /t/, caudas fricativas), **a energia prevalece sobre o Whisper**. Exemplos: "Tudo" 11,24 → **11,37 s**; "TNEVE:" 16,36 → **16,48 s**; "Que" 2,24 → **2,32 s**.
3. Fonte única de tempo: `scripts/build_cues.py` → `src/data/cues_reais.json` (lido pelo código) e `cues_reais.csv` (planilha). Cada palavra traz fonte e nível de confiança. Para revisar um tempo, basta editar o script e rodá-lo de novo: as cenas usam `at('palavra')` e nada fica desalinhado.

### Âncoras principais (início → fim)
| Palavra | Início | Fim | Frames |
|---|---|---|---|
| eventos | 7,04 s | 7,82 s | f211 → f235 |
| lugares | 8,32 s | 8,82 s | f250 → f265 |
| experiências | 10,06 s | 10,95 s | f302 → f328 |
| Baixe (o app) | 13,93 s | 14,62 s | f418 → f439 |
| app | 14,40 s | 14,62 s | f432 → f439 |
| TNEVE (1ª) | 5,59 s | 6,22 s | f168 → f187 |
| TNEVE: (assinatura) | 16,48 s | 17,06 s | f494 → f512 |

Tolerância estimada: ±1–2 frames nas palavras de confiança "alta" e ±3 frames nas de confiança "média/baixa" (átonas curtas: "o", "que", "e").
