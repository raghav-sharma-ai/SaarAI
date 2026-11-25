import asyncio
import uuid
from typing import AsyncGenerator, Dict
import pytest
from httpx import ASGITransport, AsyncClient
from sqlalchemy.ext.asyncio import (
    AsyncSession,
    async_sessionmaker,
    create_async_engine,
)

from app.api.deps import get_db
from app.core.database import Base
from app.core.security import create_access_token, get_password_hash
from app.main import app
from app.models.user import User
from app.services.storage_service import storage_service

# Use in-memory SQLite for fast, self-contained unit/integration tests
TEST_DB_URL = "sqlite+aiosqlite:///:memory:"

test_engine = create_async_engine(
    TEST_DB_URL,
    echo=False,
    future=True,
)

TestSessionLocal = async_sessionmaker(
    bind=test_engine,
    class_=AsyncSession,
    expire_on_commit=False,
    autoflush=False,
)


@pytest.fixture(autouse=True)
async def setup_test_db():
    """Create all tables before each test, drop them after, and close aiosqlite worker threads."""
    async with test_engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
    yield
    async with test_engine.begin() as conn:
        await conn.run_sync(Base.metadata.drop_all)
    await test_engine.dispose()


async def override_get_db() -> AsyncGenerator[AsyncSession, None]:
    async with TestSessionLocal() as session:
        yield session


app.dependency_overrides[get_db] = override_get_db


@pytest.fixture
async def async_client() -> AsyncGenerator[AsyncClient, None]:
    """Test client bound to FastAPI application."""
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://testserver") as client:
        yield client


@pytest.fixture
async def test_user() -> User:
    """Primary test user."""
    async with TestSessionLocal() as session:
        user = User(
            id=uuid.uuid4(),
            email="student1@gallaudet.edu",
            hashed_password=get_password_hash("TestPass123!"),
            full_name="Jordan Student",
            is_active=True,
        )
        session.add(user)
        await session.commit()
        await session.refresh(user)
        return user


@pytest.fixture
def auth_headers(test_user: User) -> Dict[str, str]:
    """Authorization header with valid access token for primary test user."""
    token = create_access_token(subject=str(test_user.id))
    return {"Authorization": f"Bearer {token}"}


@pytest.fixture
async def other_user() -> User:
    """Secondary test user for validating multi-tenant isolation."""
    async with TestSessionLocal() as session:
        user = User(
            id=uuid.uuid4(),
            email="student2@rit.edu",
            hashed_password=get_password_hash("OtherPass123!"),
            full_name="Taylor Student",
            is_active=True,
        )
        session.add(user)
        await session.commit()
        await session.refresh(user)
        return user


@pytest.fixture
def other_auth_headers(other_user: User) -> Dict[str, str]:
    """Authorization header for secondary user."""
    token = create_access_token(subject=str(other_user.id))
    return {"Authorization": f"Bearer {token}"}


@pytest.fixture(autouse=True)
def mock_s3_storage(monkeypatch):
    """Mock external S3 calls so tests run cleanly offline."""
    monkeypatch.setattr(
        storage_service,
        "generate_presigned_upload_url",
        lambda file_key, content_type, **kwargs: f"https://mock-s3.local/{file_key}?upload=true",
    )
    monkeypatch.setattr(
        storage_service,
        "generate_presigned_playback_url",
        lambda file_key, **kwargs: f"https://mock-s3.local/{file_key}?playback=true",
    )
    monkeypatch.setattr(
        storage_service,
        "verify_object_exists",
        lambda file_key: {"content_length": 1048576, "content_type": "video/mp4", "etag": "mock-etag"},
    )
    monkeypatch.setattr(
        storage_service,
        "delete_object",
        lambda file_key: True,
    )


@pytest.fixture(autouse=True)
def mock_celery_and_worker_db(monkeypatch):
    """Prevent offline tests from hanging on Redis or connecting to production Postgres."""
    from app.workers.tasks import cleanup_storage, generate_notes, process_video_cv

    class _DummyAsyncResult:
        def __init__(self, task_id: str = "test-task-id"):
            self.id = task_id

    monkeypatch.setattr(generate_notes, "async_session_factory", TestSessionLocal)
    monkeypatch.setattr(
        generate_notes.generate_notes_task,
        "delay",
        lambda *args, **kwargs: _DummyAsyncResult("mock-notes-task"),
    )
    monkeypatch.setattr(
        cleanup_storage.delete_s3_file_task,
        "delay",
        lambda *args, **kwargs: _DummyAsyncResult("mock-cleanup-task"),
    )
    monkeypatch.setattr(
        process_video_cv.analyze_recording_task,
        "delay",
        lambda *args, **kwargs: _DummyAsyncResult("mock-cv-task"),
    )
