from celery import Celery
from app.core.config import settings

celery_app = Celery(
    "signnotes_tasks",
    broker=settings.CELERY_BROKER_URL,
    backend=settings.CELERY_RESULT_BACKEND,
)

celery_app.conf.update(
    task_serializer="json",
    accept_content=["json"],
    result_serializer="json",
    timezone="UTC",
    enable_utc=True,
    task_track_started=True,
    task_time_limit=300,  # 5 minutes
    worker_prefetch_multiplier=1,
)

# Auto-discover tasks from worker modules
celery_app.autodiscover_tasks(
    [
        "app.workers.tasks.generate_notes",
        "app.workers.tasks.cleanup_storage",
        "app.workers.tasks.render_pdf",
        "app.workers.tasks.process_video_cv",
    ]
)
