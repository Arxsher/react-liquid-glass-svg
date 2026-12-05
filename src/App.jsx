import React, { useState } from 'react';
import MainNavbar from './components/MainNavbar';
import LiquidGlassSurface from './components/LiquidGlassSurface';
import FloatingLiquidMagnifier from './components/FloatingLiquidMagnifier';
import { REPO_URL, AUTHOR_URL, sections } from './content';
import './index.css';

const glassPresets = {
  badge: {
    width: 248,
    height: 38,
    radius: 19,
    bezelWidth: 8,
    glassThickness: 105,
    refractiveIndex: 1.5,
    bezelType: 'convex_squircle',
    shape: 'pill',
    blur: 2,
    scaleRatio: 0.7,
    specularOpacity: 0.38,
    specularSaturation: 19,
    background: 'rgba(248, 245, 240, 0.12)',
    shadow: '0 8px 22px rgba(234, 88, 50, 0.12)',
    border: '0.5px solid rgba(255,255,255,0.2)',
    contentStyle: { display: 'flex', alignItems: 'center', justifyContent: 'center' },
  },
  primaryButton: {
    width: 184,
    height: 54,
    radius: 27,
    bezelWidth: 12,
    glassThickness: 112,
    refractiveIndex: 1.5,
    bezelType: 'convex_squircle',
    shape: 'pill',
    blur: 2,
    scaleRatio: 0.7,
    specularOpacity: 0.42,
    specularSaturation: 19,
    background: 'rgba(19, 19, 22, 0.32)',
    shadow: '0 12px 28px rgba(0, 0, 0, 0.14)',
    border: '0.5px solid rgba(255,255,255,0.18)',
    contentStyle: { display: 'flex', alignItems: 'center', justifyContent: 'center' },
  },
  secondaryButton: {
    width: 164,
    height: 54,
    radius: 27,
    bezelWidth: 12,
    glassThickness: 112,
    refractiveIndex: 1.5,
    bezelType: 'convex_squircle',
    shape: 'pill',
    blur: 2,
    scaleRatio: 0.7,
    specularOpacity: 0.4,
    specularSaturation: 19,
    background: 'rgba(248, 248, 248, 0.1)',
    shadow: '0 8px 22px rgba(0, 0, 0, 0.1)',
    border: '0.5px solid rgba(255,255,255,0.22)',
    contentStyle: { display: 'flex', alignItems: 'center', justifyContent: 'center' },
  },
  creditPill: {
    width: 176,
    height: 38,
    radius: 19,
    bezelWidth: 8,
    glassThickness: 105,
    refractiveIndex: 1.5,
    bezelType: 'convex_squircle',
    shape: 'pill',
    blur: 2,
    scaleRatio: 0.7,
    specularOpacity: 0.4,
    specularSaturation: 19,
    background: 'rgba(248, 248, 248, 0.1)',
    shadow: '0 6px 18px rgba(0, 0, 0, 0.1)',
    border: '0.5px solid rgba(255,255,255,0.24)',
    contentStyle: { display: 'flex', alignItems: 'center', justifyContent: 'center' },
  },
};

function App() {
  const [activeId, setActiveId] = useState(sections[0].id);
  const activeIndex = sections.findIndex((s) => s.id === activeId);
  const section = sections[activeIndex];
  const goNext = () => setActiveId(sections[(activeIndex + 1) % sections.length].id);

  return (
    <div className="app-container">
      <div className="background-image-layer"></div>
      <div className="background-overlay"></div>

      <MainNavbar items={sections} activeId={activeId} onChange={setActiveId} />
      <FloatingLiquidMagnifier />

      <main className="hero">
        <LiquidGlassSurface className="badge" {...glassPresets.badge}>
          <div className="glass-label">{section.badge}</div>
        </LiquidGlassSurface>

        <div className="hero-copy" key={section.id}>
          <h1>{section.title}</h1>
          <p>{section.body}</p>
        </div>

        <div className="actions">
          <LiquidGlassSurface className="primary-btn" {...glassPresets.primaryButton}>
            <a href={REPO_URL} target="_blank" rel="noreferrer" className="glass-link glass-link-dark">
              View on GitHub →
            </a>
          </LiquidGlassSurface>

          <LiquidGlassSurface className="secondary-btn" {...glassPresets.secondaryButton}>
            <button type="button" onClick={goNext} className="glass-link glass-link-light">
              {section.next}
            </button>
          </LiquidGlassSurface>
        </div>
      </main>

      <LiquidGlassSurface className="credit-pill" {...glassPresets.creditPill}>
        <a href={AUTHOR_URL} target="_blank" rel="noreferrer" className="glass-label glass-label-credit">
          Built by Arxsher
        </a>
      </LiquidGlassSurface>
    </div>
  );
}

export default App;
