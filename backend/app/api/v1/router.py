from fastapi import APIRouter

from app.api.v1.endpoints import (
    auth,
    cv_processing,
    export,
    notes,
    recordings,
    search,
    transcripts,
)

api_router = APIRouter()

api_router.include_router(auth.router, prefix="/auth", tags=["Authentication"])
api_router.include_router(recordings.router, prefix="/recordings", tags=["Recordings"])
api_router.include_router(cv_processing.router, prefix="/recordings", tags=["Video Analysis (OpenCV)"])
api_router.include_router(transcripts.router, prefix="/recordings", tags=["Transcripts"])
api_router.include_router(notes.router, tags=["Notes & Flashcards"])
api_router.include_router(search.router, prefix="/search", tags=["Search"])
api_router.include_router(export.router, tags=["Export"])
