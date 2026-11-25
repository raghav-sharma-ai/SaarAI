import React from 'react';
import { Contrast, Type } from 'lucide-react';
import { useAccessibility } from '../context/AccessibilityContext';
import { ContrastTheme, FontScale } from '../types';

export const AccessibilityControls: React.FC = () => {
  const { theme, setTheme, fontScale, setFontScale } = useAccessibility();

  const themes: Array<{ value: ContrastTheme; label: string }> = [
    { value: 'light', label: 'Light' },
    { value: 'dark', label: 'Dark' },
    { value: 'yellow_on_black', label: 'High Contrast' },
  ];

  const scales: Array<{ value: FontScale; label: string }> = [
    { value: 1, label: 'A' },
    { value: 1.15, label: 'A+' },
    { value: 1.3, label: 'A++' },
  ];

  return (
    <div
      className="flex flex-wrap items-center gap-2 no-print"
      role="region"
      aria-label="Accessibility display controls"
    >
      <div
        className="inline-flex items-center rounded-lg border p-0.5"
        style={{ borderColor: 'var(--border)', backgroundColor: 'var(--surface-elevated)' }}
      >
        <span className="px-2 text-xs font-medium flex items-center gap-1" style={{ color: 'var(--text-muted)' }}>
          <Contrast className="w-3.5 h-3.5" aria-hidden="true" />
          <span className="sr-only">Contrast theme</span>
        </span>
        {themes.map((t) => {
          const active = theme === t.value;
          return (
            <button
              key={t.value}
              type="button"
              onClick={() => setTheme(t.value)}
              aria-pressed={active}
              className="px-2.5 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer"
              style={{
                backgroundColor: active ? 'var(--accent)' : 'transparent',
                color: active ? 'var(--accent-fg)' : 'var(--text-secondary)',
              }}
            >
              {t.label}
            </button>
          );
        })}
      </div>

      <div
        className="inline-flex items-center rounded-lg border p-0.5"
        style={{ borderColor: 'var(--border)', backgroundColor: 'var(--surface-elevated)' }}
      >
        <span className="px-2 text-xs font-medium flex items-center gap-1" style={{ color: 'var(--text-muted)' }}>
          <Type className="w-3.5 h-3.5" aria-hidden="true" />
          <span className="sr-only">Text size</span>
        </span>
        {scales.map((s) => {
          const active = fontScale === s.value;
          return (
            <button
              key={s.value}
              type="button"
              onClick={() => setFontScale(s.value)}
              aria-pressed={active}
              aria-label={`Text size ${Math.round(s.value * 100)}%`}
              className="px-2.5 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer"
              style={{
                backgroundColor: active ? 'var(--accent)' : 'transparent',
                color: active ? 'var(--accent-fg)' : 'var(--text-secondary)',
              }}
            >
              {s.label}
            </button>
          );
        })}
      </div>
    </div>
  );
};
