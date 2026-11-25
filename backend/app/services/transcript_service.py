import uuid
from typing import List
from fastapi import HTTPException, status
from sqlalchemy import delete, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.recording import Recording
from app.models.transcript import TranscriptSegment
from app.schemas.transcript import (
    BatchTranscriptRequest,
    TranscriptSegmentCreate,
    TranscriptSegmentUpdate,
)


class TranscriptService:
    """Manages manually entered and timestamped transcript segments."""

    async def _verify_recording_owner(
        self, db: AsyncSession, user_id: uuid.UUID, recording_id: uuid.UUID
    ) -> Recording:
        """Verify the user owns the specified recording."""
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

    async def get_segments(
        self, db: AsyncSession, user_id: uuid.UUID, recording_id: uuid.UUID
    ) -> List[TranscriptSegment]:
        """Fetch all transcript segments for a recording ordered chronologically."""
        await self._verify_recording_owner(db, user_id, recording_id)

        stmt = (
            select(TranscriptSegment)
            .where(
                TranscriptSegment.recording_id == recording_id,
                TranscriptSegment.user_id == user_id,
            )
            .order_by(TranscriptSegment.sequence_order.asc(), TranscriptSegment.start_time_ms.asc())
        )
        res = await db.execute(stmt)
        return list(res.scalars().all())

    async def batch_replace_segments(
        self,
        db: AsyncSession,
        user_id: uuid.UUID,
        recording_id: uuid.UUID,
        batch_data: BatchTranscriptRequest,
    ) -> List[TranscriptSegment]:
        """Atomically replace all segments of a recording (full transcript save)."""
        await self._verify_recording_owner(db, user_id, recording_id)

        # Remove existing segments
        del_stmt = delete(TranscriptSegment).where(
            TranscriptSegment.recording_id == recording_id,
            TranscriptSegment.user_id == user_id,
        )
        await db.execute(del_stmt)

        # Create new segments
        new_segments: List[TranscriptSegment] = []
        for i, item in enumerate(batch_data.segments):
            seg = TranscriptSegment(
                recording_id=recording_id,
                user_id=user_id,
                start_time_ms=item.start_time_ms,
                end_time_ms=item.end_time_ms,
                text=item.text.strip(),
                sequence_order=item.sequence_order if item.sequence_order is not None else i,
            )
            new_segments.append(seg)
            db.add(seg)

        await db.commit()

        # Re-query saved segments
        return await self.get_segments(db, user_id, recording_id)

    async def create_segment(
        self,
        db: AsyncSession,
        user_id: uuid.UUID,
        recording_id: uuid.UUID,
        data: TranscriptSegmentCreate,
    ) -> TranscriptSegment:
        """Create a single transcript segment."""
        await self._verify_recording_owner(db, user_id, recording_id)

        seg = TranscriptSegment(
            recording_id=recording_id,
            user_id=user_id,
            start_time_ms=data.start_time_ms,
            end_time_ms=data.end_time_ms,
            text=data.text.strip(),
            sequence_order=data.sequence_order,
        )
        db.add(seg)
        await db.commit()
        await db.refresh(seg)
        return seg

    async def update_segment(
        self,
        db: AsyncSession,
        user_id: uuid.UUID,
        recording_id: uuid.UUID,
        segment_id: uuid.UUID,
        data: TranscriptSegmentUpdate,
    ) -> TranscriptSegment:
        """Update an existing transcript segment."""
        stmt = select(TranscriptSegment).where(
            TranscriptSegment.id == segment_id,
            TranscriptSegment.recording_id == recording_id,
            TranscriptSegment.user_id == user_id,
        )
        res = await db.execute(stmt)
        seg = res.scalar_one_or_none()
        if not seg:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Transcript segment not found.",
            )

        if data.text is not None:
            seg.text = data.text.strip()
        if data.start_time_ms is not None:
            seg.start_time_ms = data.start_time_ms
        if data.end_time_ms is not None:
            seg.end_time_ms = data.end_time_ms
        if data.sequence_order is not None:
            seg.sequence_order = data.sequence_order

        if seg.end_time_ms <= seg.start_time_ms:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="end_time_ms must be strictly greater than start_time_ms.",
            )

        db.add(seg)
        await db.commit()
        await db.refresh(seg)
        return seg

    async def delete_segment(
        self,
        db: AsyncSession,
        user_id: uuid.UUID,
        recording_id: uuid.UUID,
        segment_id: uuid.UUID,
    ) -> None:
        """Delete an individual transcript segment."""
        stmt = select(TranscriptSegment).where(
            TranscriptSegment.id == segment_id,
            TranscriptSegment.recording_id == recording_id,
            TranscriptSegment.user_id == user_id,
        )
        res = await db.execute(stmt)
        seg = res.scalar_one_or_none()
        if not seg:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Transcript segment not found.",
            )

        await db.delete(seg)
        await db.commit()


transcript_service = TranscriptService()
