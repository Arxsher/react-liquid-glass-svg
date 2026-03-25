import React, { useState } from 'react';
import ExactLiquidGlassBottomNavBar from './ExactLiquidGlassBottomNavBar';
import LiquidGlassSurface from './LiquidGlassSurface';

const navItems = [
  { id: 'home', label: 'Home' },
  { id: 'usecases', label: 'Usecases' },
  { id: 'pricing', label: 'Pricing' },
  { id: 'careers', label: 'Careers' },
  { id: 'contact', label: 'Contact' },
];

const loginPillPreset = {
  width: 92,
  height: 50,
  radius: 25,
  bezelWidth: 10,
  glassThickness: 110,
  refractiveIndex: 1.5,
  bezelType: 'convex_squircle',
  shape: 'pill',
  blur: 2,
  scaleRatio: 0.7,
  specularOpacity: 0.4,
  specularSaturation: 19,
  background: 'rgba(19, 19, 22, 0.3)',
  shadow: '0 8px 20px rgba(0, 0, 0, 0.14)',
  border: '0.5px solid rgba(255,255,255,0.18)',
  contentStyle: { display: 'flex', alignItems: 'center', justifyContent: 'center' },
};

export default function MainNavbar() {
  const [activeTab, setActiveTab] = useState('home');

  return (
    <div className="exact-bottom-nav-demo navbar">
      <ExactLiquidGlassBottomNavBar
        modelValue={activeTab}
        onChange={setActiveTab}
        items={navItems}
        size="large"
        containerWidth={640}
        leftReserve={126}
        rightReserve={124}
        leftContent={(
          <div className="exact-main-navbar-logo-wrap">
            <div className="logo exact-main-navbar-logo">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M12 2L20.5 7V17L12 22L3.5 17V7L12 2Z" stroke="#EA5832" strokeWidth="2.5" fill="none" strokeLinejoin="round" />
                <circle cx="12" cy="12" r="3.5" fill="#EA5832" />
              </svg>
              Haven
            </div>
          </div>
        )}
        rightContent={(
          <LiquidGlassSurface
            className="exact-main-navbar-login-pill"
            {...loginPillPreset}
          >
            <span className="glass-link glass-link-dark">Login</span>
          </LiquidGlassSurface>
        )}
      />
    </div>
  );
}
