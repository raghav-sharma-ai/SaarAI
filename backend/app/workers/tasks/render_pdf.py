import logging
from app.core.celery_app import celery_app

logger = logging.getLogger(__name__)


@celery_app.task(name="render_pdf.generate_note_pdf")
def render_pdf_task(note_id: str, user_id: str) -> dict:
    """Background task for heavy PDF compilation jobs."""
    logger.info("PDF compilation background task triggered for note: %s", note_id)
    return {"status": "success", "note_id": note_id}
