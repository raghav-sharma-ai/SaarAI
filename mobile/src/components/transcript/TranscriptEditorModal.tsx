import React, { useEffect, useState } from 'react';
import {
  Modal,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import { useAccessibility } from '../../context/AccessibilityContext';
import { TranscriptSegment } from '../../types/models';
import { AccessibleButton } from '../common/AccessibleButton';
import { AccessibleInput } from '../common/AccessibleInput';
import { AccessibleText } from '../common/AccessibleText';

interface TranscriptEditorModalProps {
  visible: boolean;
  segment?: TranscriptSegment | null;
  onSave: (data: { start_time_ms: number; end_time_ms: number; text: string; sequence_order: number }) => void;
  onClose: () => void;
}

export const TranscriptEditorModal: React.FC<TranscriptEditorModalProps> = ({
  visible,
  segment,
  onSave,
  onClose,
}) => {
  const { theme } = useAccessibility();
  const [startSeconds, setStartSeconds] = useState<string>('0');
  const [endSeconds, setEndSeconds] = useState<string>('5');
  const [text, setText] = useState<string>('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (segment) {
      setStartSeconds((segment.start_time_ms / 1000).toString());
      setEndSeconds((segment.end_time_ms / 1000).toString());
      setText(segment.text);
    } else {
      setStartSeconds('0');
      setEndSeconds('5');
      setText('');
    }
    setError(null);
  }, [segment, visible]);

  const handleSave = () => {
    const startSec = parseFloat(startSeconds);
    const endSec = parseFloat(endSeconds);

    if (isNaN(startSec) || isNaN(endSec) || startSec < 0) {
      setError('Please enter valid positive second values.');
      return;
    }

    if (endSec <= startSec) {
      setError('End time must be strictly greater than start time.');
      return;
    }

    if (!text.trim()) {
      setError('Segment text cannot be empty.');
      return;
    }

    onSave({
      start_time_ms: Math.round(startSec * 1000),
      end_time_ms: Math.round(endSec * 1000),
      text: text.trim(),
      sequence_order: segment?.sequence_order ?? 0,
    });
  };

  return (
    <Modal visible={visible} animationType="slide" transparent={true}>
      <View style={styles.overlay}>
        <View style={[styles.modalCard, { backgroundColor: theme.surface, borderColor: theme.border }]}>
          <AccessibleText size="xl" weight="bold" style={styles.title}>
            {segment ? 'Edit Transcript Segment' : 'New Transcript Segment'}
          </AccessibleText>

          <ScrollView style={styles.form}>
            <View style={styles.row}>
              <View style={styles.halfCol}>
                <AccessibleInput
                  label="Start (seconds)"
                  keyboardType="numeric"
                  value={startSeconds}
                  onChangeText={setStartSeconds}
                />
              </View>
              <View style={styles.halfCol}>
                <AccessibleInput
                  label="End (seconds)"
                  keyboardType="numeric"
                  value={endSeconds}
                  onChangeText={setEndSeconds}
                />
              </View>
            </View>

            <AccessibleInput
              label="Spoken / Signed Text"
              multiline
              numberOfLines={4}
              value={text}
              onChangeText={setText}
              placeholder="Enter manual translation or lecture notes..."
              error={error}
            />

            <View style={styles.buttonRow}>
              <AccessibleButton
                label="Cancel"
                variant="outline"
                onPress={onClose}
                style={styles.btn}
              />
              <AccessibleButton
                label="Save Segment"
                variant="primary"
                onPress={handleSave}
                style={styles.btn}
              />
            </View>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.65)',
    justifyContent: 'center',
    padding: 20,
  },
  modalCard: {
    borderRadius: 16,
    padding: 20,
    maxHeight: '85%',
    borderWidth: 2,
  },
  title: {
    marginBottom: 16,
  },
  form: {
    width: '100%',
  },
  row: {
    flexDirection: 'row',
    gap: 12,
  },
  halfCol: {
    flex: 1,
  },
  buttonRow: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 12,
  },
  btn: {
    flex: 1,
  },
});
