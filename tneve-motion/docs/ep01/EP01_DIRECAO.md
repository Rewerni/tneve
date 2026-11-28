# EP01 — Estados de participação · direção e coreografia

**Arquivo:** `out/ep01/TNEVE_EP01_PARTICIPACAO_1080x1920_60fps.mp4`, 1080×1920, **60 fps**, H.264 (BT.709), **18,5 s** (1110 frames), **sem áudio**.
**Composições:** `EP01-PARTICIPACAO` (final) e `EP01-GUIDES` (safe areas + timecode, para revisão).
**Código:** `src/ep01/` (episódio) e `src/campaign/` (sistema reutilizável). Todos os textos, dados, estados e tempos estão em `src/ep01/data.ts`.

## Decisões em relação ao briefing
| Pedido | Decisão | Motivo |
|---|---|---|
| Duração ~18 s | **18,5 s** | 0,5 s a mais de leitura da assinatura com CTA |
| Áudio | **Nenhum** | Orientação adicional: design sonoro desconsiderado nesta etapa |
| Evento "Música ao pôr do sol" | **"Samba na Casa Maré"** com a foto oficial enviada | Substituição pedida; recorte proporcional (foco vertical 60 %) preserva músicos e instrumentos |
| Logomarca no encerramento | **Ícone azul do app** com cantos arredondados (23,5 %) | Pedido posterior; escala sempre uniforme, sem redesenho |
| Como o usuário troca de estado | **Demonstração conceitual**: o botão se comprime e se transforma, **sem dedo, cursor, toque ou menu** | As capturas não mostram o mecanismo de interação (item 7) |
| Dados demonstrativos | Data, horário e local (**Casa Maré**) fictícios; endereço "Maceió, AL · **evento demonstrativo**" | Identificação discreta dentro da própria interface |
| Contadores | Só **vão · interesse · visto**, com os valores reais da tabela (0/0/5 → 0/1/5 → 1/0/5 → 0/0/5) | Sem contador de "não vão" |
| UI | Reconstruída em camadas (React + SVG) a partir das 5 capturas, **sem a barra do Safari nem o relógio** | Cada parte anima de forma independente |

