import React from 'react';
import { StyleSheet, View } from 'react-native';
import { useAccessibility } from '../../context/AccessibilityContext';
import { AccessibleButton } from './AccessibleButton';
import { AccessibleText } from './AccessibleText';

interface ErrorBannerProps {
  message: string;
  onRetry?: () => void;
}

export const ErrorBanner: React.FC<ErrorBannerProps> = ({ message, onRetry }) => {
  const { theme } = useAccessibility();

  return (
    <View
      style={[
        styles.banner,
        {
          backgroundColor: theme.errorBackground,
          borderColor: theme.error,
        },
      ]}
      accessibilityRole="alert"
    >
      <AccessibleText size="sm" weight="600" color={theme.error} style={styles.message}>
        ⚠️ {message}
      </AccessibleText>
      {onRetry && (
        <AccessibleButton
          label="Retry"
          variant="outline"
          onPress={onRetry}
          style={styles.retryButton}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  banner: {
    padding: 16,
    borderRadius: 8,
    borderWidth: 2,
    marginVertical: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  message: {
    flex: 1,
    marginRight: 12,
  },
  retryButton: {
    minHeight: 40,
    paddingVertical: 6,
    paddingHorizontal: 12,
  },
});
