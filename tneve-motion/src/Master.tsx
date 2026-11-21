import React from 'react';
import {AbsoluteFill, Audio, staticFile} from 'remotion';
import {FontGate} from './components/FontGate';
import {Guides} from './components/Guides';
import {Grain, Paper} from './components/Paper';
import {RenderSettings, SettingsProvider} from './components/Settings';
import {S01S02Opening} from './scenes/S01S02Opening';
import {S03S05Highlights} from './scenes/S03S05Highlights';
import {S06App} from './scenes/S06App';
import {S07Cta} from './scenes/S07Cta';
import {S08EndCard} from './scenes/S08EndCard';

export type MasterProps = {withAudio: boolean} & RenderSettings;

/** Timeline mestre: todas as cenas usam frames ABSOLUTOS vindos de cues_reais.json. */
export const Master: React.FC<MasterProps> = ({withAudio, ...settings}) => (
  <SettingsProvider value={settings}>
    <FontGate>
      <AbsoluteFill style={{backgroundColor: settings.overlay ? 'transparent' : undefined}}>
        {!settings.overlay ? <Paper /> : null}
        {!settings.overlay ? <S01S02Opening /> : null}
        <S03S05Highlights />
        {!settings.overlay ? (
          <>
            <S06App />
            <S07Cta />
            <S08EndCard />
            <Grain />
          </>
        ) : null}
        {settings.guides ? <Guides /> : null}
      </AbsoluteFill>
    </FontGate>
    {withAudio ? <Audio src={staticFile('audio/narracao.mp3')} /> : null}
  </SettingsProvider>
);
