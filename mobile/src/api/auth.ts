import { apiClient } from './client';
import { ApiResponse, AuthSessionResponse, TokenResponse } from '../types/api';
import { User } from '../types/models';

export const authApi = {
  signup: async (email: string, password: string, fullName?: string): Promise<AuthSessionResponse> => {
    const res = await apiClient.post<ApiResponse<AuthSessionResponse>>('/auth/signup', {
      email,
      password,
      full_name: fullName,
    });
    if (!res.data.success || !res.data.data) {
      throw new Error(res.data.error?.message || 'Signup failed');
    }
    return res.data.data;
  },

  login: async (email: string, password: string): Promise<AuthSessionResponse> => {
    const res = await apiClient.post<ApiResponse<AuthSessionResponse>>('/auth/login', {
      email,
      password,
    });
    if (!res.data.success || !res.data.data) {
      throw new Error(res.data.error?.message || 'Login failed');
    }
    return res.data.data;
  },

  logout: async (refreshToken: string): Promise<void> => {
    await apiClient.post('/auth/logout', { refresh_token: refreshToken });
  },

  getProfile: async (): Promise<User> => {
    const res = await apiClient.get<ApiResponse<User>>('/auth/me');
    if (!res.data.success || !res.data.data) {
      throw new Error(res.data.error?.message || 'Failed to fetch user profile');
    }
    return res.data.data;
  },
};
