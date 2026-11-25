export interface ErrorDetail {
  field?: string;
  issue: string;
}

export interface ErrorObject {
  code: string;
  message: string;
  details?: ErrorDetail[];
}

export interface PaginationMeta {
  total: number;
  limit: number;
  offset: number;
}

export interface ApiResponse<T> {
  success: boolean;
  data: T | null;
  error: ErrorObject | null;
  meta?: PaginationMeta;
}

export interface TokenResponse {
  access_token: string;
  refresh_token: string;
  token_type: string;
  expires_in: number;
}

export interface AuthSessionResponse {
  user: import('./models').User;
  tokens: TokenResponse;
}

export interface UploadIntentResponse {
  upload_ticket_id: string;
  file_key: string;
  presigned_upload_url: string;
  expires_in: number;
}

export interface TaskStatusResponse {
  task_id: string;
  status: 'PENDING' | 'STARTED' | 'SUCCESS' | 'FAILURE' | 'RETRY';
  result?: any;
  error?: string | null;
}