## Linha do tempo (coreografia)
| Tempo | Elemento | Papel | Movimento | Relação |
|---|---|---|---|---|
| 0,08–0,9 s | "Seu próximo" → **rolê** → "começa aqui." | Lead: **rolê** (330 px, ciano) | Máscara por mola; letras de "rolê" com gaps decrescentes (0 / 55 / 100 / 135 ms) e giro 9°→0 | Leitura em onda; "começa aqui." sobrepõe o pouso de "rolê" |
| 0,74 s | Curvas de nível | Decoração | Uma onda percorre os anéis quando "rolê" pousa | Sincronizada ao impacto do lead |
| 1,95–2,85 s | Câmera desce | Transição | Gancho sobe e celular entra por baixo **no mesmo movimento** (ease-in-out forte) | Continuidade espacial, sem corte |
| 2,5 s | "Encontrou um evento?" | Lead | Onda de palavras | Celular já entrou: uma só entrada por contêiner, sem stagger na UI |
| 2,85–4,15 s | Celular 3D | Suporte | Inclinação 18°/−20° → 0° + push in lento | Perspectiva moderada, sem giro gratuito |
| 4,25 s | **Card emerge do celular** | Lead | Card sobe (mola suave) com sombra crescente; celular recua, desfoca e some | Origem do card fica clara |
| 4,25–5,45 s | Câmera → close no botão | — | Ease-in-out | Conduz a atenção ao canto superior direito |
| 5,43–5,85 s | Botão "Visto" | Lead | Emerge da interface (+10 %, sombra) e comprime 6 % por 120 ms | Antecipação |
| 5,85 s | Visto → **Tenho interesse** | Lead | Largura por mola (overshoot discreto), branco → dourado em 160 ms, olho sai girando e estrela entra, texto troca por máscara | Uma família de tempo só |
| 6,3–6,95 s | Câmera abre para o card | — | Ease-in-out | Botão → câmera → contador |
| 6,55 s | Linha de contadores | Suporte | **Emerge do card** (+25 %, chip com sombra) | Legível em tela pequena |
| 6,85 s | **interesse 0 → 1** | Lead | Rolagem com máscara (sobe ao aumentar), +42 %, dourado, retorno elástico | Chega junto com o fim do movimento de câmera |
| 8,75 s | Tenho interesse → **Vou** | Lead | Mesmo morphing; dourado → ciano | — |
| 9,2 / 9,28 s | interesse 1 → 0 · **vão 0 → 1** | Suporte / Lead | Decremento menor (+20 %, tom neutro, rola para baixo); incremento em destaque (+42 %, ciano) | Sobreposição de 80 ms: causa → efeito |
| 11,7 s | Vou → **Não vou** | Lead | Ciano → branco, ícone de círculo com X do app, texto escuro | Neutro, sem cara de erro |
| 12,15 s | **vão 1 → 0** | Lead | Rola para baixo, +32 %, azul-claro profundo | Sem vermelho nem alerta |
| 13,55–14,15 s | Card volta ao celular | — | Inverso da emergência | Fecha o arco espacial |
| 14,1–14,85 s | Câmera sobe | Transição | Celular sai por baixo (espelha a abertura) | Simetria com o gancho |
| 14,68 s | **Descubra. Escolha. Viva.** | Lead | Palavras empilhadas, gaps decrescentes; "Viva." em ciano | — |
| 15,78 s | Frase → linha | Suporte | Encolhe primeiro e depois desliza (as linhas nunca se cruzam) | Libera espaço para o ícone |
| 16,2 s | **Ícone do app** | Lead | Mola (0,86 → 1, sobe 70 px), sombra cresce, um reflexo de vidro | Onda ciano nas curvas de nível |
| 16,82 s | **Baixe o app.** + tneve.com.br | Suporte | Máscara; URL só em fade | Hold final de ~1,5 s |

## O que NÃO se move, e por quê
- **Conteúdo do card dentro do celular:** o celular é quem entra; o card já está lá (uma entrada por contêiner).
- **Pílulas "Evento existe? / começou?":** não fazem parte da funcionalidade do episódio.
- **Contador "visto":** fixo em 5. A tabela mostra que ele não muda com interesse, vou ou não vou.
- **Decremento de contador:** destaque menor e tom neutro, para que só o incremento seja o lead.

## Sistema reutilizável (`src/campaign/`)
`motion.ts` (curvas, molas, keyframes de câmera), `Kinetic.tsx` (tipografia cinética + títulos de cena), `Counter.tsx` (Animated Counter), `Topo.tsx` (curvas de nível com ondas), `Signature.tsx` (assinatura final com ícone + CTA), `Icons.tsx` (ícones de traço no estilo Lucide), `palette.ts` (tons de texto com contraste), `SafeOverlay.tsx`.
Em um próximo episódio: copie `src/ep01/` para `src/ep02/`, troque `data.ts` e os componentes de UI específicos e reaproveite câmera, títulos, contador, topo e assinatura.

## Limitações e verificação
- Revisei os quadros críticos em contact sheets e stills a 1080×1920: sobreposições, safe areas, legibilidade, cortes e valores dos contadores. O que encontrei foi corrigido: cruzamento das palavras na assinatura, logo surgindo sobre a frase e fonte padrão nos números.
- **Ainda não validado:** a sensação das molas e do morphing em velocidade real. Vale assistir em 0,25× no editor (`npm run studio`) e no celular.
- Entre dourado e ciano, o botão passa por um meio-tom esverdeado durante ~3 frames (cor interpolada em RGB). Não aparece em velocidade normal.
- O vídeo não tem áudio. A trilha e os efeitos serão feitos à parte.
