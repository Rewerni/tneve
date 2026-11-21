import React, {createContext, useContext} from 'react';

export type RenderSettings = {
  /** Mostrar rótulos dos placeholders de footage/app. */
  labels: boolean;
  /** Overlay de safe areas do Reels (revisão). */
  guides: boolean;
  /** Modo overlay: sem fundo e sem placas de footage (para export com alpha). */
  overlay: boolean;
  /** Legenda discreta no gancho (C01). */
  hookCaption: boolean;
};

export const DEFAULT_SETTINGS: RenderSettings = {labels: true, guides: false, overlay: false, hookCaption: true};

const Ctx = createContext<RenderSettings>(DEFAULT_SETTINGS);
export const SettingsProvider: React.FC<{value: RenderSettings; children: React.ReactNode}> = ({value, children}) => (
  <Ctx.Provider value={value}>{children}</Ctx.Provider>
);
export const useSettings = () => useContext(Ctx);
