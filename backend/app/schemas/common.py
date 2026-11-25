from typing import Any, Generic, List, Optional, TypeVar
from pydantic import BaseModel, ConfigDict

T = TypeVar("T")


class ErrorDetail(BaseModel):
    field: Optional[str] = None
    issue: str


class ErrorObject(BaseModel):
    code: str
    message: str
    details: Optional[List[ErrorDetail]] = None


class PaginationMeta(BaseModel):
    total: int
    limit: int
    offset: int


class APIResponse(BaseModel, Generic[T]):
    """Unified API response envelope."""

    model_config = ConfigDict(from_attributes=True)

    success: bool = True
    data: Optional[T] = None
    error: Optional[ErrorObject] = None
    meta: Optional[PaginationMeta] = None
