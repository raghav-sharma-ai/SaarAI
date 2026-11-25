export type ContrastTheme = 'light' | 'dark' | 'yellow_on_black';
export type FontScale = 1 | 1.15 | 1.3;

export interface User {
  id: string;
  email: string;
  full_name: string | null;
  is_active: boolean;
  created_at: string;
}

export interface Recording {
  id: string;
  user_id: string;
  title: string;
  file_key: string;
  file_size_bytes: number;
  mime_type: string;
  duration_seconds: number | null;
  status: 'pending' | 'ready' | 'failed';
  presigned_playback_url?: string;
  created_at: string;
  updated_at: string;
}

export interface TranscriptSegment {
  id: string;
  recording_id: string;
  start_time_ms: number;
  end_time_ms: number;
  text: string;
  sequence_order: number;
}

export interface DefinitionItem {
  term: string;
  definition: string;
}

export interface ImportantDateItem {
  date: string;
  event: string;
}

export interface ActionItem {
  task: string;
  assignee: string | null;
  deadline: string | null;
}

export interface Flashcard {
  id: string;
  note_id: string;
  front: string;
  back: string;
  sequence_order: number;
}

export interface Note {
  id: string;
  recording_id: string;
  summary: string;
  key_points: string[];
  definitions: DefinitionItem[];
  important_dates: ImportantDateItem[];
  action_items: ActionItem[];
  status: 'pending' | 'processing' | 'completed' | 'failed';
  error_message: string | null;
  flashcards: Flashcard[];
  created_at: string;
  updated_at: string;
}

export interface TranscriptMatch {
  recording_id: string;
  recording_title: string;
  segment_id: string;
  start_time_ms: number;
  headline: string;
}

export interface NoteMatch {
  recording_id: string;
  recording_title: string;
  note_id: string;
  match_source: string;
  headline: string;
}

export interface SearchResultData {
  query: string;
  transcripts: TranscriptMatch[];
  notes: NoteMatch[];
}

export interface ApiResponse<T> {
  success: boolean;
  data: T | null;
  error: {
    code: string;
    message: string;
    details?: Array<{ field?: string; issue: string }>;
  } | null;
}

export interface VideoMetadata {
  fps: number;
  frame_count: number;
  width: number;
  height: number;
  duration_seconds: number;
}

export interface DetectedSegment {
  start_time_ms: number;
  end_time_ms: number;
  motion_intensity: number;
}

export interface VideoAnalysisResult {
  recording_id: string;
  metadata: VideoMetadata;
  thumbnail_key?: string | null;
  thumbnail_url?: string | null;
  detected_segments: DetectedSegment[];
}
