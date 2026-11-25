import React from 'react';
import { Pressable, StyleSheet } from 'react-native';
import { useAccessibility } from '../../context/AccessibilityContext';
import { AccessibleText } from '../common/AccessibleText';

interface TimestampBadgeProps {
  timeMs: number;
  onPress?: () => void;
  active?: boolean;
}

export function formatTimeMs(ms: number): string {
  const totalSeconds = Math.floor(ms / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
}

export const TimestampBadge: React.FC<TimestampBadgeProps> = ({
  timeMs,
  onPress,
  active = false,
}) => {
  const { theme, contrastMode } = useAccessibility();

  return (
    <Pressable
      onPress={onPress}
      disabled={!onPress}
      accessible={true}
      accessibilityRole="button"
      accessibilityLabel={`Timestamp at ${formatTimeMs(timeMs)}`}
      style={[
        styles.badge,
        {
          backgroundColor: active ? theme.accentPrimary : theme.surfaceElevated,
          borderColor: active ? theme.borderFocus : theme.border,
          borderWidth: contrastMode === 'yellow_on_black' ? 2 : 1,
        },
      ]}
    >
      <AccessibleText
        size="xs"
        weight="600"
        color={active ? (contrastMode === 'yellow_on_black' ? '#000000' : '#FFFFFF') : theme.textPrimary}
      >
        ⏱️ {formatTimeMs(timeMs)}
      </AccessibleText>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    alignSelf: 'flex-start',
    minHeight: 28,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
