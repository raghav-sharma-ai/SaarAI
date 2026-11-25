import React, { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useAccessibility } from '../../context/AccessibilityContext';
import { Flashcard } from '../../types/models';
import { AccessibleText } from '../common/AccessibleText';

interface FlipCardProps {
  flashcard: Flashcard;
  cardNumber: number;
  totalCards: number;
}

export const FlipCard: React.FC<FlipCardProps> = ({
  flashcard,
  cardNumber,
  totalCards,
}) => {
  const { theme, contrastMode } = useAccessibility();
  const [isFlipped, setIsFlipped] = useState<boolean>(false);

  return (
    <Pressable
      onPress={() => setIsFlipped(!isFlipped)}
      accessible={true}
      accessibilityRole="button"
      accessibilityLabel={`Flashcard ${cardNumber} of ${totalCards}. Currently showing ${
        isFlipped ? 'answer' : 'question'
      }. Double tap to flip.`}
      style={[
        styles.card,
        {
          backgroundColor: isFlipped ? theme.surfaceElevated : theme.surface,
          borderColor: isFlipped ? theme.borderFocus : theme.border,
          borderWidth: contrastMode === 'yellow_on_black' ? 3 : 2,
        },
      ]}
    >
      <View style={styles.header}>
        <AccessibleText size="xs" weight="bold" color={theme.textMuted}>
          CARD {cardNumber} OF {totalCards}
        </AccessibleText>
        <AccessibleText
          size="xs"
          weight="bold"
          color={isFlipped ? theme.success : theme.accentPrimary}
        >
          {isFlipped ? 'ANSWER (BACK)' : 'QUESTION (FRONT)'}
        </AccessibleText>
      </View>

      <View style={styles.body}>
        <AccessibleText
          size="xl"
          weight="600"
          align="center"
          color={theme.textPrimary}
          style={styles.cardContent}
        >
          {isFlipped ? flashcard.back : flashcard.front}
        </AccessibleText>
      </View>

      <View style={styles.footer}>
        <AccessibleText size="xs" color={theme.textMuted} align="center">
          Tap card to {isFlipped ? 'view question' : 'reveal answer'}
        </AccessibleText>
      </View>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  card: {
    minHeight: 280,
    width: '100%',
    borderRadius: 16,
    padding: 24,
    justifyContent: 'space-between',
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  body: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 20,
  },
  cardContent: {
    lineHeight: 30,
  },
  footer: {
    alignItems: 'center',
  },
});
