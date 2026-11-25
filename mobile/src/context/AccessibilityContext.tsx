import React, { createContext, useContext, useState, ReactNode } from 'react';
import {
  ContrastMode,
  ThemeColors,
  darkTheme,
  lightTheme,
  yellowOnBlackTheme,
} from '../styles/theme';
import { baseFontSizes, getScaledFontSize } from '../styles/typography';

interface AccessibilityContextType {
  contrastMode: ContrastMode;
  setContrastMode: (mode: ContrastMode) => void;
  fontScale: number;
  setFontScale: (scale: number) => void;
  theme: ThemeColors;
  scaleFont: (size: keyof typeof baseFontSizes) => number;
}

const AccessibilityContext = createContext<AccessibilityContextType | undefined>(undefined);

export const AccessibilityProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [contrastMode, setContrastMode] = useState<ContrastMode>('default');
  const [fontScale, setFontScale] = useState<number>(1.0); // 1.0, 1.25, 1.5

  let theme: ThemeColors = lightTheme;
  if (contrastMode === 'yellow_on_black') {
    theme = yellowOnBlackTheme;
  } else if (contrastMode === 'high_contrast') {
    theme = darkTheme;
  }

  const scaleFont = (sizeKey: keyof typeof baseFontSizes): number => {
    return getScaledFontSize(baseFontSizes[sizeKey], fontScale);
  };

  return (
    <AccessibilityContext.Provider
      value={{
        contrastMode,
        setContrastMode,
        fontScale,
        setFontScale,
        theme,
        scaleFont,
      }}
    >
      {children}
    </AccessibilityContext.Provider>
  );
};

export const useAccessibility = (): AccessibilityContextType => {
  const context = useContext(AccessibilityContext);
  if (!context) {
    throw new Error('useAccessibility must be used within an AccessibilityProvider');
  }
  return context;
};
