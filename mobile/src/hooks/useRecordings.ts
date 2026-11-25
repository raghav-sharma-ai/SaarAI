import { useEffect, useState } from 'react';
import { recordingsApi } from '../api/recordings';
import { Recording } from '../types/models';

export function useRecordings() {
  const [recordings, setRecordings] = useState<Recording[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchRecordings = async () => {
    try {
      setIsLoading(true);
      setError(null);
      const data = await recordingsApi.listRecordings();
      setRecordings(data);
    } catch (e: any) {
      setError(e.message || 'Failed to load recordings');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchRecordings();
  }, []);

  const deleteRecording = async (id: string) => {
    await recordingsApi.deleteRecording(id);
    setRecordings((prev) => prev.filter((r) => r.id !== id));
  };

  return {
    recordings,
    isLoading,
    error,
    refresh: fetchRecordings,
    deleteRecording,
  };
}
