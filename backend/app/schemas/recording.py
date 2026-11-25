import uuid
from datetime import datetime
from decimal import Decimal
from typing import Optional
from pydantic import BaseModel, ConfigDict, Field


class UploadIntentRequest(BaseModel):
    title: str = Field(min_length=1, max_length=255)
    file_size_bytes: int = Field(gt=0, le=500 * 1024 * 1024)  # max 500 MB
    mime_type: str = Field(pattern=r"^video\/(mp4|quicktime|webm|x-m4v)$")


class UploadIntentResponse(BaseModel):
    upload_ticket_id: uuid.UUID
    file_key: str
    presigned_upload_url: str
    expires_in: int


class ConfirmUploadRequest(BaseModel):
    upload_ticket_id: uuid.UUID
    title: Optional[str] = Field(default=None, max_length=255)


class RecordingUpdate(BaseModel):
    title: str = Field(min_length=1, max_length=255)


class RecordingResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    user_id: uuid.UUID
    title: str
    file_key: str
    file_size_bytes: int
    mime_type: str
    duration_seconds: Optional[Decimal] = None
    status: str
    presigned_playback_url: Optional[str] = None
    created_at: datetime
    updated_at: datetime
