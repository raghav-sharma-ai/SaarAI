import React from 'react';
import { StyleSheet, View } from 'react-native';
import { RouteProp } from '@react-navigation/native';
import { FlashcardDeck } from '../../components/flashcards/FlashcardDeck';
import { LoadingIndicator } from '../../components/common/LoadingIndicator';
import { useAccessibility } from '../../context/AccessibilityContext';
import { useNotes } from '../../hooks/useNotes';
import { RootStackParamList } from '../../types/navigation';

interface FlashcardsScreenProps {
  route: RouteProp<RootStackParamList, 'Flashcards'>;
}

export const FlashcardsScreen: React.FC<FlashcardsScreenProps> = ({ route }) => {
  const { recordingId } = route.params;
  const { theme } = useAccessibility();
  const { note, isLoading } = useNotes(recordingId);

  if (isLoading) {
    return <LoadingIndicator message="Loading flashcards..." />;
  }

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <View style={styles.deckWrapper}>
        <FlashcardDeck flashcards={note?.flashcards || []} />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  deckWrapper: {
    width: '100%',
    maxWidth: 440,
  },
});
