import uuid
from celery.result import AsyncResult
from fastapi import APIRouter, Depends, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.deps import get_current_user, get_db
from app.core.celery_app import celery_app
from app.models.user import User
from app.schemas.common import APIResponse
from app.schemas.cv import (
    AnalysisTaskStatusResponse,
    TriggerAnalysisResponse,
    VideoAnalysisResult,
)
from app.services.recording_service import recording_service
from app.workers.tasks.process_video_cv import analyze_recording_task

router = APIRouter()


@router.post(
    "/{recording_id}/analyze",
    response_model=APIResponse[TriggerAnalysisResponse],
    status_code=status.HTTP_202_ACCEPTED,
    summary="Queue OpenCV video analysis (metadata, thumbnail, signing segments)",
)
async def trigger_video_analysis(
    recording_id: uuid.UUID,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> APIResponse[TriggerAnalysisResponse]:
    """Enqueue an asynchronous Celery OpenCV job for the authenticated user's recording."""
    recording = await recording_service.get_recording(db, current_user.id, recording_id)
    task = analyze_recording_task.delay(
        str(recording.id), str(current_user.id), recording.file_key
    )
    return APIResponse(
        success=True,
        data=TriggerAnalysisResponse(
            task_id=task.id,
            recording_id=recording.id,
            status="queued",
            message="OpenCV video analysis queued in background worker.",
        ),
    )


@router.get(
    "/analysis/tasks/{task_id}",
    response_model=APIResponse[AnalysisTaskStatusResponse],
    status_code=status.HTTP_200_OK,
    summary="Poll OpenCV video analysis task status",
)
async def get_video_analysis_status(
    task_id: str,
    current_user: User = Depends(get_current_user),
) -> APIResponse[AnalysisTaskStatusResponse]:
    """Check progress and retrieve structured OpenCV results once finished."""
    task_result = AsyncResult(task_id, app=celery_app)
    state = task_result.state
    error = str(task_result.info) if state == "FAILURE" else None

    parsed_result = None
    if state == "SUCCESS" and isinstance(task_result.result, dict):
        parsed_result = VideoAnalysisResult.model_validate(task_result.result)

    return APIResponse(
        success=True,
        data=AnalysisTaskStatusResponse(
            task_id=task_id,
            status=state,
            result=parsed_result,
            error=error,
        ),
    )
