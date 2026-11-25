import { apiClient } from './client';
import { ApiResponse, UploadIntentResponse } from '../types/api';
import { Recording } from '../types/models';

export const recordingsApi = {
  requestUploadIntent: async (
    title: string,
    fileSizeBytes: number,
    mimeType: string
  ): Promise<UploadIntentResponse> => {
    const res = await apiClient.post<ApiResponse<UploadIntentResponse>>(
      '/recordings/upload-intent',
      {
        title,
        file_size_bytes: fileSizeBytes,
        mime_type: mimeType,
      }
    );
    if (!res.data.success || !res.data.data) {
      throw new Error(res.data.error?.message || 'Failed to initiate video upload');
    }
    return res.data.data;
  },

  confirmUpload: async (uploadTicketId: string, title: string): Promise<Recording> => {
    const res = await apiClient.post<ApiResponse<Recording>>('/recordings/confirm-upload', {
      upload_ticket_id: uploadTicketId,
      title,
    });
    if (!res.data.success || !res.data.data) {
      throw new Error(res.data.error?.message || 'Failed to confirm video upload');
    }
    return res.data.data;
  },

  listRecordings: async (limit: number = 20, offset: number = 0): Promise<Recording[]> => {
    const res = await apiClient.get<ApiResponse<Recording[]>>('/recordings', {
      params: { limit, offset },
    });
    return res.data.data || [];
  },

  getRecording: async (recordingId: string): Promise<Recording> => {
    const res = await apiClient.get<ApiResponse<Recording>>(`/recordings/${recordingId}`);
    if (!res.data.success || !res.data.data) {
      throw new Error(res.data.error?.message || 'Recording not found');
    }
    return res.data.data;
  },

  deleteRecording: async (recordingId: string): Promise<void> => {
    const res = await apiClient.delete<ApiResponse<any>>(`/recordings/${recordingId}`);
    if (!res.data.success) {
      throw new Error(res.data.error?.message || 'Failed to delete recording');
    }
  },
};
