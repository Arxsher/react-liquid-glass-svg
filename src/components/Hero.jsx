import Glass from '../glass/Glass.jsx';
import { usePanel } from '../glass/context.js';
import { supportsRefraction } from '../glass/support.js';
import { useRef } from 'react';
import SceneBackdrop from '../scene/SceneBackdrop.jsx';
import GlyphField from '../scene/GlyphField.jsx';
import { Icon } from './icons.jsx';
import './chrome.css';

export default function Hero() {
  const { setPanelOpen } = usePanel();
  const copyRef = useRef(null);

  return (
    <div className="hero" id="top">
      <GlyphField clearRef={copyRef} />
      <div className="hero-band">
        <SceneBackdrop />
      </div>
      <div className="hero-copy" ref={copyRef}>
        <Glass className="hero-badge" tint="#40029c" tintAmount={0.85} contentClassName="hero-badge__inner">
          <span className="hero-badge__dot" />
          React · SVG filters · not just iOS
        </Glass>
        <h1 className="title-glow">Liquid glass for the web, in React.</h1>
        <p className="hero-lede">
          Apple’s liquid glass shouldn’t be locked to iOS. This brings it to the browser with SVG filters (real refraction at
          the rim, a lit edge) so Windows, Linux, macOS and Android get it too. Every knob is exposed: drag the lens, open the
          controls, make it yours.
        </p>
        <div className="hero-actions">
          <Glass
            as="a"
            href="#components"
            className="hero-btn"
            interactive
            tint="#40029c"
            tintAmount={0.9}
            onClick={(e) => {
              // Land with the showcase in the middle of the screen, clear of the navbar.
              e.preventDefault();
              document.getElementById('components')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
            }}
          >
            See the components
          </Glass>
          <Glass as="button" type="button" className="hero-btn" interactive tint="#140e25" tintAmount={0.9} onClick={() => setPanelOpen(true)}>
            <Icon name="sliders" />
            Tune the glass
          </Glass>
        </div>
        {supportsRefraction ? (
          <p className="hero-note">
            Full refraction in Chromium browsers (Chrome, Edge, Arc, Brave) on desktop and Android. Safari, Firefox and iOS
            browsers get frosted glass.
          </p>
        ) : (
          <Glass className="hero-fallback" radius={14} tint="ink" tintAmount={0.4}>
            You’re seeing the frosted fallback: this browser can’t refract through SVG filters. Open the page in Chrome, Edge or
            Arc for the real liquid glass.
          </Glass>
        )}
      </div>
    </div>
  );
}
