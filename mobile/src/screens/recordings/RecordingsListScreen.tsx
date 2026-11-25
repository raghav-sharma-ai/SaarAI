import React from 'react';
import {
  FlatList,
  Pressable,
  RefreshControl,
  StyleSheet,
  View,
} from 'react-native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { AccessibleButton } from '../../components/common/AccessibleButton';
import { AccessibleText } from '../../components/common/AccessibleText';
import { ErrorBanner } from '../../components/common/ErrorBanner';
import { LoadingIndicator } from '../../components/common/LoadingIndicator';
import { useAccessibility } from '../../context/AccessibilityContext';
import { useRecordings } from '../../hooks/useRecordings';
import { Recording } from '../../types/models';
import { RootStackParamList } from '../../types/navigation';

interface RecordingsListScreenProps {
  navigation: NativeStackNavigationProp<RootStackParamList, 'RecordingsList'>;
}

export const RecordingsListScreen: React.FC<RecordingsListScreenProps> = ({ navigation }) => {
  const { theme, contrastMode } = useAccessibility();
  const { recordings, isLoading, error, refresh, deleteRecording } = useRecordings();

  const renderRecordingItem = ({ item }: { item: Recording }) => {
    const formattedDate = new Date(item.created_at).toLocaleDateString(undefined, {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
    const sizeMb = (item.file_size_bytes / (1024 * 1024)).toFixed(1);

    return (
      <Pressable
        onPress={() =>
          navigation.navigate('RecordingDetail', {
            recordingId: item.id,
            title: item.title,
          })
        }
        accessible={true}
        accessibilityRole="button"
        accessibilityLabel={`${item.title}, uploaded on ${formattedDate}, file size ${sizeMb} megabytes.`}
        style={[
          styles.itemCard,
          {
            backgroundColor: theme.surface,
            borderColor: theme.border,
            borderWidth: contrastMode === 'yellow_on_black' ? 2 : 1,
          },
        ]}
      >
        <View style={styles.cardHeader}>
          <AccessibleText size="lg" weight="bold" color={theme.textPrimary} style={styles.title}>
            🎬 {item.title}
          </AccessibleText>
          <View
            style={[
              styles.badge,
              {
                backgroundColor: item.status === 'ready' ? theme.successBackground : theme.warning,
              },
            ]}
          >
            <AccessibleText
              size="xs"
              weight="bold"
              color={item.status === 'ready' ? theme.success : '#000000'}
            >
              {item.status.toUpperCase()}
            </AccessibleText>
          </View>
        </View>

        <View style={styles.cardMeta}>
          <AccessibleText size="sm" color={theme.textMuted}>
            📅 {formattedDate} • 💾 {sizeMb} MB
          </AccessibleText>
        </View>
      </Pressable>
    );
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <View style={styles.topBar}>
        <AccessibleButton
          label="+ Upload Video"
          variant="primary"
          onPress={() => navigation.navigate('UploadVideo')}
        />
      </View>

      {error && <ErrorBanner message={error} onRetry={refresh} />}

      {isLoading && recordings.length === 0 ? (
        <LoadingIndicator message="Loading your recordings..." />
      ) : (
        <FlatList
          data={recordings}
          keyExtractor={(item) => item.id}
          renderItem={renderRecordingItem}
          contentContainerStyle={styles.list}
          refreshControl={
            <RefreshControl
              refreshing={isLoading}
              onRefresh={refresh}
              tintColor={theme.accentPrimary}
            />
          }
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <AccessibleText size="xl" weight="bold" align="center" style={styles.emptyTitle}>
                No Recordings Yet
              </AccessibleText>
              <AccessibleText size="md" color={theme.textMuted} align="center">
                Upload a video from your gallery to create timestamped transcripts and AI study notes.
              </AccessibleText>
            </View>
          }
        />
      )}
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
  itemCard: {
    padding: 18,
    borderRadius: 12,
    marginBottom: 14,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  title: {
    flex: 1,
    marginRight: 10,
  },
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  cardMeta: {
    marginTop: 8,
  },
  emptyContainer: {
    padding: 40,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 60,
  },
  emptyTitle: {
    marginBottom: 12,
  },
});
