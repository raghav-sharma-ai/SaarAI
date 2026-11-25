import uuid
from typing import TYPE_CHECKING, List, Optional
from decimal import Decimal
from sqlalchemy import BigInteger, ForeignKey, Index, Numeric, String
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.database import Base
from app.models.base import GUID, TimestampMixin, UUIDMixin

if TYPE_CHECKING:
    from app.models.user import User
    from app.models.transcript import TranscriptSegment
    from app.models.note import Note


class Recording(Base, UUIDMixin, TimestampMixin):
    """User-uploaded video recording metadata."""

    __tablename__ = "recordings"

    user_id: Mapped[uuid.UUID] = mapped_column(
        GUID(),
        ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    title: Mapped[str] = mapped_column(
        String(255),
        nullable=False,
    )
    file_key: Mapped[str] = mapped_column(
        String(512),
        unique=True,
        index=True,
        nullable=False,
    )
    file_size_bytes: Mapped[int] = mapped_column(
        BigInteger,
        nullable=False,
    )
    mime_type: Mapped[str] = mapped_column(
        String(100),
        nullable=False,
    )
    duration_seconds: Mapped[Optional[Decimal]] = mapped_column(
        Numeric(10, 2),
        nullable=True,
    )
    status: Mapped[str] = mapped_column(
        String(50),
        default="pending",
        nullable=False,
    )

    # Relationships
    user: Mapped["User"] = relationship("User", back_populates="recordings")
    transcript_segments: Mapped[List["TranscriptSegment"]] = relationship(
        "TranscriptSegment",
        back_populates="recording",
        cascade="all, delete-orphan",
        order_by="TranscriptSegment.sequence_order",
    )
    note: Mapped[Optional["Note"]] = relationship(
        "Note",
        back_populates="recording",
        uselist=False,
        cascade="all, delete-orphan",
    )


# Compound index for sorting user's recordings by date efficiently
Index(
    "ix_recordings_user_created",
    Recording.user_id,
    Recording.created_at.desc(),
)
