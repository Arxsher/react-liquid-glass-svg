import { useMemo, useState } from 'react';
import Glass from '../glass/Glass.jsx';
import MergeField from '../glass/MergeField.jsx';
import GlassTabs from './GlassTabs.jsx';
import { LogoMark } from './Logo.jsx';
import { Icon } from './icons.jsx';
import { CARD_GLASS } from './cardGlass.js';
import './widgets.css';

const NAV = [
  { id: 'home', label: 'Home' },
  { id: 'docs', label: 'Docs' },
  { id: 'about', label: 'About' },
];

// A glass navigation bar: brand pill, a tab group whose thumb is a lens you
// can drag, and a dark call to action.
export function NavbarDemo() {
  const [page, setPage] = useState('home');
  return (
    <div className="demo-nav">
      <Glass className="demo-nav__brand on-glass" interactive {...CARD_GLASS}>
        <LogoMark size={22} />
        <span>Haven</span>
      </Glass>
      <GlassTabs items={NAV} value={page} onChange={setPage} label="Pages" size={44} shell={CARD_GLASS} />
      <Glass as="button" type="button" className="demo-nav__cta on-glass" interactive tint="#050507" tintAmount={0.86} shadow={0.7}>
        Sign in
      </Glass>
    </div>
  );
}

// Buttons: tinted, clear, dark, round icon buttons and small chips.
export function ButtonsDemo() {
  const [liked, setLiked] = useState(false);
  const [chip, setChip] = useState('All');
  return (
    <div className="demo-buttons">
      <div className="demo-buttons__row">
        <Glass as="button" type="button" className="demo-btn on-glass" interactive tint="accent" tintAmount={0.55}>
          Get started
        </Glass>
        <Glass as="button" type="button" className="demo-btn on-glass" interactive {...CARD_GLASS}>
          Learn more
        </Glass>
        <Glass as="button" type="button" className="demo-btn on-glass" interactive tint="#050507" tintAmount={0.86} shadow={0.7}>
          Download
        </Glass>
      </div>
      <div className="demo-buttons__row">
        <Glass as="button" type="button" className="demo-round on-glass" interactive aria-label="Play" {...CARD_GLASS}>
          <Icon name="play" size={20} />
        </Glass>
        <Glass
          as="button"
          type="button"
          className="demo-round on-glass"
          interactive
          aria-pressed={liked}
          aria-label="Like"
          {...CARD_GLASS}
          tint={liked ? 'accent' : 'ink'}
          tintAmount={liked ? 0.6 : CARD_GLASS.tintAmount}
          onClick={() => setLiked((l) => !l)}
        >
          <Icon name="heart" size={20} />
        </Glass>
        <Glass as="button" type="button" className="demo-round on-glass" interactive aria-label="Share" {...CARD_GLASS}>
          <Icon name="share" size={20} />
        </Glass>
        <Glass as="button" type="button" className="demo-round demo-round--big on-glass" interactive aria-label="Add" {...CARD_GLASS} strength={1}>
          <Icon name="plus" size={26} />
        </Glass>
      </div>
      <div className="demo-buttons__row" role="group" aria-label="Filter">
        {['All', 'Photos', 'Music', 'Notes'].map((c) => (
          <Glass
            key={c}
            as="button"
            type="button"
            className="demo-chip on-glass"
            interactive
            aria-pressed={chip === c}
            {...CARD_GLASS}
            tint={chip === c ? 'accent' : 'ink'}
            tintAmount={chip === c ? 0.5 : CARD_GLASS.tintAmount}
            onClick={() => setChip(c)}
          >
            {c}
          </Glass>
        ))}
      </div>
    </div>
  );
}

// Glass that merges: drag one button into another and they flow together,
// like iOS 26 controls inside one glass container.
export function MergeDemo() {
  const [liked, setLiked] = useState(false);
  const items = useMemo(
    () => [
      { id: 'liquid', w: 132, h: 52, x: 0.2, y: 0.36, label: 'Liquid', children: 'Liquid' },
      { id: 'play', w: 56, h: 56, x: 0.43, y: 0.36, label: 'Play', children: <Icon name="play" size={20} /> },
      { id: 'like', w: 56, h: 56, x: 0.56, y: 0.36, label: 'Like', onActivate: () => setLiked((l) => !l) },
      { id: 'share', w: 56, h: 56, x: 0.69, y: 0.36, label: 'Share', children: <Icon name="share" size={20} /> },
      { id: 'add', w: 64, h: 64, x: 0.85, y: 0.62, label: 'Add', children: <Icon name="plus" size={24} /> },
      { id: 'glass', w: 112, h: 48, x: 0.42, y: 0.7, label: 'Glass', children: 'Glass' },
    ],
    [],
  );
  const withHeart = items.map((it) =>
    it.id === 'like' ? { ...it, children: <span className={`demo-heart ${liked ? 'is-on' : ''}`}><Icon name="heart" size={20} /></span> } : it,
  );
  return (
    <div className="demo-merge">
      <MergeField items={withHeart} height={280} />
      <p className="demo-merge__hint">Drag a button into another</p>
    </div>
  );
}
