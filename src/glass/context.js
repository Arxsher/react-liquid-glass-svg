import { createContext, useContext } from 'react';
import { DEFAULT_SETTINGS } from './settings.js';

export const GlassSettingsContext = createContext({
  settings: DEFAULT_SETTINGS,
  set: () => {},
  apply: () => {},
  reset: () => {},
});

/** Whether the Glass controls panel is open. Separate, so toggling it re-renders only its users. */
export const PanelContext = createContext({ panelOpen: false, setPanelOpen: () => {} });

export function usePanel() {
  return useContext(PanelContext);
}

/** The page-wide glass settings and the functions that change them. */
export function useGlassSettings() {
  return useContext(GlassSettingsContext);
}
