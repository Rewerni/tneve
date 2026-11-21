# Exports e uso no CapCut

Todos os arquivos: **1080×1920, 30 fps, H.264 (CRF 14, yuv420p, BT.709, range TV)**, exceto o overlay alpha. Os tempos abaixo são **absolutos na timeline mestre** (frame 0 = início do áudio). Fim exclusivo.

| Arquivo (`out/`) | Frames | Tempo (s) | Fala | Áudio |
|---|---|---|---|---|
| `TNEVE_MASTER_PREVIEW_1080x1920_30fps.mp4` | 0–587 | 0,000–19,567 | completa | **sim** (locução real, AAC) |
| `TNEVE_MOTION_NO_AUDIO_1080x1920_30fps.mp4` | 0–587 | 0,000–19,567 | completa | não |
| `TNEVE_END_CARD.mp4` | 486–587 | 16,200–19,567 | "TNEVE: Descubra sua próxima experiência." | não |
| `TNEVE_END_CARD_HOLD_+2s_PROPOSTA.mp4` | 486–647* | 16,200–21,567* | idem + 2 s de hold | não |
| `sections/TNEVE_SECTION_01_HOOK.mp4` | 0–66 | 0,000–2,200 | Ainda decidindo o que fazer hoje? | não |
| `sections/TNEVE_SECTION_02_DESCOBERTA.mp4` | 66–162 | 2,200–5,400 | Que tal descobrir o que tá acontecendo perto de você? | não |
| `sections/TNEVE_SECTION_03_EVENTOS.mp4` | 162–236 | 5,400–7,867 | No TNEVE, você encontra eventos, | não |
| `sections/TNEVE_SECTION_04_LUGARES.mp4` | 236–264 | 7,867–8,800 | explora lugares | não |
| `sections/TNEVE_SECTION_05_EXPERIENCIAS.mp4` | 264–336 | 8,800–11,200 | e descobre novas experiências. | não |
| `sections/TNEVE_SECTION_06_APP.mp4` | 336–414 | 11,200–13,800 | Tudo pra facilitar seu próximo programa. | não |
| `sections/TNEVE_SECTION_07_CTA.mp4` | 414–486 | 13,800–16,200 | Baixe o app e comece a explorar. | não |
| `sections/TNEVE_SECTION_08_END_CARD.mp4` | 486–587 | 16,200–19,567 | TNEVE: Descubra sua próxima experiência. | não |
| `TNEVE_ALPHA_OVERLAY_C03_C05_prores4444.mov` | 162–342 | 5,400–11,400 | eventos / lugares / experiências | não (alpha) |
| `TNEVE_GUIDES_PREVIEW_safe_areas_540x960.mp4` | 0–587 | — | revisão: safe areas + palavra ativa | sim |

\* Depois de 19,567 s não há mais voz: o hold só mantém a assinatura na tela.

As seções são **contíguas**: colocadas em sequência, reproduzem exatamente a master. O "fim" de uma é o "início" da próxima, e os cortes caem entre movimentos, não no meio de um gesto.

## Como montar no CapCut
1. Importe `TNEVE_MASTER_PREVIEW…mp4` só para **referência de sincronia** (ou use o áudio original `public/audio/narracao.mp3`).
2. Coloque o **áudio original** na trilha de áudio, começando em **00:00**.
3. Use `MOTION_NO_AUDIO` (ou as `sections/`) na trilha de vídeo, **também em 00:00** ou no offset da tabela. Assim o sincronismo é automático.
4. Para intercalar filmagens: substitua os trechos de placeholder (C01, C03, C04, C05) pelas suas tomadas, respeitando os mesmos inícios. Os cortes de C04 (7,867 s) e C05 (8,800 s) caem no **início real** de "explora" e no fim de "lugares".
5. **Não duplique a locução**: as seções não têm áudio de propósito.

## Overlay com transparência (opcional, NÃO validado no CapCut)
- `TNEVE_ALPHA_OVERLAY_C03_C05_prores4444.mov`: QuickTime **ProRes 4444 com canal alpha** (`yuva444p12le`, alpha conferido: ~95 % transparente nas cenas de tipografia). Contém só a tipografia de C03–C05 e, de f290 em diante, o **papel com a palavra "experiências" vazada**: colocado sobre a sua footage real, recria o efeito knockout.
- Coloque-o na trilha acima da footage, começando em **5,400 s** (frame 162).
- **Não consegui testar a importação no CapCut neste ambiente.** O CapCut desktop costuma aceitar `.mov` ProRes 4444 com alpha, mas o comportamento varia por versão e plataforma (o mobile geralmente não preserva alpha). **Teste antes de depender disso.** Se o alpha não for respeitado, use as `sections/` full-screen ou re-renderize a peça com sua footage real (abaixo).
- Não há alpha em MP4: o H.264 não suporta transparência.

## Melhor caminho com footage real: re-renderizar
1. Copie os clipes para `public/footage/` e a captura do app para `public/app/`.
2. Edite `src/data/media.ts` (ex.: `c03: {src: 'footage/c03_evento.mp4', trimStart: 2.5, …}`; `APP_SCREEN.src = 'app/home.png'`).
3. Rode `bash scripts/render_all.sh`. Movimentos, máscaras, knockout e sincronia se aplicam automaticamente à mídia real.
