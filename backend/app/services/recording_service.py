import uuid
from typing import List, Optional, Tuple
from fastapi import HTTPException, status
from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.config import settings
from app.models.recording import Recording
from app.schemas.recording import (
    ConfirmUploadRequest,
    RecordingResponse,
    RecordingUpdate,
    UploadIntentRequest,
    UploadIntentResponse,
)
from app.services.storage_service import storage_service


class RecordingService:
    """Manages two-phase recording uploads, multi-tenant queries, and cascading deletions."""

    def create_upload_intent(
        self, user_id: uuid.UUID, intent_data: UploadIntentRequest
    ) -> UploadIntentResponse:
        """Step 1 of Two-Phase Upload:
        Generates a server-controlled S3 key and presigned upload URL without polluting the DB.
        """
        ticket_id = uuid.uuid4()
        
        # Determine file extension safely from MIME type
        ext = "mp4"
        if intent_data.mime_type == "video/quicktime":
            ext = "mov"
        elif intent_data.mime_type == "video/webm":
            ext = "webm"

        file_key = f"recordings/{user_id}/{ticket_id}.{ext}"

        presigned_url = storage_service.generate_presigned_upload_url(
            file_key=file_key,
            content_type=intent_data.mime_type,
            max_size_bytes=settings.MAX_UPLOAD_SIZE_BYTES,
            expires_in=settings.PRESIGNED_URL_EXPIRE_SECONDS,
        )

        return UploadIntentResponse(
            upload_ticket_id=ticket_id,
            file_key=file_key,
            presigned_upload_url=presigned_url,
            expires_in=settings.PRESIGNED_URL_EXPIRE_SECONDS,
        )

    async def confirm_upload(
        self,
        db: AsyncSession,
        user_id: uuid.UUID,
        confirm_data: ConfirmUploadRequest,
        file_key: str,
        mime_type: str = "video/mp4",
        title: str = "Untitled Recording",
    ) -> Recording:
        """Step 2 of Two-Phase Upload:
        Verifies S3 object exists and matches size before creating the canonical database record.
        """
        s3_meta = storage_service.verify_object_exists(file_key)
        if not s3_meta or s3_meta.get("content_length", 0) <= 0:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Uploaded file was not found in storage or is empty.",
            )

        actual_size = s3_meta["content_length"]
        if actual_size > settings.MAX_UPLOAD_SIZE_BYTES:
            storage_service.delete_object(file_key)
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"File exceeds maximum allowed size of {settings.MAX_UPLOAD_SIZE_BYTES} bytes.",
            )

        recording = Recording(
            user_id=user_id,
            title=title,
            file_key=file_key,
            file_size_bytes=actual_size,
            mime_type=mime_type,
            status="ready",
        )
        db.add(recording)
        await db.commit()
        await db.refresh(recording)
        return recording

    async def list_recordings(
        self, db: AsyncSession, user_id: uuid.UUID, limit: int = 20, offset: int = 0
    ) -> Tuple[List[Recording], int]:
        """List recordings strictly scoped to authenticated user, sorted newest first."""
        count_stmt = select(func.count(Recording.id)).where(Recording.user_id == user_id)
        count_res = await db.execute(count_stmt)
        total = count_res.scalar_one()

        stmt = (
            select(Recording)
            .where(Recording.user_id == user_id)
            .order_by(Recording.created_at.desc())
            .limit(limit)
            .offset(offset)
        )
        res = await db.execute(stmt)
        recordings = list(res.scalars().all())
        return recordings, total

    async def get_recording(
        self, db: AsyncSession, user_id: uuid.UUID, recording_id: uuid.UUID
    ) -> Recording:
        """Retrieve single recording by ID ensuring multi-tenant isolation."""
        stmt = select(Recording).where(
            Recording.id == recording_id, Recording.user_id == user_id
        )
        res = await db.execute(stmt)
        recording = res.scalar_one_or_none()
        if not recording:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Recording not found.",
            )
        return recording

    async def update_recording(
        self,
        db: AsyncSession,
        user_id: uuid.UUID,
        recording_id: uuid.UUID,
        update_data: RecordingUpdate,
    ) -> Recording:
        """Update recording title."""
        recording = await self.get_recording(db, user_id, recording_id)
        recording.title = update_data.title
        db.add(recording)
        await db.commit()
        await db.refresh(recording)
        return recording

    async def delete_recording(
        self, db: AsyncSession, user_id: uuid.UUID, recording_id: uuid.UUID
    ) -> str:
        """Delete recording and all cascaded children, returning file_key for S3 cleanup."""
        recording = await self.get_recording(db, user_id, recording_id)
        file_key = recording.file_key

        await db.delete(recording)
        await db.commit()

        # Trigger async S3 file deletion via Celery
        from app.workers.tasks.cleanup_storage import delete_s3_file_task
        delete_s3_file_task.delay(file_key)

        return file_key


recording_service = RecordingService()
