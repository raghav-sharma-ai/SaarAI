import { apiClient } from './client';
import { ApiResponse } from '../types/api';
import { TranscriptSegment } from '../types/models';

export const transcriptsApi = {
  getSegments: async (recordingId: string): Promise<TranscriptSegment[]> => {
    const res = await apiClient.get<ApiResponse<TranscriptSegment[]>>(
      `/recordings/${recordingId}/transcripts`
    );
    return res.data.data || [];
  },

  batchSaveSegments: async (
    recordingId: string,
    segments: Array<{ start_time_ms: number; end_time_ms: number; text: string; sequence_order: number }>
  ): Promise<TranscriptSegment[]> => {
    const res = await apiClient.put<ApiResponse<TranscriptSegment[]>>(
      `/recordings/${recordingId}/transcripts`,
      { segments }
    );
    if (!res.data.success || !res.data.data) {
      throw new Error(res.data.error?.message || 'Failed to save transcript segments');
    }
    return res.data.data;
  },

  addSegment: async (
    recordingId: string,
    segment: { start_time_ms: number; end_time_ms: number; text: string; sequence_order: number }
  ): Promise<TranscriptSegment> => {
    const res = await apiClient.post<ApiResponse<TranscriptSegment>>(
      `/recordings/${recordingId}/transcripts`,
      segment
    );
    if (!res.data.success || !res.data.data) {
      throw new Error(res.data.error?.message || 'Failed to add segment');
    }
    return res.data.data;
  },

  deleteSegment: async (recordingId: string, segmentId: string): Promise<void> => {
    await apiClient.delete(`/recordings/${recordingId}/transcripts/${segmentId}`);
  },
};
