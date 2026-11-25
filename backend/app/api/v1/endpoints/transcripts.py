import uuid
from typing import List
from fastapi import APIRouter, Depends, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.deps import get_current_user, get_db
from app.models.user import User
from app.schemas.common import APIResponse
from app.schemas.transcript import (
    BatchTranscriptRequest,
    TranscriptSegmentCreate,
    TranscriptSegmentResponse,
    TranscriptSegmentUpdate,
)
from app.services.transcript_service import transcript_service

router = APIRouter()


@router.get(
    "/{recording_id}/transcripts",
    response_model=APIResponse[List[TranscriptSegmentResponse]],
    status_code=status.HTTP_200_OK,
    summary="Get transcript segments for a recording",
)
async def get_transcripts(
    recording_id: uuid.UUID,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> APIResponse[List[TranscriptSegmentResponse]]:
    """Retrieve all transcript segments for the recording ordered by sequence."""
    segments = await transcript_service.get_segments(db, current_user.id, recording_id)
    return APIResponse(
        success=True,
        data=[TranscriptSegmentResponse.model_validate(s) for s in segments],
    )


@router.put(
    "/{recording_id}/transcripts",
    response_model=APIResponse[List[TranscriptSegmentResponse]],
    status_code=status.HTTP_200_OK,
    summary="Batch save or replace all transcript segments",
)
async def batch_save_transcripts(
    recording_id: uuid.UUID,
    batch_data: BatchTranscriptRequest,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> APIResponse[List[TranscriptSegmentResponse]]:
    """Atomically replaces all segments in the recording (bulk save from mobile editor)."""
    saved_segments = await transcript_service.batch_replace_segments(
        db, current_user.id, recording_id, batch_data
    )
    return APIResponse(
        success=True,
        data=[TranscriptSegmentResponse.model_validate(s) for s in saved_segments],
    )


@router.post(
    "/{recording_id}/transcripts",
    response_model=APIResponse[TranscriptSegmentResponse],
    status_code=status.HTTP_201_CREATED,
    summary="Add a single transcript segment",
)
async def create_transcript_segment(
    recording_id: uuid.UUID,
    segment_data: TranscriptSegmentCreate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> APIResponse[TranscriptSegmentResponse]:
    """Append or insert a single timestamped segment."""
    segment = await transcript_service.create_segment(
        db, current_user.id, recording_id, segment_data
    )
    return APIResponse(
        success=True,
        data=TranscriptSegmentResponse.model_validate(segment),
    )


@router.patch(
    "/{recording_id}/transcripts/{segment_id}",
    response_model=APIResponse[TranscriptSegmentResponse],
    status_code=status.HTTP_200_OK,
    summary="Update a transcript segment",
)
async def update_transcript_segment(
    recording_id: uuid.UUID,
    segment_id: uuid.UUID,
    segment_data: TranscriptSegmentUpdate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> APIResponse[TranscriptSegmentResponse]:
    """Edit text or timestamps of an individual segment."""
    segment = await transcript_service.update_segment(
        db, current_user.id, recording_id, segment_id, segment_data
    )
    return APIResponse(
        success=True,
        data=TranscriptSegmentResponse.model_validate(segment),
    )


@router.delete(
    "/{recording_id}/transcripts/{segment_id}",
    response_model=APIResponse[dict],
    status_code=status.HTTP_200_OK,
    summary="Delete a transcript segment",
)
async def delete_transcript_segment(
    recording_id: uuid.UUID,
    segment_id: uuid.UUID,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> APIResponse[dict]:
    """Remove a transcript segment."""
    await transcript_service.delete_segment(
        db, current_user.id, recording_id, segment_id
    )
    return APIResponse(
        success=True,
        data={"deleted": True, "segment_id": str(segment_id)},
    )
