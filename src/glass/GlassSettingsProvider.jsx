import { useCallback, useMemo, useState } from 'react';
import { GlassSettingsContext, PanelContext } from './context.js';
import { DEFAULT_SETTINGS } from './settings.js';

export default function GlassSettingsProvider({ initial = DEFAULT_SETTINGS, children }) {
  const [settings, setSettings] = useState(initial);
  const [panelOpen, setPanelOpen] = useState(false);

  const set = useCallback((key, value) => setSettings((current) => ({ ...current, [key]: value })), []);
  const apply = useCallback((next) => setSettings({ ...DEFAULT_SETTINGS, ...next }), []);
  const reset = useCallback(() => setSettings(DEFAULT_SETTINGS), []);

  const value = useMemo(() => ({ settings, set, apply, reset }), [settings, set, apply, reset]);
  const panel = useMemo(() => ({ panelOpen, setPanelOpen }), [panelOpen]);
  return (
    <GlassSettingsContext.Provider value={value}>
      <PanelContext.Provider value={panel}>{children}</PanelContext.Provider>
    </GlassSettingsContext.Provider>
  );
}
