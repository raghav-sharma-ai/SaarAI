import logging
import uuid
from typing import Any, Dict, Optional
import boto3
from botocore.config import Config
from botocore.exceptions import ClientError

from app.core.config import settings

logger = logging.getLogger(__name__)


class StorageService:
    """Manages S3-compatible cloud object storage operations."""

    def __init__(self) -> None:
        self.bucket_name = settings.S3_BUCKET_NAME
        self.endpoint_url = settings.S3_ENDPOINT_URL if settings.S3_ENDPOINT_URL else None
        
        # Configure S3 client
        self.s3_client = boto3.client(
            "s3",
            endpoint_url=self.endpoint_url,
            aws_access_key_id=settings.S3_ACCESS_KEY,
            aws_secret_access_key=settings.S3_SECRET_KEY,
            region_name=settings.S3_REGION,
            config=Config(signature_version="s3v4", s3={"addressing_style": "path"}),
        )

    def generate_server_file_key(self, user_id: uuid.UUID, file_ext: str = "mp4") -> str:
        """Generate a random server-controlled S3 object key. Never trust client filenames."""
        clean_ext = file_ext.lstrip(".")
        unique_id = uuid.uuid4()
        return f"recordings/{user_id}/{unique_id}.{clean_ext}"

    def generate_presigned_upload_url(
        self,
        file_key: str,
        content_type: str,
        max_size_bytes: int = settings.MAX_UPLOAD_SIZE_BYTES,
        expires_in: int = settings.PRESIGNED_URL_EXPIRE_SECONDS,
    ) -> str:
        """Generate a presigned PUT URL allowing direct client upload to S3."""
        try:
            url = self.s3_client.generate_presigned_url(
                ClientMethod="put_object",
                Params={
                    "Bucket": self.bucket_name,
                    "Key": file_key,
                    "ContentType": content_type,
                },
                ExpiresIn=expires_in,
            )
            return url
        except ClientError as e:
            logger.error("Failed to generate presigned upload URL: %s", e)
            raise

    def generate_presigned_playback_url(
        self,
        file_key: str,
        expires_in: int = settings.PRESIGNED_URL_EXPIRE_SECONDS,
    ) -> str:
        """Generate a presigned GET URL for streaming/playing a private video object."""
        try:
            return self.s3_client.generate_presigned_url(
                ClientMethod="get_object",
                Params={
                    "Bucket": self.bucket_name,
                    "Key": file_key,
                },
                ExpiresIn=expires_in,
            )
        except ClientError as e:
            logger.error("Failed to generate presigned playback URL: %s", e)
            raise

    def verify_object_exists(self, file_key: str) -> Optional[Dict[str, Any]]:
        """Verify object exists in S3 via HeadObject and return metadata."""
        try:
            response = self.s3_client.head_object(
                Bucket=self.bucket_name,
                Key=file_key,
            )
            return {
                "content_length": response.get("ContentLength", 0),
                "content_type": response.get("ContentType", ""),
                "etag": response.get("ETag", ""),
            }
        except ClientError as e:
            error_code = e.response.get("Error", {}).get("Code")
            if error_code in ("404", "NoSuchKey"):
                return None
            logger.error("HeadObject error for key %s: %s", file_key, e)
            raise

    def delete_object(self, file_key: str) -> bool:
        """Permanently delete an object from S3 storage."""
        try:
            self.s3_client.delete_object(
                Bucket=self.bucket_name,
                Key=file_key,
            )
            return True
        except ClientError as e:
            logger.error("Failed to delete S3 object %s: %s", file_key, e)
            return False

    def download_file(self, file_key: str, destination_path: str) -> str:
        """Download an S3 object to a local file path for worker processing."""
        self.s3_client.download_file(self.bucket_name, file_key, destination_path)
        return destination_path

    def upload_file(
        self,
        source_path: str,
        file_key: str,
        content_type: str = "image/jpeg",
    ) -> str:
        """Upload a local artifact (such as a generated thumbnail) to S3."""
        self.s3_client.upload_file(
            source_path,
            self.bucket_name,
            file_key,
            ExtraArgs={"ContentType": content_type},
        )
        return file_key


# Singleton instance for dependency injection
storage_service = StorageService()
