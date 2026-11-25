import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { AccessibleButton } from '../../components/common/AccessibleButton';
import { AccessibleInput } from '../../components/common/AccessibleInput';
import { AccessibleText } from '../../components/common/AccessibleText';
import { ErrorBanner } from '../../components/common/ErrorBanner';
import { useAccessibility } from '../../context/AccessibilityContext';
import { useVideoUpload } from '../../hooks/useVideoUpload';
import { RootStackParamList } from '../../types/navigation';

interface UploadVideoScreenProps {
  navigation: NativeStackNavigationProp<RootStackParamList, 'UploadVideo'>;
}

export const UploadVideoScreen: React.FC<UploadVideoScreenProps> = ({ navigation }) => {
  const { theme, contrastMode } = useAccessibility();
  const { selectedVideo, isUploading, uploadProgress, error, pickVideo, upload, clearSelected } =
    useVideoUpload();

  const [title, setTitle] = useState('');
  const [localError, setLocalError] = useState<string | null>(null);

  const handleStartUpload = async () => {
    if (!title.trim()) {
      setLocalError('Please give your lecture recording a descriptive title.');
      return;
    }
    setLocalError(null);

    try {
      const recording = await upload(title.trim());
      navigation.replace('RecordingDetail', {
        recordingId: recording.id,
        title: recording.title,
      });
    } catch (e: any) {
      // Error is set inside hook
    }
  };

  const displayError = localError || error;
  const sizeMb = selectedVideo ? (selectedVideo.fileSize / (1024 * 1024)).toFixed(1) : '0';

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={[styles.container, { backgroundColor: theme.background }]}
    >
      <ScrollView contentContainerStyle={styles.scroll}>
        <AccessibleText size="xl" weight="bold" color={theme.textPrimary} style={styles.heading}>
          Upload Lecture Recording
        </AccessibleText>
        <AccessibleText size="md" color={theme.textMuted} style={styles.subheading}>
          Choose an interpreter or lecture video from your phone gallery (up to 500 MB).
        </AccessibleText>

        {displayError && <ErrorBanner message={displayError} />}

        {!selectedVideo ? (
          <View
            style={[
              styles.pickerCard,
              {
                backgroundColor: theme.surface,
                borderColor: theme.border,
                borderWidth: contrastMode === 'yellow_on_black' ? 2 : 1,
              },
            ]}
          >
            <AccessibleText size="lg" weight="600" align="center" style={styles.pickerTitle}>
              Select Video from Gallery
            </AccessibleText>
            <AccessibleButton
              label="Choose Video"
              variant="primary"
              onPress={pickVideo}
              style={styles.pickerBtn}
            />
          </View>
        ) : (
          <View
            style={[
              styles.selectedCard,
              {
                backgroundColor: theme.surface,
                borderColor: theme.border,
                borderWidth: contrastMode === 'yellow_on_black' ? 2 : 1,
              },
            ]}
          >
            <View style={styles.videoMetaRow}>
              <AccessibleText size="md" weight="bold" color={theme.success}>
                ✓ Video Selected
              </AccessibleText>
              <AccessibleButton
                label="Change"
                variant="outline"
                onPress={pickVideo}
                disabled={isUploading}
                style={styles.changeBtn}
              />
            </View>

            <AccessibleText size="sm" color={theme.textMuted} style={styles.metaDetails}>
              File Size: {sizeMb} MB • Format: {selectedVideo.mimeType}
            </AccessibleText>

            <AccessibleInput
              label="Lecture Title"
              value={title}
              onChangeText={setTitle}
              placeholder="e.g., Biology 101 - Cell Division"
              editable={!isUploading}
            />

            {isUploading && (
              <View style={styles.progressContainer}>
                <View
                  style={[
                    styles.progressBarTrack,
                    { backgroundColor: theme.surfaceElevated },
                  ]}
                >
                  <View
                    style={[
                      styles.progressBarFill,
                      {
                        backgroundColor: theme.accentPrimary,
                        width: `${Math.round(uploadProgress * 100)}%`,
                      },
                    ]}
                  />
                </View>
                <AccessibleText size="xs" color={theme.textMuted} style={styles.progressText}>
                  Uploading securely to cloud: {Math.round(uploadProgress * 100)}%
                </AccessibleText>
              </View>
            )}

            <AccessibleButton
              label={isUploading ? 'Uploading Video...' : 'Confirm & Upload'}
              variant="primary"
              loading={isUploading}
              disabled={isUploading}
              onPress={handleStartUpload}
              style={styles.uploadBtn}
            />
          </View>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scroll: {
    padding: 20,
    flexGrow: 1,
  },
  heading: {
    marginBottom: 6,
  },
  subheading: {
    marginBottom: 20,
  },
  pickerCard: {
    padding: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 16,
  },
  pickerTitle: {
    marginBottom: 16,
  },
  pickerBtn: {
    minWidth: 160,
  },
  selectedCard: {
    padding: 20,
    borderRadius: 16,
    marginVertical: 12,
  },
  videoMetaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  changeBtn: {
    minHeight: 36,
    paddingVertical: 4,
    paddingHorizontal: 12,
  },
  metaDetails: {
    marginBottom: 18,
  },
  progressContainer: {
    marginVertical: 14,
  },
  progressBarTrack: {
    height: 10,
    borderRadius: 5,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
  },
  progressText: {
    marginTop: 6,
    textAlign: 'center',
  },
  uploadBtn: {
    marginTop: 10,
  },
});
