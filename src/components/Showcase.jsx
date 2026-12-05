import { useState } from 'react';
import Glass from '../glass/Glass.jsx';
import SceneBackdrop from '../scene/SceneBackdrop.jsx';
import { ButtonsDemo, MergeDemo, NavbarDemo } from './Demos.jsx';
import { IOSSliders, IOSSwitches } from './IOSControls.jsx';
import MenuDemo from './MenuDemo.jsx';
import Notifications from './Notifications.jsx';
import PlayerCard from './PlayerCard.jsx';
import SceneSwitcher from './SceneSwitcher.jsx';
import SearchBar from './SearchBar.jsx';
import { Icon } from './icons.jsx';
import './showcase.css';

const ITEMS = {
  navbar: { label: 'Navbar', icon: 'navbar', Widget: NavbarDemo },
  buttons: { label: 'Buttons', icon: 'pointer', Widget: ButtonsDemo },
  merge: { label: 'Merge', icon: 'drops', Widget: MergeDemo },
  switches: { label: 'Switches', icon: 'toggle', Widget: IOSSwitches },
  sliders: { label: 'Sliders', icon: 'sliders', Widget: IOSSliders },
  player: { label: 'Now playing', icon: 'note', Widget: PlayerCard },
  notifications: { label: 'Notifications', icon: 'bell', Widget: Notifications },
  search: { label: 'Search', icon: 'search', Widget: SearchBar, top: true },
  menu: { label: 'Menu', icon: 'list', Widget: MenuDemo, top: true },
  tabbar: { label: 'Tab bar', icon: 'tabs', Widget: SceneSwitcher },
};

// After Zen's "core values" block: a row of pills, then a big rounded panel
// with the painting inside it and the live component on top. Only the
// chosen component is mounted.
export default function Showcase({ items, id, position = 0.5, caption }) {
  const [current, setCurrent] = useState(items[0]);
  const { Widget, top } = ITEMS[current];

  return (
    <figure className="showcase" id={id}>
      <div className="showcase__pills" role="tablist" aria-label="Components">
        {items.map((key) => {
          const selected = key === current;
          return (
            <button
              key={key}
              type="button"
              role="tab"
              aria-selected={selected}
              className="showcase__pill"
              onClick={() => setCurrent(key)}
            >
              {/* The chosen pill turns to liquid glass; the rest stay plain. */}
              {selected && <Glass as="span" className="showcase__pill-glass" strength={0.8} tintAmount={0.08} shadow={0.5} />}
              <span className="showcase__pill-label">
                <Icon name={ITEMS[key].icon} size={17} />
                {ITEMS[key].label}
              </span>
            </button>
          );
        })}
      </div>
      <div className="showcase__panel">
        <SceneBackdrop position={position} fadeTop={0} fadeBottom={0} />
        <div key={current} role="tabpanel" className={`showcase__stage ${top ? 'is-top' : ''}`}>
          <Widget />
        </div>
      </div>
      {caption && <figcaption>{caption}</figcaption>}
    </figure>
  );
}
