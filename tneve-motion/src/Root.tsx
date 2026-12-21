import React from 'react';
import {Composition, Sequence} from 'remotion';
import {DEFAULT_SETTINGS} from './components/Settings';
import {DURATION, FPS} from './data/cues';
import {END_CARD_FROM, END_CARD_HOLD_FRAMES, SECTIONS} from './data/sections';
import {Master, MasterProps} from './Master';
import {H, W} from './theme/tokens';
import {Episode01} from './ep01/Episode01';
import {DURATION_S as EP01_S, FPS as EP01_FPS} from './ep01/data';
import {Episode02} from './ep02/Episode02';
import {DURATION_V2, EpisodeV2} from './ep02/EpisodeV2';
import {DURATION_V3, EpisodeV3} from './ep02/EpisodeV3';
import {LaunchLP, LP_DURATION} from './lp/LaunchLP';
import {EP03_DURATION, Episode03} from './ep03/Episode03';
import {HOTEL_FRAMES, HotelCampaign} from './hotel/HotelCampaign';
import {DURATION_S as EP02_S, FPS as EP02_FPS} from './ep02/data';

const base: MasterProps = {withAudio: false, ...DEFAULT_SETTINGS};

/** Recorte de um trecho da mestre mantendo o tempo absoluto interno. */
const Cut: React.FC<MasterProps & {from: number}> = ({from, ...props}) => (
  <Sequence from={-from}>
    <Master {...props} />
  </Sequence>
);

export const RemotionRoot: React.FC = () => (
  <>
    {/* Revisão: com a locução real */}
    <Composition id="MASTER-PREVIEW" component={Master} durationInFrames={DURATION} fps={FPS} width={W} height={H} defaultProps={{...base, withAudio: true}} />
    {/* Mesma timeline, sem áudio — para montar no CapCut */}
    <Composition id="MOTION-NO-AUDIO" component={Master} durationInFrames={DURATION} fps={FPS} width={W} height={H} defaultProps={base} />
    {/* Revisão técnica: safe areas do Reels + palavra ativa */}
    <Composition id="GUIDES-PREVIEW" component={Master} durationInFrames={DURATION} fps={FPS} width={W} height={H} defaultProps={{...base, withAudio: true, guides: true}} />

    {/* End card isolado (mesmo tempo da mestre) e versão com respiro extra (proposta, requer aprovação) */}
    <Composition id="END-CARD" component={Cut} durationInFrames={DURATION - END_CARD_FROM} fps={FPS} width={W} height={H} defaultProps={{...base, from: END_CARD_FROM}} />
    <Composition id="END-CARD-HOLD" component={Cut} durationInFrames={DURATION - END_CARD_FROM + END_CARD_HOLD_FRAMES} fps={FPS} width={W} height={H} defaultProps={{...base, from: END_CARD_FROM}} />

    {SECTIONS.map((s) => (
      <Composition key={s.id} id={s.id} component={Cut} durationInFrames={s.to - s.from} fps={FPS} width={W} height={H} defaultProps={{...base, from: s.from}} />
    ))}

    {/* Overlay com alpha (tipografia + papel recortado de C03–C05) para pôr sobre footage real */}
    <Composition id="ALPHA-OVERLAY-C03-C05" component={Cut} durationInFrames={SECTIONS[4].to - SECTIONS[2].from + 6} fps={FPS} width={W} height={H}
      defaultProps={{...base, overlay: true, labels: false, from: SECTIONS[2].from}} />

    {/* ===== Campanhas de funcionalidade ===== */}
    {/* EP01 — Estados de participação (sem áudio, 60 fps) */}
    <Composition id="EP01-PARTICIPACAO" component={Episode01} durationInFrames={Math.round(EP01_S * EP01_FPS)} fps={EP01_FPS} width={W} height={H} defaultProps={{guides: false}} />
    {/* EP02 — Eventos privados e convites (sem áudio, 60 fps) */}
    <Composition id="EP02-EVENTO-PRIVADO" component={EpisodeV2} durationInFrames={Math.round(DURATION_V2 * EP02_FPS)} fps={EP02_FPS} width={W} height={H} defaultProps={{guides: false}} />
    <Composition id="EP02-GUIDES" component={EpisodeV2} durationInFrames={Math.round(DURATION_V2 * EP02_FPS)} fps={EP02_FPS} width={W} height={H} defaultProps={{guides: true}} />
    {/* TV de hotel — 1920×1080, 30 fps, loop contínuo */}
    <Composition id="HOTEL-TV-LOOP" component={HotelCampaign} durationInFrames={HOTEL_FRAMES} fps={30} width={1920} height={1080} />
    <Composition id="HOTEL-TV-LOOP-OCEANO" component={HotelCampaign} durationInFrames={HOTEL_FRAMES} fps={30} width={1920} height={1080} defaultProps={{dark: true}} />
    <Composition id="HOTEL-TV-LOOP-VERTICAL" component={HotelCampaign} durationInFrames={HOTEL_FRAMES} fps={30} width={1080} height={1920} defaultProps={{vertical: true}} />
    {/* EP03 — Convite para evento público (sem áudio, 60 fps) */}
    <Composition id="EP03-CONVITE-PUBLICO" component={Episode03} durationInFrames={Math.round(EP03_DURATION * 60)} fps={60} width={W} height={H} defaultProps={{guides: false}} />
    <Composition id="EP03-GUIDES" component={Episode03} durationInFrames={Math.round(EP03_DURATION * 60)} fps={60} width={W} height={H} defaultProps={{guides: true}} />
    {/* Lançamento da página TNEVE para Empresas (sem áudio, 60 fps) */}
    <Composition id="LP-EMPRESAS-LANCAMENTO" component={LaunchLP} durationInFrames={LP_DURATION * 60} fps={60} width={W} height={H} defaultProps={{guides: false}} />
    <Composition id="LP-EMPRESAS-GUIDES" component={LaunchLP} durationInFrames={LP_DURATION * 60} fps={60} width={W} height={H} defaultProps={{guides: true}} />
    {/* EP02 v3 — versão coletiva (Otávio convida um grupo de amigos) */}
    <Composition id="EP02-V3-GALERA" component={EpisodeV3} durationInFrames={Math.round(DURATION_V3 * EP02_FPS)} fps={EP02_FPS} width={W} height={H} defaultProps={{guides: false}} />
    {/* versão 1 do EP02 (arquivo, substituída pela v2 a pedido) */}
    <Composition id="EP02-V1-ARQUIVO" component={Episode02} durationInFrames={Math.round(EP02_S * EP02_FPS)} fps={EP02_FPS} width={W} height={H} defaultProps={{guides: false}} />
    <Composition id="EP01-GUIDES" component={Episode01} durationInFrames={Math.round(EP01_S * EP01_FPS)} fps={EP01_FPS} width={W} height={H} defaultProps={{guides: true}} />
  </>
);
