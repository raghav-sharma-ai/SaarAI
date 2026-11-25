import uuid
from typing import List, Optional
from pydantic import BaseModel, Field


class VideoMetadata(BaseModel):
    fps: float = Field(ge=0)
    frame_count: int = Field(ge=0)
    width: int = Field(ge=0)
    height: int = Field(ge=0)
    duration_seconds: float = Field(ge=0)


class DetectedSegment(BaseModel):
    start_time_ms: int = Field(ge=0)
    end_time_ms: int = Field(gt=0)
    motion_intensity: float = Field(ge=0, le=1.0)


class VideoAnalysisResult(BaseModel):
    recording_id: uuid.UUID
    metadata: VideoMetadata
    thumbnail_key: Optional[str] = None
    thumbnail_url: Optional[str] = None
    detected_segments: List[DetectedSegment] = Field(default_factory=list)


class TriggerAnalysisResponse(BaseModel):
    task_id: str
    recording_id: uuid.UUID
    status: str
    message: str


class AnalysisTaskStatusResponse(BaseModel):
    task_id: str
    status: str  # PENDING, STARTED, SUCCESS, FAILURE, RETRY
    result: Optional[VideoAnalysisResult] = None
    error: Optional[str] = None
