import { createContext, useContext } from 'react';

export const SceneContext = createContext({ sceneId: 'dusk', scene: null, setSceneId: () => {} });

/** The current backdrop scene and a setter. */
export function useScene() {
  return useContext(SceneContext);
}
