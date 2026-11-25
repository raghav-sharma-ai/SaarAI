from fastapi import APIRouter, Depends, Query, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.deps import get_current_user, get_db
from app.models.user import User
from app.schemas.common import APIResponse
from app.schemas.search import SearchResultData
from app.services.search_service import search_service

router = APIRouter()


@router.get(
    "",
    response_model=APIResponse[SearchResultData],
    status_code=status.HTTP_200_OK,
    summary="Search across transcripts and notes",
)
async def search(
    q: str = Query(..., min_length=1, max_length=100, description="Search term or phrase"),
    limit: int = Query(default=20, ge=1, le=50),
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> APIResponse[SearchResultData]:
    """Search user's transcripts and study notes with contextual highlighted snippets."""
    results = await search_service.search(db, current_user.id, query=q, limit=limit)
    return APIResponse(success=True, data=results)
