import { useEffect, useRef, useState } from 'react';
import Glass from '../glass/Glass.jsx';
import { Icon } from './icons.jsx';
import { CARD_GLASS } from './cardGlass.js';
import './widgets.css';

// A glass button with a glass menu. It opens with a scale from its corner
// (never an opacity fade: that would stop the glass seeing what's behind it).
export default function MenuDemo() {
  const [open, setOpen] = useState(false);
  const [grid, setGrid] = useState(true);
  const [last, setLast] = useState('');
  const wrapRef = useRef(null);
  const buttonRef = useRef(null);
  const menuRef = useRef(null);

  const items = [
    { id: 'new', label: 'New lens', icon: 'lens' },
    { id: 'duplicate', label: 'Duplicate', icon: 'copy' },
    { id: 'share', label: 'Share…', icon: 'share' },
    { id: 'grid', label: 'Show grid', icon: 'grid', checkbox: true },
    { id: 'sep' },
    { id: 'delete', label: 'Delete', icon: 'trash', danger: true },
  ];

  const focusItem = (index) => {
    const els = menuRef.current?.querySelectorAll('[role^="menuitem"]');
    if (!els?.length) return;
    els[(index + els.length) % els.length].focus();
  };

  useEffect(() => {
    if (!open) return undefined;
    const onDown = (e) => {
      if (!wrapRef.current?.contains(e.target)) setOpen(false);
    };
    document.addEventListener('pointerdown', onDown);
    requestAnimationFrame(() => menuRef.current?.querySelector('[role^="menuitem"]')?.focus());
    return () => document.removeEventListener('pointerdown', onDown);
  }, [open]);

  const close = () => {
    setOpen(false);
    buttonRef.current?.focus();
  };

  const choose = (item) => {
    if (item.checkbox) setGrid((g) => !g);
    else setLast(item.label.replace('…', ''));
    close();
  };

  const onMenuKey = (e) => {
    const els = [...menuRef.current.querySelectorAll('[role^="menuitem"]')];
    const i = els.indexOf(document.activeElement);
    if (e.key === 'ArrowDown') focusItem(i + 1);
    else if (e.key === 'ArrowUp') focusItem(i - 1);
    else if (e.key === 'Home') focusItem(0);
    else if (e.key === 'End') focusItem(els.length - 1);
    else if (e.key === 'Escape' || e.key === 'Tab') close();
    else return;
    e.preventDefault();
  };

  return (
    <div className="menu" ref={wrapRef}>
      <Glass
        as="button"
        type="button"
        ref={buttonRef}
        {...CARD_GLASS}
        className="menu__button on-glass"
        interactive
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls="demo-menu"
        onClick={() => setOpen((o) => !o)}
        onKeyDown={(e) => {
          if (e.key === 'ArrowDown') {
            e.preventDefault();
            setOpen(true);
          }
        }}
      >
        Options
        <Icon name="chevron" />
      </Glass>
      <p className="menu__status" aria-live="polite">
        {last ? `${last}: done` : 'Grid ' + (grid ? 'on' : 'off')}
      </p>
      <div className={`menu__pop ${open ? 'is-open' : ''}`}>
        <Glass radius={18} className="menu__panel" {...CARD_GLASS} contentClassName="menu__content">
          <div id="demo-menu" role="menu" aria-label="Options" ref={menuRef} onKeyDown={onMenuKey}>
            {items.map((item) =>
              item.id === 'sep' ? (
                <div key="sep" role="separator" className="menu__sep" />
              ) : (
                <button
                  key={item.id}
                  type="button"
                  role={item.checkbox ? 'menuitemcheckbox' : 'menuitem'}
                  aria-checked={item.checkbox ? grid : undefined}
                  tabIndex={-1}
                  className={`menu__item ${item.danger ? 'is-danger' : ''}`}
                  onClick={() => choose(item)}
                >
                  <Icon name={item.icon} />
                  <span>{item.label}</span>
                  {item.checkbox && grid && (
                    <span className="menu__check">
                      <Icon name="check" />
                    </span>
                  )}
                </button>
              ),
            )}
          </div>
        </Glass>
      </div>
    </div>
  );
}
