import asyncio
from decimal import Decimal
import logging
import os
import tempfile
import uuid
from typing import Any, Dict, Optional
from sqlalchemy import select

from app.core.celery_app import celery_app
from app.core.database import async_session_factory
from app.models.recording import Recording
from app.services.storage_service import storage_service
from app.services.video_cv_service import video_cv_service

logger = logging.getLogger(__name__)


async def _update_recording_duration(
    recording_id: uuid.UUID, user_id: uuid.UUID, duration_seconds: float
) -> None:
    """Persist extracted OpenCV video duration onto the Recording row."""
    async with async_session_factory() as db:
        stmt = select(Recording).where(
            Recording.id == recording_id, Recording.user_id == user_id
        )
        res = await db.execute(stmt)
        recording = res.scalar_one_or_none()
        if recording:
            recording.duration_seconds = Decimal(str(round(duration_seconds, 2)))
            db.add(recording)
            await db.commit()


def run_video_analysis_pipeline(
    recording_id: str, user_id: str, file_key: str
) -> Dict[str, Any]:
    """Download video from S3, execute OpenCV analysis, upload thumbnail, and update DB."""
    suffix = os.path.splitext(file_key)[1] or ".mp4"
    temp_video_path: Optional[str] = None
    temp_thumb_path: Optional[str] = None

    try:
        with tempfile.NamedTemporaryFile(suffix=suffix, delete=False) as tmp_vid:
            temp_video_path = tmp_vid.name

        with tempfile.NamedTemporaryFile(suffix=".jpg", delete=False) as tmp_img:
            temp_thumb_path = tmp_img.name

        # 1. Download video object from S3 / MinIO
        storage_service.download_file(file_key, temp_video_path)

        # 2. Run OpenCV headless pipeline
        metadata, thumb_written, detected_segments = video_cv_service.analyze_video_file(
            temp_video_path, temp_thumb_path
        )

        # 3. Upload thumbnail to S3 if generated
        thumbnail_key: Optional[str] = None
        thumbnail_url: Optional[str] = None
        if thumb_written and os.path.exists(thumb_written):
            thumbnail_key = f"thumbnails/{user_id}/{recording_id}.jpg"
            storage_service.upload_file(
                thumb_written, thumbnail_key, content_type="image/jpeg"
            )
            thumbnail_url = storage_service.generate_presigned_playback_url(thumbnail_key)

        # 4. Update recording duration in PostgreSQL
        asyncio.run(
            _update_recording_duration(
                uuid.UUID(recording_id),
                uuid.UUID(user_id),
                metadata.duration_seconds,
            )
        )

        return {
            "recording_id": recording_id,
            "metadata": metadata.model_dump(),
            "thumbnail_key": thumbnail_key,
            "thumbnail_url": thumbnail_url,
            "detected_segments": [seg.model_dump() for seg in detected_segments],
        }
    finally:
        for path in (temp_video_path, temp_thumb_path):
            if path and os.path.exists(path):
                try:
                    os.remove(path)
                except OSError:
                    pass


@celery_app.task(name="process_video_cv.analyze_recording", bind=True, max_retries=2)
def analyze_recording_task(self, recording_id: str, user_id: str, file_key: str) -> Dict[str, Any]:
    """Celery task for asynchronous OpenCV video metadata, thumbnail, and motion analysis."""
    logger.info("Starting OpenCV analysis task for recording %s", recording_id)
    try:
        return run_video_analysis_pipeline(recording_id, user_id, file_key)
    except Exception as exc:
        logger.exception("OpenCV analysis failed for recording %s: %s", recording_id, exc)
        raise self.retry(exc=exc, countdown=5)
