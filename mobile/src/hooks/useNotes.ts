import { useEffect, useRef, useState } from 'react';
import { notesApi } from '../api/notes';
import { Note } from '../types/models';

export function useNotes(recordingId: string) {
  const [note, setNote] = useState<Note | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const pollTimerRef = useRef<NodeJS.Timeout | null>(null);

  const fetchNotes = async () => {
    try {
      setIsLoading(true);
      setError(null);
      const data = await notesApi.getNotes(recordingId);
      setNote(data);
    } catch (e: any) {
      setError(e.message || 'Failed to load study notes');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (recordingId) {
      fetchNotes();
    }
    return () => {
      if (pollTimerRef.current) clearInterval(pollTimerRef.current);
    };
  }, [recordingId]);

  const triggerGeneration = async () => {
    try {
      setIsGenerating(true);
      setError(null);
      const taskId = await notesApi.triggerGeneration(recordingId);

      // Start polling Celery task status
      const startTime = Date.now();
      pollTimerRef.current = setInterval(async () => {
        try {
          const taskStatus = await notesApi.checkTaskStatus(taskId);
          if (taskStatus.status === 'SUCCESS' || taskStatus.status === 'completed') {
            if (pollTimerRef.current) clearInterval(pollTimerRef.current);
            setIsGenerating(false);
            await fetchNotes();
          } else if (taskStatus.status === 'FAILURE' || taskStatus.status === 'failed') {
            if (pollTimerRef.current) clearInterval(pollTimerRef.current);
            setIsGenerating(false);
            setError(taskStatus.error || 'AI Note synthesis encountered an error.');
            await fetchNotes();
          } else if (Date.now() - startTime > 90000) {
            // Timeout after 90 seconds
            if (pollTimerRef.current) clearInterval(pollTimerRef.current);
            setIsGenerating(false);
            setError('Note generation timed out. Please check back shortly.');
          }
        } catch (pollErr) {
          // Continue polling on transient network hitch
        }
      }, 2000);
    } catch (e: any) {
      setIsGenerating(false);
      setError(e.message || 'Failed to trigger note generation');
    }
  };

  return {
    note,
    isLoading,
    isGenerating,
    error,
    refresh: fetchNotes,
    triggerGeneration,
  };
}
