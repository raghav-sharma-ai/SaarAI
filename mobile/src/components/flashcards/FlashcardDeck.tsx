import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Flashcard } from '../../types/models';
import { AccessibleButton } from '../common/AccessibleButton';
import { AccessibleText } from '../common/AccessibleText';
import { FlipCard } from './FlipCard';

interface FlashcardDeckProps {
  flashcards: Flashcard[];
}

export const FlashcardDeck: React.FC<FlashcardDeckProps> = ({ flashcards }) => {
  const [currentIndex, setCurrentIndex] = useState<number>(0);

  if (!flashcards || flashcards.length === 0) {
    return (
      <View style={styles.emptyContainer}>
        <AccessibleText size="md" align="center">
          No flashcards generated for this lecture yet.
        </AccessibleText>
      </View>
    );
  }

  const currentCard = flashcards[currentIndex];
  const canGoPrev = currentIndex > 0;
  const canGoNext = currentIndex < flashcards.length - 1;

  const handlePrev = () => {
    if (canGoPrev) setCurrentIndex(currentIndex - 1);
  };

  const handleNext = () => {
    if (canGoNext) setCurrentIndex(currentIndex + 1);
  };

  return (
    <View style={styles.container}>
      <FlipCard
        flashcard={currentCard}
        cardNumber={currentIndex + 1}
        totalCards={flashcards.length}
      />

      <View style={styles.navRow}>
        <AccessibleButton
          label="← Previous"
          variant="outline"
          disabled={!canGoPrev}
          onPress={handlePrev}
          style={styles.navBtn}
        />

        <AccessibleButton
          label="Next →"
          variant="primary"
          disabled={!canGoNext}
          onPress={handleNext}
          style={styles.navBtn}
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: '100%',
    alignItems: 'center',
  },
  navRow: {
    flexDirection: 'row',
    gap: 16,
    marginTop: 20,
    width: '100%',
  },
  navBtn: {
    flex: 1,
  },
  emptyContainer: {
    padding: 32,
    alignItems: 'center',
  },
});
