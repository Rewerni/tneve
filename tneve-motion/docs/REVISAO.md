# Fase D — Revisão crítica e checklist

Revisão feita sobre contact sheets frame a frame (rascunhos a 540×960 e master a 1080×1920), sobre a composição `GUIDES-PREVIEW` (safe areas + palavra ativa) e com conferência técnica do áudio.

## Correções feitas durante a revisão
| Problema encontrado | Correção |
|---|---|
| Descendente do "g" de "lugares" ficava visível na saída da máscara | Curso da máscara passou a 140 % (entrada) / 155 % (saída) e a saída agora vai a opacidade 0 |
| Na troca eventos → lugares, kicker e palavra se sobrepunham | Saídas antecipadas e mais curtas (curva `exit`), kicker subiu para y = 1024 |
| "experiências" ficava legível por só ~0,4 s antes do celular | A abertura agora começa em "novas" e o celular entra 1 frame antes de "Tudo"; a palavra fica inteira por ~0,7 s, ainda dentro da fala |
| Knockout: o fundo-papel sobreposto não batia com o fundo animado | Knockout refeito com `clipPath` (footage só dentro da abertura ∪ palavra) sobre o fundo real |
| O ícone do app descia por alinhamento de linha de base | `display: block` no ícone |
| Celular encostava no kicker "Tudo pra facilitar" | Celular subiu 70 px e o texto desceu 14 px |
| Celular ainda cobria "Baixe" | A saída do celular termina antes de "Baixe" |
| Assinatura alta demais no quadro | Logo e textos desceram 70 px (centro óptico dentro da safe area) |

## Checklist
| Item | Status | Nota |
|---|---|---|
| Duração = áudio | ✅ | 587 frames = 19,567 s; áudio 19,566 s |
| Áudio íntegro e sincronizado | ✅ | Correlação cruzada master × original: **offset 0,00 ms** |
| Sincronia das palavras-chave | ✅ | eventos f211, lugares f250, experiências f302, app f432, TNEVE f494, experiência f556: cada palavra fica legível dentro da sua janela de fala |
| Sem karaokê | ✅ | Só verbos (kicker) + substantivos (palavra); nada de palavra a palavra em frases inteiras |
| Tipografia / português / acentos | ✅ | Ê, ó, ç e "tá" corretos; máscaras com folga para acentos; texto oficial respeitado |
| Legibilidade em tela pequena | ✅ | Menor texto essencial: 46 px (kicker); palavras-chave de 150 a 250 px |
| Safe areas do Reels | ✅ | Todo texto essencial entre y 250 e 1480 e à esquerda de x 940. O URL fica em y ≈ 1.290 |
| CTA claro | ✅ | "Baixe o" grafite / **app** ciano + ícone oficial |
| Permanência da marca | ⚠️ | Logo na tela por 3,1 s e tagline completa por ~1 s antes do fim do áudio. **Recomendo o END-CARD-HOLD (+2 s)**, a aprovar |
| Logo oficial sem deformação | ✅ | Tamanho nativo (600 px), escala uniforme, quadro final = PNG original |
| Mockup fiel / sem UI inventada | ✅ (pendente) | Tela = placeholder rotulado até chegar a captura real |
| Card conceitual | ✅ | "Explore novas possibilidades": visual demonstrativo, sem ícone de sistema, horário ou remetente, ou seja, **não se passa por push** |
| Sem eventos/ofertas/badges falsos | ✅ | Nenhum badge de loja (assets oficiais ausentes) |
| Cores TNEVE | ✅ | Ciano só em acentos; dourado e rosa apenas nos pins (função: categorias) |
| Sem glitch/bounce/partículas | ✅ | Só micro-overshoot (`settle`) em pins e ícone |
| Export sem falhas | ✅ | H.264 yuv420p BT.709, 30/1 fps; contagem de frames conferida em todos os arquivos (as seções somam 587) |

## Limitações honestas
- **Footage ausente:** C01–C05 mostram placeholders. A peça já está pronta para receber os clipes (`src/data/media.ts`), mas o "acabamento cinematográfico" dessas cenas depende deles.
- **App ausente:** o take 2,5D do celular está montado, mas sem a captura real a cena C06 fica sem o seu conteúdo principal.
- **Alpha no CapCut:** o `.mov` ProRes 4444 foi gerado com canal alpha, mas não foi testado no CapCut.
- **Pré-visualização em aparelho real** (pedida na direção) não foi possível aqui: vale assistir no celular antes de publicar.
