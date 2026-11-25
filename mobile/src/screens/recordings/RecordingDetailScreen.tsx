import React, { useEffect, useState } from 'react';
import {
  Alert,
  FlatList,
  StyleSheet,
  View,
} from 'react-native';
import { RouteProp } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { recordingsApi } from '../../api/recordings';
import { AccessibleButton } from '../../components/common/AccessibleButton';
import { AccessibleText } from '../../components/common/AccessibleText';
import { ErrorBanner } from '../../components/common/ErrorBanner';
import { LoadingIndicator } from '../../components/common/LoadingIndicator';
import { VideoPlayer } from '../../components/player/VideoPlayer';
import { TranscriptSegmentItem } from '../../components/transcript/TranscriptSegmentItem';
import { useAccessibility } from '../../context/AccessibilityContext';
import { useNotes } from '../../hooks/useNotes';
import { useTranscript } from '../../hooks/useTranscript';
import { Recording } from '../../types/models';
import { RootStackParamList } from '../../types/navigation';

interface RecordingDetailScreenProps {
  navigation: NativeStackNavigationProp<RootStackParamList, 'RecordingDetail'>;
  route: RouteProp<RootStackParamList, 'RecordingDetail'>;
}

export const RecordingDetailScreen: React.FC<RecordingDetailScreenProps> = ({
  navigation,
  route,
}) => {
  const { recordingId, title } = route.params;
  const { theme } = useAccessibility();

  const [recording, setRecording] = useState<Recording | null>(null);
  const [isLoadingRec, setIsLoadingRec] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const { segments, isLoading: isSegmentsLoading, refresh: refreshSegments } = useTranscript(recordingId);
  const { note, isLoading: isNoteLoading, isGenerating, triggerGeneration } = useNotes(recordingId);

  useEffect(() => {
    const loadRec = async () => {
      try {
        setIsLoadingRec(true);
        const data = await recordingsApi.getRecording(recordingId);
        setRecording(data);
      } catch (e: any) {
        setError(e.message || 'Failed to load recording.');
      } finally {
        setIsLoadingRec(false);
      }
    };
    loadRec();
  }, [recordingId]);

  const handleDelete = () => {
    Alert.alert(
      'Delete Recording?',
      'This will permanently delete this video, all transcripts, notes, and flashcards. This action cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete Permanently',
          style: 'destructive',
          onPress: async () => {
            try {
              await recordingsApi.deleteRecording(recordingId);
              navigation.replace('RecordingsList');
            } catch (e: any) {
              Alert.alert('Error', e.message || 'Failed to delete recording.');
            }
          },
        },
      ]
    );
  };

  if (isLoadingRec) {
    return <LoadingIndicator message="Loading video..." />;
  }

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      {recording?.presigned_playback_url && (
        <VideoPlayer videoUri={recording.presigned_playback_url} />
      )}

      {error && <ErrorBanner message={error} />}

      <View style={styles.actionRow}>
        <AccessibleButton
          label="📝 Edit Transcript"
          variant="secondary"
          onPress={() => navigation.navigate('EditTranscript', { recordingId, title })}
          style={styles.actionBtn}
        />

        <AccessibleButton
          label={note ? '📚 View Notes' : isGenerating ? 'AI Synthesizing...' : '⚡ Generate Notes'}
          variant="primary"
          loading={isGenerating}
          onPress={() => {
            if (note) {
              navigation.navigate('NotesView', { recordingId, title });
            } else {
              triggerGeneration();
            }
          }}
          style={styles.actionBtn}
        />
      </View>

      <View style={styles.transcriptHeader}>
        <AccessibleText size="lg" weight="bold">
          Manual Transcript Segments ({segments.length})
        </AccessibleText>
      </View>

      <FlatList
        data={segments}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => <TranscriptSegmentItem segment={item} />}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <View style={styles.emptySegments}>
            <AccessibleText size="md" color={theme.textMuted} align="center">
              No transcript segments added yet. Tap "Edit Transcript" above to enter English text with timestamps.
            </AccessibleText>
          </View>
        }
      />

      <View style={styles.footer}>
        <AccessibleButton
          label="Delete Recording & Associated Data"
          variant="danger"
          onPress={handleDelete}
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  actionRow: {
    flexDirection: 'row',
    gap: 12,
    paddingHorizontal: 16,
    marginBottom: 12,
  },
  actionBtn: {
    flex: 1,
  },
  transcriptHeader: {
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  list: {
    padding: 16,
    flexGrow: 1,
  },
  emptySegments: {
    padding: 32,
    alignItems: 'center',
  },
  footer: {
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: '#E2E8F0',
  },
});
