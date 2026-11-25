import uuid
from typing import TYPE_CHECKING
from sqlalchemy import ForeignKey, Index, Integer, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.database import Base
from app.models.base import GUID, TimestampMixin, UUIDMixin

if TYPE_CHECKING:
    from app.models.user import User
    from app.models.note import Note


class Flashcard(Base, UUIDMixin, TimestampMixin):
    """Study flashcard linked to an AI-generated note."""

    __tablename__ = "flashcards"

    note_id: Mapped[uuid.UUID] = mapped_column(
        GUID(),
        ForeignKey("notes.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    user_id: Mapped[uuid.UUID] = mapped_column(
        GUID(),
        ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    front: Mapped[str] = mapped_column(
        Text,
        nullable=False,
    )
    back: Mapped[str] = mapped_column(
        Text,
        nullable=False,
    )
    sequence_order: Mapped[int] = mapped_column(
        Integer,
        nullable=False,
    )

    # Relationships
    note: Mapped["Note"] = relationship("Note", back_populates="flashcards")
    user: Mapped["User"] = relationship("User", back_populates="flashcards")

    __table_args__ = (
        Index("ix_flashcards_note_seq", "note_id", "sequence_order"),
    )
