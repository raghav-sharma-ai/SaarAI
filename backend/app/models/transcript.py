import uuid
from typing import TYPE_CHECKING
from sqlalchemy import CheckConstraint, ForeignKey, Index, Integer, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.database import Base
from app.models.base import GUID, TimestampMixin, UUIDMixin

if TYPE_CHECKING:
    from app.models.user import User
    from app.models.recording import Recording


class TranscriptSegment(Base, UUIDMixin, TimestampMixin):
    """Timestamped transcript segment manually entered or corrected by user."""

    __tablename__ = "transcript_segments"

    recording_id: Mapped[uuid.UUID] = mapped_column(
        GUID(),
        ForeignKey("recordings.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    user_id: Mapped[uuid.UUID] = mapped_column(
        GUID(),
        ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    start_time_ms: Mapped[int] = mapped_column(
        Integer,
        nullable=False,
    )
    end_time_ms: Mapped[int] = mapped_column(
        Integer,
        nullable=False,
    )
    text: Mapped[str] = mapped_column(
        Text,
        nullable=False,
    )
    sequence_order: Mapped[int] = mapped_column(
        Integer,
        nullable=False,
    )

    # Relationships
    recording: Mapped["Recording"] = relationship(
        "Recording", back_populates="transcript_segments"
    )
    user: Mapped["User"] = relationship("User", back_populates="transcript_segments")

    __table_args__ = (
        CheckConstraint("start_time_ms >= 0", name="chk_segment_start_time_non_neg"),
        CheckConstraint(
            "end_time_ms > start_time_ms", name="chk_segment_end_after_start"
        ),
        Index("ix_transcript_recording_seq", "recording_id", "sequence_order"),
    )
