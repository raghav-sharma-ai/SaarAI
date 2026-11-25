import { apiClient } from './client';
import { ApiResponse } from '../types/api';
import { SearchResultData } from '../types/models';

export const searchApi = {
  search: async (query: string, limit: number = 20): Promise<SearchResultData> => {
    const res = await apiClient.get<ApiResponse<SearchResultData>>('/search', {
      params: { q: query, limit },
    });
    return res.data.data || { query, transcripts: [], notes: [] };
  },
};
