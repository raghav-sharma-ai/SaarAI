import React from 'react';
import { StyleSheet, View } from 'react-native';
import { useAccessibility } from '../../context/AccessibilityContext';
import { AccessibleText } from '../common/AccessibleText';

interface KeyPointsListProps {
  keyPoints: string[];
}

export const KeyPointsList: React.FC<KeyPointsListProps> = ({ keyPoints }) => {
  const { theme, contrastMode } = useAccessibility();

  if (!keyPoints || keyPoints.length === 0) return null;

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
        🔑 Key Takeaways
      </AccessibleText>
      {keyPoints.map((point, index) => (
        <View key={index} style={styles.itemRow} accessible={true} accessibilityRole="text">
          <AccessibleText size="md" color={theme.accentPrimary} style={styles.bullet}>
            •
          </AccessibleText>
          <AccessibleText size="md" color={theme.textPrimary} style={styles.text}>
            {point}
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
  itemRow: {
    flexDirection: 'row',
    marginBottom: 10,
    alignItems: 'flex-start',
  },
  bullet: {
    marginRight: 10,
    fontSize: 20,
    lineHeight: 22,
  },
  text: {
    flex: 1,
    lineHeight: 22,
  },
});
