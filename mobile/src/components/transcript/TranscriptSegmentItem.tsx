import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useAccessibility } from '../../context/AccessibilityContext';
import { TranscriptSegment } from '../../types/models';
import { AccessibleText } from '../common/AccessibleText';
import { TimestampBadge } from '../player/TimestampBadge';

interface TranscriptSegmentItemProps {
  segment: TranscriptSegment;
  isActive?: boolean;
  onSelectTimestamp?: (timeMs: number) => void;
  onEdit?: (segment: TranscriptSegment) => void;
  onDelete?: (segmentId: string) => void;
}

export const TranscriptSegmentItem: React.FC<TranscriptSegmentItemProps> = ({
  segment,
  isActive = false,
  onSelectTimestamp,
  onEdit,
  onDelete,
}) => {
  const { theme, contrastMode } = useAccessibility();

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: isActive ? theme.cardHighlight : theme.surface,
          borderColor: isActive ? theme.borderFocus : theme.border,
          borderWidth: isActive || contrastMode === 'yellow_on_black' ? 2 : 1,
        },
      ]}
      accessible={true}
      accessibilityRole="listitem"
    >
      <View style={styles.header}>
        <TimestampBadge
          timeMs={segment.start_time_ms}
          onPress={() => onSelectTimestamp && onSelectTimestamp(segment.start_time_ms)}
          active={isActive}
        />
        <AccessibleText size="xs" color={theme.textMuted} style={styles.duration}>
          → {Math.round((segment.end_time_ms - segment.start_time_ms) / 1000)}s
        </AccessibleText>

        <View style={styles.actions}>
          {onEdit && (
            <Pressable
              onPress={() => onEdit(segment)}
              accessible={true}
              accessibilityRole="button"
              accessibilityLabel="Edit transcript segment"
              style={styles.actionBtn}
            >
              <AccessibleText size="sm" weight="600" color={theme.accentPrimary}>
                Edit
              </AccessibleText>
            </Pressable>
          )}

          {onDelete && (
            <Pressable
              onPress={() => onDelete(segment.id)}
              accessible={true}
              accessibilityRole="button"
              accessibilityLabel="Delete transcript segment"
              style={styles.actionBtn}
            >
              <AccessibleText size="sm" weight="600" color={theme.error}>
                Delete
              </AccessibleText>
            </Pressable>
          )}
        </View>
      </View>

      <AccessibleText size="md" color={theme.textPrimary} style={styles.text}>
        {segment.text}
      </AccessibleText>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 16,
    borderRadius: 10,
    marginBottom: 12,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  duration: {
    marginLeft: 8,
  },
  actions: {
    flexDirection: 'row',
    marginLeft: 'auto',
    gap: 12,
  },
  actionBtn: {
    minHeight: 32,
    minWidth: 44,
    justifyContent: 'center',
    alignItems: 'center',
  },
  text: {
    marginTop: 4,
  },
});
