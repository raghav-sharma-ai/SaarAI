import React from 'react';
import {
  Alert,
  Linking,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import { RouteProp } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import * as Sharing from 'expo-sharing';
import * as FileSystem from 'expo-file-system';
import { notesApi } from '../../api/notes';
import { AccessibleButton } from '../../components/common/AccessibleButton';
import { AccessibleText } from '../../components/common/AccessibleText';
import { ErrorBanner } from '../../components/common/ErrorBanner';
import { LoadingIndicator } from '../../components/common/LoadingIndicator';
import { ActionItemsList } from '../../components/notes/ActionItemsList';
import { DatesList } from '../../components/notes/DatesList';
import { DefinitionsTable } from '../../components/notes/DefinitionsTable';
import { KeyPointsList } from '../../components/notes/KeyPointsList';
import { SummaryCard } from '../../components/notes/SummaryCard';
import { useAccessibility } from '../../context/AccessibilityContext';
import { useNotes } from '../../hooks/useNotes';
import { RootStackParamList } from '../../types/navigation';

interface NotesViewScreenProps {
  navigation: NativeStackNavigationProp<RootStackParamList, 'NotesView'>;
  route: RouteProp<RootStackParamList, 'NotesView'>;
}

export const NotesViewScreen: React.FC<NotesViewScreenProps> = ({ navigation, route }) => {
  const { recordingId, title } = route.params;
  const { theme } = useAccessibility();
  const { note, isLoading, isGenerating, error, triggerGeneration } = useNotes(recordingId);

  const handleExport = async (format: 'markdown' | 'pdf') => {
    if (!note) return;
    try {
      const exportUrl = notesApi.getExportUrl(note.id, format);
      const isAvailable = await Sharing.isAvailableAsync();

      if (isAvailable) {
        const fileUri = `${FileSystem.documentDirectory}${title.replace(/\s+/g, '_')}_notes.${
          format === 'markdown' ? 'md' : 'pdf'
        }`;
        const downloadRes = await FileSystem.downloadAsync(exportUrl, fileUri);
        await Sharing.shareAsync(downloadRes.uri);
      } else {
        await Linking.openURL(exportUrl);
      }
    } catch (e: any) {
      Alert.alert('Export Failed', e.message || 'Could not export file.');
    }
  };

  if (isLoading || isGenerating) {
    return (
      <View style={[styles.container, styles.center, { backgroundColor: theme.background }]}>
        <LoadingIndicator
          message={
            isGenerating
              ? 'AI is analyzing your manual transcript and synthesizing study notes...'
              : 'Loading notes...'
          }
        />
      </View>
    );
  }

  if (!note || note.status === 'pending') {
    return (
      <View style={[styles.container, styles.center, { backgroundColor: theme.background }]}>
        <AccessibleText size="lg" weight="bold" align="center" style={styles.emptyTitle}>
          Notes Not Yet Generated
        </AccessibleText>
        <AccessibleText size="md" color={theme.textMuted} align="center" style={styles.emptyDesc}>
          Synthesize an executive summary, key points, definitions, dates, action items, and flashcards from your transcript.
        </AccessibleText>
        <AccessibleButton
          label="⚡ Generate AI Study Notes"
          variant="primary"
          onPress={triggerGeneration}
        />
      </View>
    );
  }

  return (
    <ScrollView style={[styles.container, { backgroundColor: theme.background }]}>
      <View style={styles.content}>
        {error && <ErrorBanner message={error} />}

        {note.status === 'failed' && (
          <ErrorBanner
            message={`Generation failed: ${note.error_message || 'Unknown error'}`}
            onRetry={triggerGeneration}
          />
        )}

        <View style={styles.exportBar}>
          <AccessibleButton
            label="Export Markdown"
            variant="outline"
            onPress={() => handleExport('markdown')}
            style={styles.exportBtn}
          />
          <AccessibleButton
            label="Export PDF"
            variant="outline"
            onPress={() => handleExport('pdf')}
            style={styles.exportBtn}
          />
        </View>

        <SummaryCard summary={note.summary} />
        <KeyPointsList keyPoints={note.key_points} />
        <DefinitionsTable definitions={note.definitions} />
        <DatesList dates={note.important_dates} />
        <ActionItemsList actionItems={note.action_items} />

        <View style={[styles.flashcardsBanner, { backgroundColor: theme.cardHighlight, borderColor: theme.border }]}>
          <AccessibleText size="lg" weight="bold" color={theme.accentPrimary} style={styles.flashTitle}>
            🧠 Interactive Flashcards ({note.flashcards?.length || 0})
          </AccessibleText>
          <AccessibleText size="sm" color={theme.textMuted} style={styles.flashDesc}>
            Practice active recall with generated question-and-answer cards.
          </AccessibleText>
          <AccessibleButton
            label="Open Flashcard Deck →"
            variant="primary"
            onPress={() =>
              navigation.navigate('Flashcards', {
                recordingId,
                noteId: note.id,
                title,
              })
            }
          />
        </View>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  center: {
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
  },
  content: {
    padding: 16,
  },
  exportBar: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 16,
  },
  exportBtn: {
    flex: 1,
  },
  emptyTitle: {
    marginBottom: 8,
  },
  emptyDesc: {
    marginBottom: 20,
  },
  flashcardsBanner: {
    padding: 18,
    borderRadius: 14,
    borderWidth: 1,
    marginTop: 8,
    marginBottom: 32,
  },
  flashTitle: {
    marginBottom: 6,
  },
  flashDesc: {
    marginBottom: 14,
  },
});
