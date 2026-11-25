import uuid
from datetime import datetime
from typing import List, Optional
from pydantic import BaseModel, ConfigDict, Field, model_validator


class TranscriptSegmentBase(BaseModel):
    start_time_ms: int = Field(ge=0)
    end_time_ms: int = Field(gt=0)
    text: str = Field(min_length=1)
    sequence_order: int = Field(ge=0)

    @model_validator(mode="after")
    def validate_timestamps(self) -> "TranscriptSegmentBase":
        if self.end_time_ms <= self.start_time_ms:
            raise ValueError("end_time_ms must be strictly greater than start_time_ms")
        return self


class TranscriptSegmentCreate(TranscriptSegmentBase):
    pass


class TranscriptSegmentUpdate(BaseModel):
    start_time_ms: Optional[int] = Field(default=None, ge=0)
    end_time_ms: Optional[int] = Field(default=None, gt=0)
    text: Optional[str] = Field(default=None, min_length=1)
    sequence_order: Optional[int] = Field(default=None, ge=0)


class TranscriptSegmentResponse(TranscriptSegmentBase):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    recording_id: uuid.UUID
    created_at: datetime
    updated_at: datetime


class BatchTranscriptRequest(BaseModel):
    segments: List[TranscriptSegmentCreate]
