import uuid
from typing import List, Optional
from pydantic import BaseModel


class TranscriptMatch(BaseModel):
    recording_id: uuid.UUID
    recording_title: str
    segment_id: uuid.UUID
    start_time_ms: int
    headline: str


class NoteMatch(BaseModel):
    recording_id: uuid.UUID
    recording_title: str
    note_id: uuid.UUID
    match_source: str  # summary, key_points, definitions, flashcards
    headline: str


class SearchResultData(BaseModel):
    query: str
    transcripts: List[TranscriptMatch]
    notes: List[NoteMatch]
