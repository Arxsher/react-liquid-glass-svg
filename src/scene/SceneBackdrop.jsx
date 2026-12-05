import DitherScene from './DitherScene.jsx';
import { useScene } from './context.js';

/** The current scene's painting. Only this re-renders when the scene changes. */
export default function SceneBackdrop(props) {
  const { scene } = useScene();
  return <DitherScene scene={scene} {...props} />;
}
