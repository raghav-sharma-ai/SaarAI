import React, { createContext, useContext, useEffect, useState } from 'react';
import { ContrastTheme, FontScale } from '../types';

interface AccessibilityContextValue {
  theme: ContrastTheme;
  setTheme: (theme: ContrastTheme) => void;
  fontScale: FontScale;
  setFontScale: (scale: FontScale) => void;
}

const AccessibilityContext = createContext<AccessibilityContextValue | undefined>(undefined);

export const AccessibilityProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [theme, setTheme] = useState<ContrastTheme>(() => {
    const saved = localStorage.getItem('signnotes_theme');
    if (saved === 'dark' || saved === 'yellow_on_black' || saved === 'light') return saved;
    return 'light';
  });

  const [fontScale, setFontScale] = useState<FontScale>(() => {
    const saved = Number(localStorage.getItem('signnotes_font_scale'));
    if (saved === 1.15 || saved === 1.3) return saved;
    return 1;
  });

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('signnotes_theme', theme);
  }, [theme]);

  useEffect(() => {
    document.documentElement.style.setProperty('--font-scale', String(fontScale));
    localStorage.setItem('signnotes_font_scale', String(fontScale));
  }, [fontScale]);

  return (
    <AccessibilityContext.Provider value={{ theme, setTheme, fontScale, setFontScale }}>
      {children}
    </AccessibilityContext.Provider>
  );
};

export function useAccessibility(): AccessibilityContextValue {
  const ctx = useContext(AccessibilityContext);
  if (!ctx) throw new Error('useAccessibility must be used inside AccessibilityProvider');
  return ctx;
}
