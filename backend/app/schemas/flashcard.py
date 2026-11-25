import uuid
from datetime import datetime
from pydantic import BaseModel, ConfigDict, Field


class FlashcardBase(BaseModel):
    front: str = Field(min_length=1)
    back: str = Field(min_length=1)
    sequence_order: int = Field(ge=0)


class FlashcardCreate(FlashcardBase):
    pass


class FlashcardResponse(FlashcardBase):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    note_id: uuid.UUID
    created_at: datetime
    updated_at: datetime
