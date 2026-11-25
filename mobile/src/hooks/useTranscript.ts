import { useEffect, useState } from 'react';
import { transcriptsApi } from '../api/transcripts';
import { TranscriptSegment } from '../types/models';

export function useTranscript(recordingId: string) {
  const [segments, setSegments] = useState<TranscriptSegment[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const fetchSegments = async () => {
    try {
      setIsLoading(true);
      setError(null);
      const data = await transcriptsApi.getSegments(recordingId);
      setSegments(data);
    } catch (e: any) {
      setError(e.message || 'Failed to load transcript segments');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (recordingId) {
      fetchSegments();
    }
  }, [recordingId]);

  const saveSegments = async (
    updated: Array<{ start_time_ms: number; end_time_ms: number; text: string; sequence_order: number }>
  ) => {
    try {
      setIsSaving(true);
      const saved = await transcriptsApi.batchSaveSegments(recordingId, updated);
      setSegments(saved);
    } finally {
      setIsSaving(false);
    }
  };

  const deleteSegment = async (segmentId: string) => {
    await transcriptsApi.deleteSegment(recordingId, segmentId);
    setSegments((prev) => prev.filter((s) => s.id !== segmentId));
  };

  return {
    segments,
    isLoading,
    isSaving,
    error,
    refresh: fetchSegments,
    saveSegments,
    deleteSegment,
  };
}
