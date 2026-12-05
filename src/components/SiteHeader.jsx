import { useEffect, useState } from 'react';
import Glass from '../glass/Glass.jsx';
import Logo from './Logo.jsx';
import { GitHubIcon } from './icons.jsx';
import './nav.css';

const REPO = 'https://github.com/Arxsher/react-liquid-glass-svg';
const LINKS = [
  { href: '#intro', label: 'Introduction' },
  { href: '#components', label: 'Components' },
  { href: '#how', label: 'How it works' },
];

// After VP0's journal navbar: a transparent row over the hero that, once the
// page scrolls, gathers into a floating pill. Here the pill is liquid glass.
export default function SiteHeader() {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header className={`nav ${scrolled ? 'is-scrolled' : ''}`}>
      <div className="nav__bar">
        {/* The pill. Always mounted (its maps are made once), shown on scroll
            with a scale and visibility, never a fade, so the glass keeps
            seeing the page. */}
        <Glass
          className="nav__glass"
          lite
          strength={0.75}
          bezel={18}
          thickness={130}
          tint="ink"
          tintAmount={0.22}
          shadow={0.75}
          aria-hidden="true"
        />
        <div className="nav__row">
          <a href="#top" className="nav__brand" aria-label="Liquid glass, back to top">
            <Logo size={26} />
            <span className="nav__divider" aria-hidden="true" />
            <span className="nav__section">React</span>
          </a>
          <nav className="nav__links" aria-label="Main">
            {LINKS.map((l) => (
              <a
                key={l.href}
                href={l.href}
                onClick={
                  l.href === '#components'
                    ? (e) => {
                        e.preventDefault();
                        document.getElementById('components')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
                      }
                    : undefined
                }
              >
                {l.label}
              </a>
            ))}
            <span className="nav__soon" title="Coming soon">
              Docs <small>soon</small>
            </span>
          </nav>
          <div className="nav__end">
            <Glass
              as="a"
              href={REPO}
              className="nav__github"
              interactive
              tint="#050507"
              tintAmount={0.86}
              shadow={0.7}
              aria-label="Source on GitHub"
            >
              <GitHubIcon />
              <span>GitHub</span>
            </Glass>
          </div>
        </div>
      </div>
    </header>
  );
}
