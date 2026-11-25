import { apiClient } from './client';
import { ApiResponse, TaskStatusResponse } from '../types/api';
import { Note } from '../types/models';

export const notesApi = {
  triggerGeneration: async (recordingId: string): Promise<string> => {
    const res = await apiClient.post<ApiResponse<{ task_id: string; status: string }>>(
      `/recordings/${recordingId}/notes/generate`
    );
    if (!res.data.success || !res.data.data) {
      throw new Error(res.data.error?.message || 'Failed to trigger notes generation');
    }
    return res.data.data.task_id;
  },

  getNotes: async (recordingId: string): Promise<Note | null> => {
    try {
      const res = await apiClient.get<ApiResponse<Note>>(`/recordings/${recordingId}/notes`);
      return res.data.data;
    } catch (e: any) {
      if (e.response?.status === 404) {
        return null;
      }
      throw e;
    }
  },

  checkTaskStatus: async (taskId: string): Promise<TaskStatusResponse> => {
    const res = await apiClient.get<ApiResponse<TaskStatusResponse>>(`/notes/tasks/${taskId}`);
    if (!res.data.success || !res.data.data) {
      throw new Error(res.data.error?.message || 'Failed to fetch task status');
    }
    return res.data.data;
  },

  getExportUrl: (noteId: string, format: 'markdown' | 'pdf'): string => {
    const baseUrl = process.env.EXPO_PUBLIC_API_URL || 'http://localhost:8000/api/v1';
    return `${baseUrl}/notes/${noteId}/export?format=${format}`;
  },
};
