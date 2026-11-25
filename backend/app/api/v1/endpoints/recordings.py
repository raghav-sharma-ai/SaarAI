import uuid
from typing import List, Optional
from fastapi import APIRouter, Depends, Query, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.deps import get_current_user, get_db
from app.models.user import User
from app.schemas.common import APIResponse, PaginationMeta
from app.schemas.recording import (
    ConfirmUploadRequest,
    RecordingResponse,
    RecordingUpdate,
    UploadIntentRequest,
    UploadIntentResponse,
)
from app.services.recording_service import recording_service
from app.services.storage_service import storage_service

router = APIRouter()


@router.post(
    "/upload-intent",
    response_model=APIResponse[UploadIntentResponse],
    status_code=status.HTTP_200_OK,
    summary="Step 1: Request presigned S3 upload ticket",
)
async def create_upload_intent(
    intent_data: UploadIntentRequest,
    current_user: User = Depends(get_current_user),
) -> APIResponse[UploadIntentResponse]:
    """Issues a presigned PUT URL and upload ticket for direct-to-S3 video upload without dirtying DB."""
    intent = recording_service.create_upload_intent(current_user.id, intent_data)
    return APIResponse(success=True, data=intent)


@router.post(
    "/confirm-upload",
    response_model=APIResponse[RecordingResponse],
    status_code=status.HTTP_201_CREATED,
    summary="Step 2: Verify S3 upload and commit recording record",
)
async def confirm_upload(
    confirm_data: ConfirmUploadRequest,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> APIResponse[RecordingResponse]:
    """Verifies that the video object exists in S3, is non-empty, and creates the canonical DB record."""
    file_key = f"recordings/{current_user.id}/{confirm_data.upload_ticket_id}.mp4"
    recording = await recording_service.confirm_upload(
        db=db,
        user_id=current_user.id,
        confirm_data=confirm_data,
        file_key=file_key,
        title=confirm_data.title or "Untitled Recording",
    )
    playback_url = storage_service.generate_presigned_playback_url(recording.file_key)
    resp = RecordingResponse.model_validate(recording)
    resp.presigned_playback_url = playback_url

    return APIResponse(success=True, data=resp)


@router.get(
    "",
    response_model=APIResponse[List[RecordingResponse]],
    status_code=status.HTTP_200_OK,
    summary="List user recordings",
)
async def list_recordings(
    limit: int = Query(default=20, ge=1, le=100),
    offset: int = Query(default=0, ge=0),
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> APIResponse[List[RecordingResponse]]:
    """List recordings belonging strictly to the authenticated user."""
    recordings, total = await recording_service.list_recordings(
        db, current_user.id, limit=limit, offset=offset
    )

    data: List[RecordingResponse] = []
    for r in recordings:
        item = RecordingResponse.model_validate(r)
        # Attach short-lived playback URL
        item.presigned_playback_url = storage_service.generate_presigned_playback_url(r.file_key)
        data.append(item)

    return APIResponse(
        success=True,
        data=data,
        meta=PaginationMeta(total=total, limit=limit, offset=offset),
    )


@router.get(
    "/{recording_id}",
    response_model=APIResponse[RecordingResponse],
    status_code=status.HTTP_200_OK,
    summary="Get single recording metadata and playback URL",
)
async def get_recording(
    recording_id: uuid.UUID,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> APIResponse[RecordingResponse]:
    """Fetch recording detail with fresh presigned streaming playback URL."""
    recording = await recording_service.get_recording(db, current_user.id, recording_id)
    resp = RecordingResponse.model_validate(recording)
    resp.presigned_playback_url = storage_service.generate_presigned_playback_url(recording.file_key)
    return APIResponse(success=True, data=resp)


@router.patch(
    "/{recording_id}",
    response_model=APIResponse[RecordingResponse],
    status_code=status.HTTP_200_OK,
    summary="Update recording title",
)
async def update_recording(
    recording_id: uuid.UUID,
    update_data: RecordingUpdate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> APIResponse[RecordingResponse]:
    """Update title of a recording."""
    recording = await recording_service.update_recording(
        db, current_user.id, recording_id, update_data
    )
    return APIResponse(success=True, data=RecordingResponse.model_validate(recording))


@router.delete(
    "/{recording_id}",
    response_model=APIResponse[dict],
    status_code=status.HTTP_200_OK,
    summary="Delete recording and all associated data",
)
async def delete_recording(
    recording_id: uuid.UUID,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> APIResponse[dict]:
    """Hard-deletes recording from DB (cascading all segments, notes, flashcards) and enqueues S3 deletion."""
    file_key = await recording_service.delete_recording(db, current_user.id, recording_id)
    return APIResponse(
        success=True,
        data={"deleted": True, "recording_id": str(recording_id), "file_key": file_key},
    )
