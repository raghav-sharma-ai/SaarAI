import React from 'react';
import { StyleSheet, View } from 'react-native';
import { useAccessibility } from '../../context/AccessibilityContext';
import { AccessibleText } from '../common/AccessibleText';

interface SummaryCardProps {
  summary: string;
}

export const SummaryCard: React.FC<SummaryCardProps> = ({ summary }) => {
  const { theme, contrastMode } = useAccessibility();

  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: theme.surface,
          borderColor: theme.border,
          borderWidth: contrastMode === 'yellow_on_black' ? 2 : 1,
        },
      ]}
      accessible={true}
      accessibilityRole="summary"
    >
      <AccessibleText size="lg" weight="bold" color={theme.accentPrimary} style={styles.title}>
        📌 Executive Summary
      </AccessibleText>
      <AccessibleText size="md" color={theme.textPrimary} style={styles.content}>
        {summary}
      </AccessibleText>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    padding: 18,
    borderRadius: 12,
    marginBottom: 16,
  },
  title: {
    marginBottom: 10,
  },
  content: {
    lineHeight: 24,
  },
});
