import React, { useState } from 'react';
import ExactLiquidGlassBottomNavBar from './ExactLiquidGlassBottomNavBar';

const navItems = [
  { id: 'home', label: 'Home' },
  { id: 'usecases', label: 'Usecases' },
  { id: 'pricing', label: 'Pricing' },
  { id: 'careers', label: 'Careers' },
  { id: 'contact', label: 'Contact' },
];

export default function ExactBottomNavDemo() {
  const [activeTab, setActiveTab] = useState('home');

  return (
    <div className="exact-bottom-nav-demo">
      <ExactLiquidGlassBottomNavBar
        modelValue={activeTab}
        onChange={setActiveTab}
        items={navItems}
        size="large"
        containerWidth={700}
        leftReserve={132}
        rightReserve={112}
        leftContent={(
          <div className="exact-main-navbar-logo-wrap">
            <div className="logo exact-main-navbar-logo">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M12 2L20.5 7V17L12 22L3.5 17V7L12 2Z" stroke="#EA5832" strokeWidth="2.5" fill="none" strokeLinejoin="round"/>
                <circle cx="12" cy="12" r="3.5" fill="#EA5832"/>
              </svg>
              Haven
            </div>
          </div>
        )}
        rightContent={(
          <div className="exact-main-navbar-login-pill">Login</div>
        )}
      />
    </div>
  );
}
