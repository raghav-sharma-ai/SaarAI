import React, { useState } from 'react';
import {
  StyleSheet,
  TextInput,
  TextInputProps,
  View,
} from 'react-native';
import { useAccessibility } from '../../context/AccessibilityContext';
import { accessibilityConstants } from '../../styles/theme';
import { AccessibleText } from './AccessibleText';

interface AccessibleInputProps extends TextInputProps {
  label: string;
  error?: string | null;
  hint?: string;
}

export const AccessibleInput: React.FC<AccessibleInputProps> = ({
  label,
  error,
  hint,
  style,
  ...rest
}) => {
  const { theme, scaleFont, contrastMode } = useAccessibility();
  const [isFocused, setIsFocused] = useState(false);

  const fontSize = scaleFont('md');

  return (
    <View style={styles.container}>
      <AccessibleText size="sm" weight="600" color={theme.textPrimary} style={styles.label}>
        {label}
      </AccessibleText>

      {hint && (
        <AccessibleText size="xs" color={theme.textMuted} style={styles.hint}>
          {hint}
        </AccessibleText>
      )}

      <TextInput
        accessible={true}
        accessibilityLabel={label}
        accessibilityHint={hint}
        onFocus={() => setIsFocused(true)}
        onBlur={() => setIsFocused(false)}
        placeholderTextColor={theme.textMuted}
        style={[
          styles.input,
          {
            fontSize,
            backgroundColor: theme.surface,
            color: theme.textPrimary,
            borderColor: error
              ? theme.error
              : isFocused
              ? theme.borderFocus
              : theme.border,
            borderWidth: isFocused || contrastMode === 'yellow_on_black' ? 2 : 1,
          },
          style,
        ]}
        {...rest}
      />

      {error && (
        <AccessibleText
          size="xs"
          weight="600"
          color={theme.error}
          style={styles.error}
          accessibilityRole="alert"
        >
          {error}
        </AccessibleText>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: 16,
    width: '100%',
  },
  label: {
    marginBottom: 6,
  },
  hint: {
    marginBottom: 6,
  },
  input: {
    minHeight: accessibilityConstants.minTouchTargetSize,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 8,
  },
  error: {
    marginTop: 4,
  },
});
