import { useLayoutEffect, useMemo, useState } from 'react';
import { SceneContext } from './context.js';
import { SCENES, rgb } from './scenes.js';

// Holds the scene. Its children are made by the parent, so switching scenes
// re-renders only what reads the scene, not every glass on the page.
export default function SceneProvider({ initial = 'neon', children }) {
  const [sceneId, setSceneId] = useState(initial);
  const scene = SCENES[sceneId];
  const value = useMemo(() => ({ sceneId, scene, setSceneId }), [sceneId, scene]);

  // The page's colours follow the scene: the paintings dissolve into --bg.
  useLayoutEffect(() => {
    const root = document.documentElement.style;
    root.setProperty('--bg', rgb(scene.bg));
    root.setProperty('--accent', scene.accent);
    root.setProperty('--accent-2', scene.accent2);
    // The painting's own main colour (Neon: its deep blue), for glass that should match it.
    root.setProperty('--scene', rgb(scene.stops[1]));
  }, [scene]);

  return <SceneContext.Provider value={value}>{children}</SceneContext.Provider>;
}
