import io
import uuid
from fastapi import APIRouter, Depends, HTTPException, Query, Response, status
from fastapi.responses import Response
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.api.deps import get_current_user, get_db
from app.models.note import Note
from app.models.recording import Recording
from app.models.user import User
from app.schemas.common import APIResponse
from app.schemas.export import ExportFormat, MarkdownExportResponse
from app.services.export_service import export_service

router = APIRouter()


@router.get(
    "/notes/{note_id}/export",
    summary="Export study notes to Markdown or PDF",
)
async def export_note(
    note_id: uuid.UUID,
    format: ExportFormat = Query(default=ExportFormat.MARKDOWN),
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> Response:
    """Export study notes into clean GitHub-flavored Markdown or styled PDF."""
    stmt = (
        select(Note)
        .options(selectinload(Note.flashcards), selectinload(Note.recording))
        .where(Note.id == note_id, Note.user_id == current_user.id)
    )
    res = await db.execute(stmt)
    note = res.scalar_one_or_none()

    if not note:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Note not found.",
        )

    title = note.recording.title if note.recording else "Study Notes"

    if format == ExportFormat.MARKDOWN:
        md_text = export_service.generate_markdown(title, note)
        return Response(
            content=md_text,
            media_type="text/markdown",
            headers={
                "Content-Disposition": f'attachment; filename="{title.replace(" ", "_")}_notes.md"'
            },
        )
    elif format == ExportFormat.PDF:
        pdf_bytes = export_service.generate_pdf_bytes(title, note)
        return Response(
            content=pdf_bytes,
            media_type="application/pdf",
            headers={
                "Content-Disposition": f'attachment; filename="{title.replace(" ", "_")}_notes.pdf"'
            },
        )
    else:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Unsupported export format.",
        )
