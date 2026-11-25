import React from 'react';
import { StyleSheet, View } from 'react-native';
import { useAccessibility } from '../../context/AccessibilityContext';
import { DefinitionItem } from '../../types/models';
import { AccessibleText } from '../common/AccessibleText';

interface DefinitionsTableProps {
  definitions: DefinitionItem[];
}

export const DefinitionsTable: React.FC<DefinitionsTableProps> = ({ definitions }) => {
  const { theme, contrastMode } = useAccessibility();

  if (!definitions || definitions.length === 0) return null;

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
        📖 Vocabulary & Definitions
      </AccessibleText>
      {definitions.map((def, index) => (
        <View
          key={index}
          style={[
            styles.defRow,
            {
              borderBottomColor: theme.border,
              borderBottomWidth: index === definitions.length - 1 ? 0 : 1,
            },
          ]}
          accessible={true}
          accessibilityRole="text"
        >
          <AccessibleText size="md" weight="bold" color={theme.accentPrimary}>
            {def.term}
          </AccessibleText>
          <AccessibleText size="md" color={theme.textPrimary} style={styles.defText}>
            {def.definition}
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
  defRow: {
    paddingVertical: 10,
  },
  defText: {
    marginTop: 4,
    lineHeight: 22,
  },
});
