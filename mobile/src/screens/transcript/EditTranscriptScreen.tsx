import React, { useState } from 'react';
import {
  FlatList,
  StyleSheet,
  View,
} from 'react-native';
import { RouteProp } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { AccessibleButton } from '../../components/common/AccessibleButton';
import { AccessibleText } from '../../components/common/AccessibleText';
import { ErrorBanner } from '../../components/common/ErrorBanner';
import { LoadingIndicator } from '../../components/common/LoadingIndicator';
import { TranscriptEditorModal } from '../../components/transcript/TranscriptEditorModal';
import { TranscriptSegmentItem } from '../../components/transcript/TranscriptSegmentItem';
import { useAccessibility } from '../../context/AccessibilityContext';
import { useTranscript } from '../../hooks/useTranscript';
import { TranscriptSegment } from '../../types/models';
import { RootStackParamList } from '../../types/navigation';

interface EditTranscriptScreenProps {
  navigation: NativeStackNavigationProp<RootStackParamList, 'EditTranscript'>;
  route: RouteProp<RootStackParamList, 'EditTranscript'>;
}

export const EditTranscriptScreen: React.FC<EditTranscriptScreenProps> = ({
  navigation,
  route,
}) => {
  const { recordingId, title } = route.params;
  const { theme } = useAccessibility();
  const { segments, isLoading, isSaving, error, saveSegments, deleteSegment } =
    useTranscript(recordingId);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingSegment, setEditingSegment] = useState<TranscriptSegment | null>(null);

  const handleOpenAdd = () => {
    setEditingSegment(null);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (seg: TranscriptSegment) => {
    setEditingSegment(seg);
    setIsModalOpen(true);
  };

  const handleSaveModal = async (data: {
    start_time_ms: number;
    end_time_ms: number;
    text: string;
    sequence_order: number;
  }) => {
    setIsModalOpen(false);

    let updatedList: Array<{
      start_time_ms: number;
      end_time_ms: number;
      text: string;
      sequence_order: number;
    }> = [];

    if (editingSegment) {
      updatedList = segments.map((s) =>
        s.id === editingSegment.id
          ? {
              start_time_ms: data.start_time_ms,
              end_time_ms: data.end_time_ms,
              text: data.text,
              sequence_order: s.sequence_order,
            }
          : {
              start_time_ms: s.start_time_ms,
              end_time_ms: s.end_time_ms,
              text: s.text,
              sequence_order: s.sequence_order,
            }
      );
    } else {
      updatedList = [
        ...segments.map((s) => ({
          start_time_ms: s.start_time_ms,
          end_time_ms: s.end_time_ms,
          text: s.text,
          sequence_order: s.sequence_order,
        })),
        {
          start_time_ms: data.start_time_ms,
          end_time_ms: data.end_time_ms,
          text: data.text,
          sequence_order: segments.length,
        },
      ];
    }

    // Sort chronologically
    updatedList.sort((a, b) => a.start_time_ms - b.start_time_ms);
    updatedList = updatedList.map((item, idx) => ({ ...item, sequence_order: idx }));

    await saveSegments(updatedList);
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <View style={styles.topBar}>
        <AccessibleButton
          label="+ Add Transcript Segment"
          variant="primary"
          onPress={handleOpenAdd}
        />
      </View>

      {error && <ErrorBanner message={error} />}

      {isLoading ? (
        <LoadingIndicator message="Loading segments..." />
      ) : (
        <FlatList
          data={segments}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <TranscriptSegmentItem
              segment={item}
              onEdit={handleOpenEdit}
              onDelete={deleteSegment}
            />
          )}
          contentContainerStyle={styles.list}
          ListEmptyComponent={
            <View style={styles.empty}>
              <AccessibleText size="lg" weight="bold" align="center" style={styles.emptyTitle}>
                No Segments Added
              </AccessibleText>
              <AccessibleText size="md" color={theme.textMuted} align="center">
                Tap "+ Add Transcript Segment" to manually type what was signed or spoken with start and end timestamps.
              </AccessibleText>
            </View>
          }
        />
      )}

      <TranscriptEditorModal
        visible={isModalOpen}
        segment={editingSegment}
        onSave={handleSaveModal}
        onClose={() => setIsModalOpen(false)}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  topBar: {
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
  },
  list: {
    padding: 16,
    flexGrow: 1,
  },
  empty: {
    padding: 40,
    alignItems: 'center',
    marginTop: 40,
  },
  emptyTitle: {
    marginBottom: 8,
  },
});
