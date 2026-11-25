import axios from 'axios';
import {
  ApiResponse,
  Note,
  Recording,
  SearchResultData,
  TranscriptSegment,
  User,
  VideoAnalysisResult,
} from '../types';

export const API_BASE_URL =
  import.meta.env.VITE_API_URL || 'http://localhost:8000/api/v1';

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
  headers: { 'Content-Type': 'application/json' },
});

apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('signnotes_access_token');
  if (token && config.headers) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

apiClient.interceptors.response.use(
  (res) => res,
  async (error) => {
    const original = error.config;
    if (error.response?.status === 401 && !original._retry) {
      original._retry = true;
      const refreshToken = localStorage.getItem('signnotes_refresh_token');
      if (refreshToken) {
        try {
          const r = await axios.post(`${API_BASE_URL}/auth/refresh`, {
            refresh_token: refreshToken,
          });
          if (r.data?.success && r.data?.data) {
            localStorage.setItem('signnotes_access_token', r.data.data.access_token);
            localStorage.setItem('signnotes_refresh_token', r.data.data.refresh_token);
            original.headers.Authorization = `Bearer ${r.data.data.access_token}`;
            return apiClient(original);
          }
        } catch {
          localStorage.removeItem('signnotes_access_token');
          localStorage.removeItem('signnotes_refresh_token');
        }
      }
    }
    return Promise.reject(error);
  }
);

export const backendApi = {
  async signup(email: string, password: string, fullName?: string) {
    const res = await apiClient.post<
      ApiResponse<{ user: User; tokens: { access_token: string; refresh_token: string } }>
    >('/auth/signup', { email, password, full_name: fullName || null });
    if (!res.data.success || !res.data.data) {
      throw new Error(res.data.error?.message || 'Signup failed');
    }
    return res.data.data;
  },

  async login(email: string, password: string) {
    const res = await apiClient.post<
      ApiResponse<{ user: User; tokens: { access_token: string; refresh_token: string } }>
    >('/auth/login', { email, password });
    if (!res.data.success || !res.data.data) {
      throw new Error(res.data.error?.message || 'Login failed');
    }
    return res.data.data;
  },

  async me(): Promise<User> {
    const res = await apiClient.get<ApiResponse<User>>('/auth/me');
    if (!res.data.success || !res.data.data) throw new Error('Not authenticated');
    return res.data.data;
  },

  async logout(refreshToken: string) {
    await apiClient.post('/auth/logout', { refresh_token: refreshToken });
  },

  async listRecordings(): Promise<Recording[]> {
    const res = await apiClient.get<ApiResponse<Recording[]>>('/recordings');
    return res.data.data || [];
  },

  async getRecording(id: string): Promise<Recording> {
    const res = await apiClient.get<ApiResponse<Recording>>(`/recordings/${id}`);
    if (!res.data.success || !res.data.data) throw new Error('Recording not found');
    return res.data.data;
  },

  async uploadRecording(
    file: File,
    title: string,
    onProgress?: (pct: number) => void
  ): Promise<Recording> {
    onProgress?.(10);
    const intentRes = await apiClient.post<
      ApiResponse<{
        upload_ticket_id: string;
        file_key: string;
        presigned_upload_url: string;
      }>
    >('/recordings/upload-intent', {
      title,
      file_size_bytes: file.size,
      mime_type: file.type || 'video/mp4',
    });

    if (!intentRes.data.success || !intentRes.data.data) {
      throw new Error(intentRes.data.error?.message || 'Could not initiate upload');
    }

    const { upload_ticket_id, presigned_upload_url } = intentRes.data.data;
    onProgress?.(25);

    await axios.put(presigned_upload_url, file, {
      headers: { 'Content-Type': file.type || 'video/mp4' },
      onUploadProgress: (evt) => {
        if (evt.total) {
          const pct = Math.round(25 + (evt.loaded / evt.total) * 60);
          onProgress?.(pct);
        }
      },
    });

    onProgress?.(90);
    const confirmRes = await apiClient.post<ApiResponse<Recording>>(
      '/recordings/confirm-upload',
      { upload_ticket_id, title }
    );
    if (!confirmRes.data.success || !confirmRes.data.data) {
      throw new Error(confirmRes.data.error?.message || 'Upload confirmation failed');
    }
    onProgress?.(100);
    return confirmRes.data.data;
  },

  async deleteRecording(id: string) {
    await apiClient.delete(`/recordings/${id}`);
  },

  async getTranscripts(recordingId: string): Promise<TranscriptSegment[]> {
    const res = await apiClient.get<ApiResponse<TranscriptSegment[]>>(
      `/recordings/${recordingId}/transcripts`
    );
    return res.data.data || [];
  },

  async saveTranscripts(
    recordingId: string,
    segments: Array<{
      start_time_ms: number;
      end_time_ms: number;
      text: string;
      sequence_order: number;
    }>
  ): Promise<TranscriptSegment[]> {
    const res = await apiClient.put<ApiResponse<TranscriptSegment[]>>(
      `/recordings/${recordingId}/transcripts`,
      { segments }
    );
    if (!res.data.success || !res.data.data) {
      throw new Error(res.data.error?.message || 'Failed to save transcript');
    }
    return res.data.data;
  },

  async generateNotes(recordingId: string): Promise<string> {
    const res = await apiClient.post<ApiResponse<{ task_id: string }>>(
      `/recordings/${recordingId}/notes/generate`
    );
    if (!res.data.success || !res.data.data) {
      throw new Error(res.data.error?.message || 'Failed to start AI synthesis');
    }
    return res.data.data.task_id;
  },

  async getNotes(recordingId: string): Promise<Note | null> {
    try {
      const res = await apiClient.get<ApiResponse<Note>>(`/recordings/${recordingId}/notes`);
      return res.data.data;
    } catch (err: unknown) {
      if (axios.isAxiosError(err) && err.response?.status === 404) return null;
      throw err;
    }
  },

  async checkTaskStatus(taskId: string) {
    const res = await apiClient.get<
      ApiResponse<{ task_id: string; status: string; error?: string | null }>
    >(`/notes/tasks/${taskId}`);
    return res.data.data;
  },

  async search(query: string): Promise<SearchResultData> {
    const res = await apiClient.get<ApiResponse<SearchResultData>>('/search', {
      params: { q: query },
    });
    return res.data.data || { query, transcripts: [], notes: [] };
  },

  getExportUrl(noteId: string, format: 'markdown' | 'pdf') {
    return `${API_BASE_URL}/notes/${noteId}/export?format=${format}`;
  },

  async triggerVideoAnalysis(recordingId: string): Promise<string> {
    const res = await apiClient.post<ApiResponse<{ task_id: string }>>(
      `/recordings/${recordingId}/analyze`
    );
    if (!res.data.success || !res.data.data) {
      throw new Error(res.data.error?.message || 'Failed to queue OpenCV video analysis');
    }
    return res.data.data.task_id;
  },

  async checkAnalysisTask(taskId: string) {
    const res = await apiClient.get<
      ApiResponse<{
        task_id: string;
        status: string;
        result?: VideoAnalysisResult | null;
        error?: string | null;
      }>
    >(`/recordings/analysis/tasks/${taskId}`);
    return res.data.data;
  },
};
