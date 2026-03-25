import React from 'react';
import MainNavbar from './components/MainNavbar';
import LiquidGlassSurface from './components/LiquidGlassSurface';
import FloatingLiquidMagnifier from './components/FloatingLiquidMagnifier';
import './index.css';

const glassPresets = {
  badge: {
    width: 208,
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
  scrollIndicator: {
    width: 126,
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
  return (
    <div className="app-container">
      <div className="background-image-layer"></div>
      <div className="background-overlay"></div>

      <MainNavbar />
      <FloatingLiquidMagnifier />

      <main className="hero">
        <LiquidGlassSurface className="badge" {...glassPresets.badge}>
          <div className="glass-label">We just raised 20M🚀</div>
        </LiquidGlassSurface>

        <h1>Design with ease.</h1>
        <p>Design smarter with AI that understands you.<br />So you can take a breath.</p>

        <div className="actions">
          <LiquidGlassSurface className="primary-btn" {...glassPresets.primaryButton}>
            <a href="#" className="glass-link glass-link-dark">Get Started →</a>
          </LiquidGlassSurface>

          <LiquidGlassSurface className="secondary-btn" {...glassPresets.secondaryButton}>
            <a href="#" className="glass-link glass-link-light">Watch Demo</a>
          </LiquidGlassSurface>
        </div>
      </main>

      <LiquidGlassSurface className="scroll-indicator" {...glassPresets.scrollIndicator}>
        <div className="glass-label glass-label-scroll">SCROLL ↓</div>
      </LiquidGlassSurface>
    </div>
  );
}

export default App;
