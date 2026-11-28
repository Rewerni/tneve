# EP02 · v2 — Floating UI

**Arquivo:** `out/ep02/TNEVE_EP02_EVENTO_PRIVADO_v2_1080x1920_60fps.mp4`: 1080×1920, 60 fps, H.264, **24,65 s** (1479 frames), sem áudio.
**Composição:** `EP02-EVENTO-PRIVADO` (agora a v2). A versão anterior ficou como `EP02-V1-ARQUIVO`, com o arquivo `out/ep02/TNEVE_EP02_v1_ARQUIVO…` e o storyboard `storyboard_ep02_v1.png`.
**Código:** `src/ep02/EpisodeV2.tsx` (linha do tempo `T2` no topo do arquivo).

## O que mudou em relação à v1
- **O celular aparece só no começo (≈1,7–5,1 s)**, para dar contexto do mapa: os pins entram, o "+" ganha escala e é pressionado, o card real "Selecionar ponto no mapa" sobe, o pin dourado cai e o "Confirmar ponto" é pressionado. **Depois disso, os componentes se desprendem**: o botão de confirmar vira o campo do nome, o ponto escolhido vira um selo circular de mapa e o celular sai.
- **Sem telas completas daí em diante**: só componentes grandes sobre o branco (campo do nome, data e hora, cards de privacidade, botão Criar evento, card da Marina, notificação, mapa como superfície, retrato e botão de participação).
- **Uma ideia por momento.** Saíram listas de amigos, outros usuários, abas, comentários, pílulas e contadores secundários.
- **Avatares 100% circulares.** A notificação **nasce do ponto de contato** entre Otávio e Marina, crescendo de um círculo até o card.
- **Notificação redesenhada**: card independente e grande, só com ícone, "Convite para evento", texto e "Ver convite". Sem celular, sem central e sem fundo escurecido.
- **Mapa da Marina como superfície própria**, inclinada em 3D. Os pins públicos entram em tempos diferentes e perdem destaque, e o pin dourado desce de um plano superior com sombra que se aproxima, toca o mapa e gera ondas.
- **Resposta simplificada**: o pin dourado vira o selo do evento, o selo da Marina cresce até o retrato principal e o botão faz **Visto → Vou** (mesmo componente e animação do EP01).
- **Elementos gráficos animados**: as curvas de nível se desenham e **reagem com ondas coloridas** ao pin, ao "Confirmar", ao "Privado", ao "Criar evento", ao "Convidar", ao contato entre os avatares, ao pin dourado, ao "Vou" e à marca. Os padrões orgânicos entram por máscara radial, giram devagar, pulsam nas ações e seguem os personagens (rosa = Otávio, ciano = Marina).

## Linha do tempo
| Tempo | Momento | Protagonista |
|---|---|---|
| 0–1,8 s | "Que tal reunir sua galera?" | palavra "galera?" e avatares |
| 1,7–4,6 s | "Escolha o lugar." | mapa no celular, "+" e pin dourado |
| 4,6–5,3 s | Desprendimento | "Confirmar ponto" vira o campo e o ponto vira o selo de mapa |
| 5,0–8,3 s | "Crie seu evento." | campo do nome (digitação), depois data e hora saindo de trás dele |
| 8,2–10,6 s | "Só para convidados." | card Privado (borda, cadeado, check, elevação), depois o botão Criar evento |
| 10,7–12,7 s | "Convide seus amigos." | card da Marina: "+ Convidar" vira "Não visto" e "Convite enviado agora" |
| 12,8–15,1 s | Conexão | dois círculos, antecipação e aproximação; a notificação nasce do contato |
| 15,0–16,8 s | "O convite chegou!" | card da notificação e "Ver convite" |
| 16,7–19,3 s | "No mapa, só para convidados." | pin dourado descendo e tocando o mapa |
| 19,0–21,7 s | "Partiu?" | retrato da Marina e Visto → Vou (ciano) |
| 21,6–24,65 s | Assinatura | ícone, avatares, "Seu evento. Sua galera." e "Baixe o TNEVE." |

## Decisões
- **"Não visto" + "Convite enviado agora"** é o estado real mostrado na captura logo após o convite. Não usei contador.
- O selo "Otávio · Criador" / "Marina · Convidada" é **editorial** (fica fora do app) e indica a troca de perspectiva sem parecer um seletor de conta.
- "Ver convite" → mapa é uma **transição editorial**, sem afirmar uma rota do app.
- O mapa é uma reconstrução vetorial no estilo do app (não usa tiles reais).

## Limitações
- Revisei os quadros-chave em meia resolução e conferi o arquivo final (contagem de frames, codec, ausência de áudio e storyboard).
- **Ainda não validado:** a sensação das molas e das transições em velocidade real. Vale assistir em 0,25× no `npm run studio`.
