import logging
from app.core.celery_app import celery_app
from app.services.storage_service import storage_service

logger = logging.getLogger(__name__)


@celery_app.task(name="cleanup_storage.delete_s3_file", max_retries=3)
def delete_s3_file_task(file_key: str) -> bool:
    """Background task to remove video or export artifact from S3 storage."""
    logger.info("Executing background S3 deletion for key: %s", file_key)
    success = storage_service.delete_object(file_key)
    if not success:
        logger.warning("S3 deletion failed for key: %s", file_key)
    return success
