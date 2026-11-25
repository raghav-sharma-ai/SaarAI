import React from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  ViewStyle,
} from 'react-native';
import { useAccessibility } from '../../context/AccessibilityContext';
import { accessibilityConstants } from '../../styles/theme';
import { AccessibleText } from './AccessibleText';

interface AccessibleButtonProps {
  label: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'danger' | 'outline';
  disabled?: boolean;
  loading?: boolean;
  accessibilityHint?: string;
  style?: ViewStyle;
}

export const AccessibleButton: React.FC<AccessibleButtonProps> = ({
  label,
  onPress,
  variant = 'primary',
  disabled = false,
  loading = false,
  accessibilityHint,
  style,
}) => {
  const { theme, contrastMode } = useAccessibility();

  let backgroundColor = theme.accentPrimary;
  let textColor = contrastMode === 'yellow_on_black' ? '#000000' : '#FFFFFF';
  let borderColor = 'transparent';

  if (variant === 'secondary') {
    backgroundColor = theme.surfaceElevated;
    textColor = theme.textPrimary;
    borderColor = theme.border;
  } else if (variant === 'danger') {
    backgroundColor = theme.error;
    textColor = '#FFFFFF';
  } else if (variant === 'outline') {
    backgroundColor = 'transparent';
    textColor = theme.textPrimary;
    borderColor = theme.border;
  }

  if (disabled) {
    backgroundColor = theme.surfaceElevated;
    textColor = theme.textMuted;
    borderColor = theme.border;
  }

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled || loading}
      accessible={true}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityHint={accessibilityHint}
      accessibilityState={{ disabled: disabled || loading, busy: loading }}
      style={({ pressed }) => [
        styles.button,
        {
          backgroundColor,
          borderColor,
          borderWidth: variant === 'outline' || contrastMode === 'yellow_on_black' ? 2 : 0,
          opacity: pressed ? 0.8 : 1.0,
        },
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={textColor} size="small" />
      ) : (
        <AccessibleText size="md" weight="600" color={textColor} align="center">
          {label}
        </AccessibleText>
      )}
    </Pressable>
  );
};

const styles = StyleSheet.create({
  button: {
    minHeight: accessibilityConstants.minTouchTargetSize,
    minWidth: accessibilityConstants.minTouchTargetSize,
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
