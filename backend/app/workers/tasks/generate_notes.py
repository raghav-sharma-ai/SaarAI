import asyncio
import logging
import uuid
from app.core.celery_app import celery_app
from app.core.database import async_session_factory
from app.models.flashcard import Flashcard
from app.models.note import Note
from app.models.transcript import TranscriptSegment
from app.services.ai_note_service import ai_note_service
from sqlalchemy import delete, select

logger = logging.getLogger(__name__)


async def _async_generate_notes(recording_id_str: str, user_id_str: str) -> None:
    recording_id = uuid.UUID(recording_id_str)
    user_id = uuid.UUID(user_id_str)

    async with async_session_factory() as db:
        # 1. Fetch transcript segments
        seg_stmt = (
            select(TranscriptSegment)
            .where(
                TranscriptSegment.recording_id == recording_id,
                TranscriptSegment.user_id == user_id,
            )
            .order_by(TranscriptSegment.sequence_order.asc())
        )
        seg_res = await db.execute(seg_stmt)
        segments = list(seg_res.scalars().all())

        note_stmt = select(Note).where(Note.recording_id == recording_id)
        note_res = await db.execute(note_stmt)
        note = note_res.scalar_one_or_none()

        if not note:
            note = Note(recording_id=recording_id, user_id=user_id)
            db.add(note)
            await db.flush()

        if not segments:
            note.status = "failed"
            note.error_message = "No transcript segments found to generate notes."
            await db.commit()
            return

        try:
            full_text = "\n".join(
                f"[{seg.start_time_ms}ms - {seg.end_time_ms}ms]: {seg.text}"
                for seg in segments
            )

            # 2. Call LLM extraction service
            extracted = ai_note_service.call_llm_synthesis(full_text)

            # 3. Update Note record
            note.summary = extracted.summary
            note.key_points = extracted.key_points
            note.definitions = [d.model_dump() for d in extracted.definitions]
            note.important_dates = [d.model_dump() for d in extracted.important_dates]
            note.action_items = [a.model_dump() for a in extracted.action_items]
            note.status = "completed"
            note.error_message = None

            # 4. Remove previous flashcards and create new ones
            del_fc_stmt = delete(Flashcard).where(
                Flashcard.note_id == note.id, Flashcard.user_id == user_id
            )
            await db.execute(del_fc_stmt)

            for idx, fc in enumerate(extracted.flashcards):
                flashcard = Flashcard(
                    note_id=note.id,
                    user_id=user_id,
                    front=fc.front,
                    back=fc.back,
                    sequence_order=idx,
                )
                db.add(flashcard)

            await db.commit()
            logger.info("Successfully generated notes for recording %s", recording_id)

        except Exception as e:
            logger.exception("Error generating notes for recording %s: %s", recording_id, e)
            note.status = "failed"
            note.error_message = str(e)
            await db.commit()
            raise


@celery_app.task(name="generate_notes.process_transcript", bind=True, max_retries=2)
def generate_notes_task(self, recording_id: str, user_id: str) -> dict:
    """Celery task executing AI note synthesis in background worker."""
    logger.info("Starting AI notes synthesis task for recording: %s", recording_id)
    try:
        asyncio.run(_async_generate_notes(recording_id, user_id))
        return {"status": "completed", "recording_id": recording_id}
    except Exception as exc:
        logger.error("generate_notes_task failed: %s", exc)
        raise self.retry(exc=exc, countdown=5)
