import { useEffect, useId, useRef, useState } from 'react';
import Glass from '../glass/Glass.jsx';
import { useGlassSettings } from '../glass/context.js';
import { PRESETS } from '../glass/settings.js';
import { useScene } from '../scene/context.js';
import { SCENES, SCENE_IDS } from '../scene/scenes.js';
import { Icon } from './icons.jsx';
import { CARD_GLASS } from './cardGlass.js';
import './widgets.css';

// Search that does things: pick a scene or a preset and the page changes.
export default function SearchBar() {
  const { apply } = useGlassSettings();
  const { setSceneId } = useScene();
  const [query, setQuery] = useState('');
  const [focused, setFocused] = useState(false);
  const [active, setActive] = useState(0);
  const inputRef = useRef(null);
  const listId = useId();

  const options = [
    ...SCENE_IDS.map((id) => ({ id: `scene-${id}`, kind: 'Scene', label: SCENES[id].label, run: () => setSceneId(id) })),
    ...Object.entries(PRESETS).map(([id, p]) => ({ id: `preset-${id}`, kind: 'Preset', label: p.label, run: () => apply(p.settings) })),
  ];
  const q = query.trim().toLowerCase();
  const results = q ? options.filter((o) => `${o.kind} ${o.label}`.toLowerCase().includes(q)).slice(0, 6) : [];
  const open = focused && results.length > 0;

  useEffect(() => {
    const onKey = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        inputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const choose = (o) => {
    o.run();
    setQuery('');
    setActive(0);
  };

  const onKeyDown = (e) => {
    if (e.key === 'ArrowDown' && open) setActive((a) => (a + 1) % results.length);
    else if (e.key === 'ArrowUp' && open) setActive((a) => (a - 1 + results.length) % results.length);
    else if (e.key === 'Enter' && open) choose(results[Math.min(active, results.length - 1)]);
    else if (e.key === 'Escape') setQuery('');
    else return;
    e.preventDefault();
  };

  return (
    <div className="search">
      <Glass
        className={`search__field on-glass ${focused ? 'is-focused' : ''}`}
        {...CARD_GLASS}
        tintAmount={focused ? 0.36 : CARD_GLASS.tintAmount}
        shadow={focused ? 0.85 : 0.55}
        contentClassName="search__inner"
      >
        <Icon name="search" size={18} />
        <input
          ref={inputRef}
          type="search"
          value={query}
          placeholder="Try “aurora” or “frost”…"
          aria-label="Search scenes and presets"
          role="combobox"
          aria-expanded={open}
          aria-controls={listId}
          aria-activedescendant={open ? `${listId}-${active}` : undefined}
          onChange={(e) => {
            setQuery(e.target.value);
            setActive(0);
          }}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          onKeyDown={onKeyDown}
        />
        <Glass as="kbd" className="search__kbd" radius={7} strength={0.4} shadow={0.2}>
          ⌘K
        </Glass>
      </Glass>
      <div className={`search__pop ${open ? 'is-open' : ''}`}>
        <Glass radius={18} className="search__list on-glass" {...CARD_GLASS} contentClassName="search__list-inner">
          <ul id={listId} role="listbox" aria-label="Results">
            {results.map((o, i) => (
              <li
                key={o.id}
                id={`${listId}-${i}`}
                role="option"
                aria-selected={i === active}
                className={i === active ? 'is-active' : ''}
                onPointerDown={(e) => {
                  e.preventDefault();
                  choose(o);
                }}
                onPointerEnter={() => setActive(i)}
              >
                <span>{o.label}</span>
                <span className="search__kind">{o.kind}</span>
              </li>
            ))}
          </ul>
        </Glass>
      </div>
    </div>
  );
}
