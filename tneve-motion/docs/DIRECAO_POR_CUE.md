# Fase B — Direção por cue (storyboard de motion)

**Sistema:** fundo off-white com luz quente/fria respirando, grão fino de filme. Tipografia **Poppins** (palavras-chave, CTA, assinatura) + **Inter** (kickers/apoio). Alinhamento editorial à esquerda (x = 80) em toda a peça; só a assinatura final é centralizada. Ciano reservado para **novas**, **app** e **experiência**. Petrol nos acentos de marca. As linhas sinuosas, os pins e o raio de proximidade traduzem a estética "Cartographic Wayfinding / Sinuous Geometry" do brand overview **sem copiar os ícones do logo**.

Todos os frames abaixo saem de `cues_reais.json` (fórmula no código: `at('palavra') ± preparo`).

| Cue | Fala (início real) | Vídeo × motion | Tratamento |
|---|---|---|---|
| **C01** gancho | f2 "Ainda decidindo…" | **Vídeo puro** (slot `c01`) | Letterbox abre em 14 frames; footage com respiração de câmera (1,12 → 1,03). Legenda discreta opcional (`hookCaption`): "Ainda decidindo" / "o que fazer **hoje?**" (creme). Nada de cartela. |
| C01→C02 | f56–84 | transição | A imagem do gancho **vira um card** no espaço (câmera se afasta) e revela o mundo claro. |
| **C02** descoberta | f70 "Que tal descobrir…" | motion + 4 cards de footage (`c02a/b/c` + c01) | Rotas sinuosas se desenham; cards entram com parallax por profundidade; **pins caem** em "acontecendo" (f102); em "perto" (f119) surge o ponto "você" com anéis de proximidade e o rótulo "perto de você". |
| C02→C03 | f161 "No TNEVE" | transição | Câmera **mergulha no ponto "você"**: íris circular (anel ciano) abre o take de evento. |
| **C03** eventos | f200 "encontra" / f211 "eventos" | **Vídeo** (`c03`) + overlay curto | Kicker "você encontra" (Inter) + **eventos** (Poppins 800, 176 px) por máscara com leve inclinação e stagger por letra. |
| **C04** lugares | f236 "explora" / f250 "lugares" | **Vídeo** (`c04`) + overlay | Corte no início real de "explora": **push lateral** (c03 sai à esquerda, c04 entra pela direita). As palavras **rolam no mesmo lugar** (eventos → **lugares**): gesto contínuo. |
| **C05** experiências | f271 "descobre" / f287 "novas" / f302 "experiências" | **Vídeo** (`c05`) → **knockout** | c05 sobe de baixo (eixo novo). Em "novas" o **papel fecha sobre a imagem** e a footage sobrevive **só dentro da palavra "experiências"**: momento tipográfico mais expressivo, com integração espacial. |
| **C06** app | f341 "Tudo" / f368 "seu" / f385 "programa" | motion + **app real (pendente)** | Celular 2,5D (espessura real, reflexo contido, sombra de contato) entra em 3/4; **travelling lateral** com parallax. Tela = captura real (placeholder rotulado por enquanto, com rolagem automática quando houver imagem). Card **conceitual** "Explore novas possibilidades" sai da tela em "próximo" (não imita notificação do sistema). Tipografia: "Tudo pra facilitar" / **seu próximo programa.** |
| C06→C07 | f399–416 | transição | A câmera passa pelo celular (escala e giro para fora), e a peça volta ao papel limpo. |
| **C07** CTA | f418 "Baixe" / f432 "app" / f461 "explorar" | **motion principal** | **Baixe o** (grafite, 150 px) + **app** (ciano, 250 px) + **ícone oficial** do app subindo ao lado. Subfrase "e comece a **explorar.**" em segundo tempo; a rota ciano se desenha e um pin pousa no fim, conduzindo à marca. |
| **C08** assinatura | f494 "TNEVE" / f520 "Descubra" / f556 "experiência" | **hero de marca** | Logo oficial em tamanho nativo (sem upscale): símbolo revelado de baixo para cima e wordmark por máscara L→R, escala sempre uniforme, um brilho único sobre o metal. "Descubra sua próxima" (grafite) / **experiência.** (ciano) / `tneve.com.br`. |

## Onde o motion agrega × onde deve ser vídeo puro
- **Vídeo puro (ou quase):** C01, C03, C04 (no CapCut, dá para usar a footage real cheia e só sobrepor o overlay alpha de C03–C05).
- **Motion protagonista:** C02 (mapa/descoberta), C05 (knockout), C06 (celular), C07 (CTA), C08 (assinatura).

## Refinamentos propostos (pontuais)
1. **Palavras-chave em caixa-baixa** (eventos, lugares, experiências) em vez de CAIXA-ALTA: conversa com o wordmark minúsculo "tneve" e lê melhor no celular. Se preferir caixa-alta, é só trocar o texto em `S03S05Highlights.tsx`.
2. **Respiro do end card:** a voz termina em 19,36 s e o áudio em 19,57 s, ou seja, 0,2 s de leitura após "experiência". Proponho **+2 s de hold** (`END-CARD-HOLD`), **a aprovar**. A master respeita exatamente a duração do áudio.
3. **Legenda do gancho** pode ser desligada (`hookCaption: false`) se a footage do C01 já contar a história sozinha.
