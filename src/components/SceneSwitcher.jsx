import { useScene } from '../scene/context.js';
import { SCENES, SCENE_IDS } from '../scene/scenes.js';
import GlassTabs from './GlassTabs.jsx';
import { CARD_GLASS } from './cardGlass.js';

const ITEMS = SCENE_IDS.map((id) => ({ id, label: SCENES[id].label, dot: SCENES[id].accent }));

export default function SceneSwitcher() {
  const { sceneId, setSceneId } = useScene();
  return <GlassTabs items={ITEMS} value={sceneId} onChange={setSceneId} label="Scene" size={50} className="scene-tabs" shell={CARD_GLASS} />;
}
