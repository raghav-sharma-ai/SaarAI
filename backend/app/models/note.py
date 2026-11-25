import uuid
from typing import TYPE_CHECKING, Any, Dict, List, Optional
from sqlalchemy import ForeignKey, Index, JSON, String, Text
from sqlalchemy.dialects.postgresql import JSONB
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.database import Base
from app.models.base import GUID, TimestampMixin, UUIDMixin

if TYPE_CHECKING:
    from app.models.user import User
    from app.models.recording import Recording
    from app.models.flashcard import Flashcard


class Note(Base, UUIDMixin, TimestampMixin):
    """AI-generated study notes derived from transcript."""

    __tablename__ = "notes"

    recording_id: Mapped[uuid.UUID] = mapped_column(
        GUID(),
        ForeignKey("recordings.id", ondelete="CASCADE"),
        unique=True,
        nullable=False,
        index=True,
    )
    user_id: Mapped[uuid.UUID] = mapped_column(
        GUID(),
        ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    summary: Mapped[str] = mapped_column(
        Text,
        default="",
        nullable=False,
    )
    key_points: Mapped[List[str]] = mapped_column(
        JSON().with_variant(JSONB, "postgresql"),
        default=list,
        nullable=False,
    )
    definitions: Mapped[List[Dict[str, str]]] = mapped_column(
        JSON().with_variant(JSONB, "postgresql"),
        default=list,
        nullable=False,
    )
    important_dates: Mapped[List[Dict[str, str]]] = mapped_column(
        JSON().with_variant(JSONB, "postgresql"),
        default=list,
        nullable=False,
    )
    action_items: Mapped[List[Dict[str, Optional[str]]]] = mapped_column(
        JSON().with_variant(JSONB, "postgresql"),
        default=list,
        nullable=False,
    )
    status: Mapped[str] = mapped_column(
        String(50),
        default="pending",
        nullable=False,
    )
    error_message: Mapped[Optional[str]] = mapped_column(
        Text,
        nullable=True,
    )

    # Relationships
    recording: Mapped["Recording"] = relationship("Recording", back_populates="note")
    user: Mapped["User"] = relationship("User", back_populates="notes")
    flashcards: Mapped[List["Flashcard"]] = relationship(
        "Flashcard",
        back_populates="note",
        cascade="all, delete-orphan",
        order_by="Flashcard.sequence_order",
    )
