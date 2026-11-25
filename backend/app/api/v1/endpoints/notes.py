import uuid
from celery.result import AsyncResult
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.deps import get_current_user, get_db
from app.core.celery_app import celery_app
from app.models.user import User
from app.schemas.common import APIResponse
from app.schemas.flashcard import FlashcardResponse
from app.schemas.note import GenerateNotesResponse, NoteResponse, TaskStatusResponse
from app.services.ai_note_service import ai_note_service

router = APIRouter()


@router.post(
    "/recordings/{recording_id}/notes/generate",
    response_model=APIResponse[GenerateNotesResponse],
    status_code=status.HTTP_202_ACCEPTED,
    summary="Trigger AI notes synthesis from transcript",
)
async def generate_notes(
    recording_id: uuid.UUID,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> APIResponse[GenerateNotesResponse]:
    """Asynchronously generates structured study notes and flashcards from manual transcript."""
    note, task_id = await ai_note_service.trigger_generation(
        db, current_user.id, recording_id
    )
    return APIResponse(
        success=True,
        data=GenerateNotesResponse(
            task_id=task_id,
            status=note.status,
            message="Note generation queued successfully.",
        ),
    )


@router.get(
    "/recordings/{recording_id}/notes",
    response_model=APIResponse[NoteResponse],
    status_code=status.HTTP_200_OK,
    summary="Get generated notes and flashcards for a recording",
)
async def get_notes_for_recording(
    recording_id: uuid.UUID,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> APIResponse[NoteResponse]:
    """Retrieve full structured notes and flashcards."""
    note = await ai_note_service.get_note_by_recording_id(
        db, current_user.id, recording_id
    )
    if not note:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Notes have not yet been generated for this recording.",
        )

    # Format flashcards safely
    cards = [FlashcardResponse.model_validate(c) for c in note.flashcards]

    resp = NoteResponse(
        id=note.id,
        recording_id=note.recording_id,
        summary=note.summary,
        key_points=note.key_points,
        definitions=note.definitions,
        important_dates=note.important_dates,
        action_items=note.action_items,
        status=note.status,
        error_message=note.error_message,
        flashcards=cards,
        created_at=note.created_at,
        updated_at=note.updated_at,
    )
    return APIResponse(success=True, data=resp)


@router.get(
    "/notes/tasks/{task_id}",
    response_model=APIResponse[TaskStatusResponse],
    status_code=status.HTTP_200_OK,
    summary="Check status of background note generation task",
)
async def check_task_status(
    task_id: str,
    current_user: User = Depends(get_current_user),
) -> APIResponse[TaskStatusResponse]:
    """Poll Celery task status for mobile progress feedback."""
    task_result = AsyncResult(task_id, app=celery_app)
    state = task_result.state
    error = str(task_result.info) if state == "FAILURE" else None
    result = task_result.result if state == "SUCCESS" else None

    return APIResponse(
        success=True,
        data=TaskStatusResponse(
            task_id=task_id,
            status=state,
            result=result,
            error=error,
        ),
    )
