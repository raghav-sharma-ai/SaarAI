import React, { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useAccessibility } from '../../context/AccessibilityContext';
import { ActionItem } from '../../types/models';
import { AccessibleText } from '../common/AccessibleText';

interface ActionItemsListProps {
  actionItems: ActionItem[];
}

export const ActionItemsList: React.FC<ActionItemsListProps> = ({ actionItems }) => {
  const { theme, contrastMode } = useAccessibility();
  const [checkedMap, setCheckedMap] = useState<Record<number, boolean>>({});

  if (!actionItems || actionItems.length === 0) return null;

  const toggleCheck = (idx: number) => {
    setCheckedMap((prev) => ({ ...prev, [idx]: !prev[idx] }));
  };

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
        🎯 Action Items
      </AccessibleText>
      {actionItems.map((item, index) => {
        const isChecked = !!checkedMap[index];
        return (
          <Pressable
            key={index}
            onPress={() => toggleCheck(index)}
            style={styles.actionRow}
            accessible={true}
            accessibilityRole="checkbox"
            accessibilityState={{ checked: isChecked }}
            accessibilityLabel={`${item.task}, ${isChecked ? 'completed' : 'not completed'}`}
          >
            <View
              style={[
                styles.checkbox,
                {
                  borderColor: isChecked ? theme.success : theme.border,
                  backgroundColor: isChecked ? theme.success : 'transparent',
                },
              ]}
            >
              {isChecked && (
                <AccessibleText size="sm" weight="bold" color="#FFFFFF">
                  ✓
                </AccessibleText>
              )}
            </View>
            <View style={styles.textContainer}>
              <AccessibleText
                size="md"
                color={isChecked ? theme.textMuted : theme.textPrimary}
                style={[isChecked ? styles.strikethrough : undefined]}
              >
                {item.task}
              </AccessibleText>
              {item.deadline && (
                <AccessibleText size="xs" color={theme.warning}>
                  Due: {item.deadline}
                </AccessibleText>
              )}
            </View>
          </Pressable>
        );
      })}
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
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    minHeight: 44,
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 6,
    borderWidth: 2,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  textContainer: {
    flex: 1,
  },
  strikethrough: {
    textDecorationLine: 'line-through',
  },
});
