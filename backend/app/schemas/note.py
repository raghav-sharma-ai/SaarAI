import uuid
from datetime import datetime
from typing import Any, Dict, List, Optional
from pydantic import BaseModel, ConfigDict, Field

from app.schemas.flashcard import FlashcardBase, FlashcardResponse


class DefinitionItem(BaseModel):
    term: str
    definition: str


class ImportantDateItem(BaseModel):
    date: str
    event: str


class ActionItem(BaseModel):
    task: str
    assignee: Optional[str] = None
    deadline: Optional[str] = None


class FlashcardPromptItem(BaseModel):
    front: str
    back: str


class AIExtractionOutput(BaseModel):
    """Pydantic schema enforcing structured JSON output from LLM."""

    summary: str
    key_points: List[str]
    definitions: List[DefinitionItem]
    important_dates: List[ImportantDateItem]
    action_items: List[ActionItem]
    flashcards: List[FlashcardPromptItem]


class NoteResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    recording_id: uuid.UUID
    summary: str
    key_points: List[str]
    definitions: List[DefinitionItem]
    important_dates: List[ImportantDateItem]
    action_items: List[ActionItem]
    status: str
    error_message: Optional[str] = None
    flashcards: List[FlashcardResponse] = Field(default_factory=list)
    created_at: datetime
    updated_at: datetime


class GenerateNotesResponse(BaseModel):
    task_id: str
    status: str
    message: str


class TaskStatusResponse(BaseModel):
    task_id: str
    status: str  # PENDING, STARTED, SUCCESS, FAILURE, RETRY
    result: Optional[Any] = None
    error: Optional[str] = None
