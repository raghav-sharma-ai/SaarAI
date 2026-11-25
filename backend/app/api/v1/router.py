from fastapi import APIRouter

from app.api.v1.endpoints import (
    auth,
    export,
    notes,
    recordings,
    search,
    transcripts,
)

api_router = APIRouter()

api_router.include_router(auth.router, prefix="/auth", tags=["Authentication"])
api_router.include_router(recordings.router, prefix="/recordings", tags=["Recordings"])
api_router.include_router(transcripts.router, prefix="/recordings", tags=["Transcripts"])
api_router.include_router(notes.router, tags=["Notes & Flashcards"])
api_router.include_router(search.router, prefix="/search", tags=["Search"])
api_router.include_router(export.router, tags=["Export"])
