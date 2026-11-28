# EP02 — Crie eventos privados e convide seus amigos

**Arquivo:** `out/ep02/TNEVE_EP02_EVENTO_PRIVADO_1080x1920_60fps.mp4`: 1080×1920, **60 fps**, H.264 BT.709, **32,4 s** (1944 frames), **sem áudio**.
**Composições:** `EP02-EVENTO-PRIVADO` (final) e `EP02-GUIDES` (safe areas e timecode, para revisão).
**Código:** `src/ep02/` (`data.ts` concentra personagens, evento, tempos, câmeras e títulos; `ui.tsx` reúne a interface reconstruída; `Episode02.tsx` faz a direção). Reaproveita `src/campaign/` (curvas, molas, tipografia cinética, contador animado e assinatura) e o card do evento e o botão de participação do EP01, agora configuráveis.

## Conceito: dois mundos, uma conexão
- **Otávio** (criador) tem como cor de mundo o **rosa**: placa inclinada atrás do celular e padrão orgânico rosa.
- **Marina** (convidada) tem como cor de mundo o **ciano**: placa e padrão orgânico ciano.
- **Dourado** = o evento privado: pin da seleção, "convidados." no título e pin no mapa da Marina.
- A base branca continua. A troca de cor do mundo acompanha a troca de perspectiva (cena 06), por isso tem justificativa narrativa.
- O **selo de perspectiva** ("Otávio · Criador" / "Marina · Convidada") é um elemento editorial **fora do app**: não tem seta, menu nem aparência de seletor de conta.

## Linha do tempo
| Tempo | Cena | O que acontece | Continuidade |
|---|---|---|---|
| 0–2,0 s | 01 Gancho | "Que tal reunir sua **galera?**" (letras em onda) + avatares do Otávio, da Marina e um círculo "+" tracejado | O avatar do Otávio voa e vira o selo de perspectiva |
| 1,95–5,3 s | 02 Mapa | O celular entra em 3D sobre a placa rosa. O "+" pulsa e comprime. O card real "Selecionar ponto no mapa" sobe, o pin dourado cai com mola e sombra, o mapa desliza com o pin fixo no centro (comportamento real) e "Confirmar ponto" é pressionado | O botão se expande e vira o formulário |
| 5,3–9,3 s | 03 Criar | "Nome do evento" emerge, ganha foco ciano e cursor de texto, e recebe a digitação **"Fim de tarde com amigos"** em ritmo natural. Rolagem real até "Data e horário": "Sáb, 12 Dez" e "16:00" entram por máscara | O campo volta ao lugar e a página rola |
| 9,2–12,6 s | 04 Privado | As opções reais Público e Privado emergem. Privado comprime, a borda petróleo se desenha, o cadeado "clica", o check se desenha e Público perde destaque | "Criar evento" comprime e se expande em petróleo até a página do evento |
| 12,3–16,2 s | 05 Convite | A linha da aba desliza para **Convites** e a Marina aparece em "Sugestões de amigos". O avatar pulsa, "+ Convidar" comprime e a linha se desprende da lista e desce para "Amigos convidados". A lista fecha o espaço na hora, o contador vai de 0 a **1 amigo convidado** e o botão vira **"Não visto"**, com "Convite enviado agora" (estado real da captura) | A câmera aproxima a linha convidada |
| 16,3–19,1 s | 06 Conexão | **Elemento compartilhado:** o avatar da Marina sai da linha convidada e o do Otávio sai do selo. Os dois viram retratos em cards arredondados com os rótulos "Otávio · Criador" e "Marina · Convidada". Uma trajetória rosa → ciano se desenha, o cartão **"Convite para evento · Fim de tarde com amigos"** viaja do Otávio até a Marina, o anel ciano pulsa na chegada e o Otávio sai de foco | O retrato da Marina vira o novo selo de perspectiva e o cartão voa até o sino do app dela |
| 19,1–23,1 s | 07 Notificação | O sino balança, aparece o badge "1" e a central de notificações abre a partir do sino. O item **"Convite para evento / Otávio convidou você para participar do evento Fim de tarde com amigos. / agora / Ver convite"** se forma em sequência, emerge e fica ~1,5 s para leitura. "Ver convite" é pressionado | O painel fecha e revela o mapa da Marina (transição editorial) |
| 23,1–26,0 s | 08 Mapa da convidada | O pin **dourado** cai no mesmo ponto escolhido pelo Otávio, com ondas e brilho discreto, entre pins petróleo de eventos públicos. Uma chamada editorial diz "Fim de tarde com amigos · Evento privado · só para convidados" | O pin dourado vira o card do evento |
| 26,0–29,4 s | 09 Resposta | Card do evento na visão da Marina (o mesmo componente do EP01), com capa gráfica de pôr do sol. **Visto → Tenho interesse → Vou** (ciano), com a linha de contadores emergindo: interesse 0→1→0, **vão 0→1**, visto 1 | O card desce e sai |
| 29,4–32,4 s | 10 Assinatura | "Seu evento. / **Sua galera.**" se recolhe sob o ícone azul do app, com os avatares do Otávio e da Marina encaixados nos cantos, e fecha com "Baixe o **TNEVE.**" e tneve.com.br | — |

