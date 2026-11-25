import React from 'react';
import { Text, TextProps, TextStyle } from 'react-native';
import { useAccessibility } from '../../context/AccessibilityContext';
import { baseFontSizes, lineHeights } from '../../styles/typography';

interface AccessibleTextProps extends TextProps {
  size?: keyof typeof baseFontSizes;
  color?: string;
  weight?: 'normal' | '500' | '600' | 'bold';
  align?: 'auto' | 'left' | 'right' | 'center' | 'justify';
}

export const AccessibleText: React.FC<AccessibleTextProps> = ({
  children,
  size = 'md',
  color,
  weight = 'normal',
  align = 'left',
  style,
  ...rest
}) => {
  const { theme, scaleFont } = useAccessibility();
  const scaledSize = scaleFont(size);
  const baseHeight = lineHeights[size];

  const computedStyle: TextStyle = {
    fontSize: scaledSize,
    lineHeight: Math.round(baseHeight * (scaledSize / baseFontSizes[size])),
    color: color || theme.textPrimary,
    fontWeight: weight,
    textAlign: align,
  };

  return (
    <Text style={[computedStyle, style]} accessibilityRole="text" {...rest}>
      {children}
    </Text>
  );
};
