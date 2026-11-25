import React from 'react';
import { StyleSheet, View } from 'react-native';
import { useAccessibility } from '../../context/AccessibilityContext';
import { ImportantDateItem } from '../../types/models';
import { AccessibleText } from '../common/AccessibleText';

interface DatesListProps {
  dates: ImportantDateItem[];
}

export const DatesList: React.FC<DatesListProps> = ({ dates }) => {
  const { theme, contrastMode } = useAccessibility();

  if (!dates || dates.length === 0) return null;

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
    >
      <AccessibleText size="lg" weight="bold" color={theme.accentPrimary} style={styles.title}>
        📅 Dates & Deadlines
      </AccessibleText>
      {dates.map((item, index) => (
        <View key={index} style={styles.dateRow} accessible={true} accessibilityRole="text">
          <AccessibleText size="md" weight="bold" color={theme.warning}>
            {item.date}
          </AccessibleText>
          <AccessibleText size="md" color={theme.textPrimary} style={styles.eventText}>
            {item.event}
          </AccessibleText>
        </View>
      ))}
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
    marginBottom: 12,
  },
  dateRow: {
    marginBottom: 10,
  },
  eventText: {
    marginTop: 2,
    lineHeight: 22,
  },
});