## O que deliberadamente não se move
- **Conteúdo das telas quando o celular entra:** uma só entrada por contêiner.
- **"Confirmar ponto" e "Criar evento":** não flutuam. Comprimem e disparam a transição, com menos partes em movimento.
- **Pins petróleo de eventos públicos:** ficam parados, para o dourado ser o único em destaque.
- **Contador "visto":** fixo.

## Decisões e pontos não confirmados nas referências (demonstração conceitual)
| Ponto | Como ficou | Por quê |
|---|---|---|
| Nome do criador | **Otávio** (@otavio), em vez de João | Pedido explícito |
| Mapa | **Reconstrução vetorial** no estilo do mapa claro do app (ruas, mar, nomes de bairros de Maceió) | Nitidez em close-ups e mapa "vivo". Não é recorte de tile, por isso não leva a atribuição OpenStreetMap/OpenFreeMap. Se preferir o mapa real, dá para trocar por um recorte com atribuição |
| Estado inicial da visibilidade | Público começa selecionado | A captura só mostra o Privado selecionado. Considerei o padrão mais provável |
| Campos de data e horário | Campos demonstrativos ("Data", "Início") no estilo dos inputs reais | O seletor real não aparece nas capturas |
| "Ver convite" → mapa | Transição **editorial** (o painel fecha e revela o mapa) | A rota real não foi confirmada. O título explica o fato novo |
| Aparência do pin dourado no mapa da convidada | Mesmo desenho do pin de seleção, com ondas e brilho | Não há captura dessa tela, então segui a descrição funcional |
| Outros amigos sugeridos | "Bia Andrade" e "Caio Lins" (fictícios, avatar com letra) | Deixam a lista crível sem usar usuários reais. Dá para remover em `data.ts` |
| Outras notificações | Omitidas | As da captura têm dados de pessoas reais |
| Capa do evento | Gráfico de pôr do sol com o padrão orgânico | Não havia foto adequada para "Fim de tarde com amigos" |
| Contador "visto" | 1 | Demonstrativo (a Marina viu o evento) |
| Duração | 32,4 s | Leitura da notificação e da assinatura |

## Limitações
- Revisei quadros-chave em contact sheets e stills, em meia resolução e na resolução final: legibilidade, safe areas, sobreposições, nomes e contadores. Corrigi vazios entre cenas, título encostando no celular, palavras se cruzando na assinatura e o convite cobrindo o rótulo.
- **Ainda não validado:** a sensação das molas, da digitação e da transição de conexão em velocidade real. Assista em 0,25× no `npm run studio` e no celular.
- O vídeo não tem áudio. A edição sonora será feita à parte.
