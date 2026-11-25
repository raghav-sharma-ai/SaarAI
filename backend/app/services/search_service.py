import re
import uuid
from typing import List
from sqlalchemy import func, or_, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.note import Note
from app.models.recording import Recording
from app.models.transcript import TranscriptSegment
from app.schemas.search import NoteMatch, SearchResultData, TranscriptMatch


class SearchService:
    """Executes multi-table text search across transcripts and notes scoped to the user."""

    async def search(
        self, db: AsyncSession, user_id: uuid.UUID, query: str, limit: int = 20
    ) -> SearchResultData:
        """Search user's transcript segments and generated notes."""
        clean_query = query.strip()
        if not clean_query:
            return SearchResultData(query="", transcripts=[], notes=[])

        term = f"%{clean_query}%"

        # 1. Search transcript segments
        t_stmt = (
            select(
                TranscriptSegment.id,
                TranscriptSegment.recording_id,
                TranscriptSegment.start_time_ms,
                TranscriptSegment.text,
                Recording.title.label("recording_title"),
            )
            .join(Recording, Recording.id == TranscriptSegment.recording_id)
            .where(
                TranscriptSegment.user_id == user_id,
                TranscriptSegment.text.ilike(term),
            )
            .limit(limit)
        )
        t_res = await db.execute(t_stmt)
        transcript_matches: List[TranscriptMatch] = []
        for row in t_res.all():
            headline = self._create_highlight_snippet(row.text, clean_query)
            transcript_matches.append(
                TranscriptMatch(
                    recording_id=row.recording_id,
                    recording_title=row.recording_title,
                    segment_id=row.id,
                    start_time_ms=row.start_time_ms,
                    headline=headline,
                )
            )

        # 2. Search notes (summary)
        n_stmt = (
            select(
                Note.id,
                Note.recording_id,
                Note.summary,
                Recording.title.label("recording_title"),
            )
            .join(Recording, Recording.id == Note.recording_id)
            .where(
                Note.user_id == user_id,
                Note.summary.ilike(term),
            )
            .limit(limit)
        )
        n_res = await db.execute(n_stmt)
        note_matches: List[NoteMatch] = []
        for row in n_res.all():
            headline = self._create_highlight_snippet(row.summary, clean_query)
            note_matches.append(
                NoteMatch(
                    recording_id=row.recording_id,
                    recording_title=row.recording_title,
                    note_id=row.id,
                    match_source="summary",
                    headline=headline,
                )
            )

        return SearchResultData(
            query=clean_query,
            transcripts=transcript_matches,
            notes=note_matches,
        )

    def _create_highlight_snippet(self, text: str, query: str, context_chars: int = 50) -> str:
        """Create a contextual snippet with <b>query</b> highlighting."""
        pattern = re.compile(re.escape(query), re.IGNORECASE)
        match = pattern.search(text)
        if not match:
            return text[:100] + ("..." if len(text) > 100 else "")

        start = max(0, match.start() - context_chars)
        end = min(len(text), match.end() + context_chars)
        snippet = text[start:end]

        highlighted = pattern.sub(r"<b>\g<0></b>", snippet)
        prefix = "..." if start > 0 else ""
        suffix = "..." if end < len(text) else ""
        return f"{prefix}{highlighted}{suffix}"


search_service = SearchService()
