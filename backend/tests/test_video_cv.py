import os
import tempfile
import cv2
import numpy as np
import pytest
from httpx import AsyncClient

from app.services.video_cv_service import video_cv_service


def _create_synthetic_signing_video(
    output_path: str,
    fps: float = 15.0,
    width: int = 320,
    height: int = 240,
) -> str:
    """Generate a synthetic MP4 video with static pause -> active motion -> static pause.

    Timeline (~5 seconds total at 15 FPS = 75 frames):
    - Frames 0..14   (0.0s - 1.0s): Static background (resting hands)
    - Frames 15..52  (1.0s - 3.5s): Moving white hand-like block sweeping across frame
    - Frames 53..74  (3.5s - 5.0s): Static background (resting hands)
    """
    fourcc = cv2.VideoWriter_fourcc(*"mp4v")
    writer = cv2.VideoWriter(output_path, fourcc, fps, (width, height))
    assert writer.isOpened(), "OpenCV VideoWriter failed to open synthetic MP4"

    for i in range(75):
        frame = np.zeros((height, width, 3), dtype=np.uint8)
        frame[:, :] = (30, 30, 40)  # Dark gray background

        if 15 <= i <= 52:
            # Draw moving hand/arm rectangle oscillating horizontally across the frame
            x = int(30 + ((i - 15) * 6) % (width - 120))
            y = int(height // 2 - 40 + (15 if i % 2 == 0 else -15))
            cv2.rectangle(frame, (x, y), (x + 85, y + 85), (240, 240, 255), -1)

        writer.write(frame)

    writer.release()
    return output_path


def test_opencv_extract_metadata_and_thumbnail():
    with tempfile.TemporaryDirectory() as tmpdir:
        video_path = os.path.join(tmpdir, "sample.mp4")
        thumb_path = os.path.join(tmpdir, "thumb.jpg")
        _create_synthetic_signing_video(video_path, fps=15.0, width=320, height=240)

        meta = video_cv_service.extract_metadata(video_path)
        assert meta.width == 320
        assert meta.height == 240
        assert meta.fps == pytest.approx(15.0, abs=1.0)
        assert meta.frame_count == 75
        assert meta.duration_seconds == pytest.approx(5.0, abs=0.3)

        written_thumb = video_cv_service.generate_thumbnail(video_path, thumb_path, timestamp_sec=2.0)
        assert os.path.exists(written_thumb)
        assert os.path.getsize(written_thumb) > 0

        # Verify written JPEG decodes cleanly
        img = cv2.imread(written_thumb)
        assert img is not None
        assert img.shape[1] == 320


def test_opencv_detect_signing_segments():
    with tempfile.TemporaryDirectory() as tmpdir:
        video_path = os.path.join(tmpdir, "motion.mp4")
        _create_synthetic_signing_video(video_path, fps=15.0)

        segments = video_cv_service.detect_signing_segments(
            video_path,
            sample_rate_fps=5,
            min_motion_ratio=0.015,
            min_segment_ms=1000,
        )
        assert len(segments) >= 1
        first = segments[0]
        assert first.start_time_ms < first.end_time_ms
        # Motion happens between ~1000ms and ~3500ms
        assert first.start_time_ms >= 500
        assert first.end_time_ms <= 4500
        assert first.motion_intensity > 0.015


@pytest.mark.asyncio
async def test_trigger_opencv_analysis_endpoint(
    async_client: AsyncClient, auth_headers, monkeypatch
):
    # 1. Create a recording via two-phase upload
    intent_res = await async_client.post(
        "/api/v1/recordings/upload-intent",
        json={"title": "ASL Lecture Video", "file_size_bytes": 4096, "mime_type": "video/mp4"},
        headers=auth_headers,
    )
    ticket_id = intent_res.json()["data"]["upload_ticket_id"]
    confirm_res = await async_client.post(
        "/api/v1/recordings/confirm-upload",
        json={"upload_ticket_id": ticket_id, "title": "ASL Lecture Video"},
        headers=auth_headers,
    )
    rec_id = confirm_res.json()["data"]["id"]

    # 2. Mock Celery `.delay()` so test does not require a running Redis broker
    class DummyTask:
        id = "mock-cv-task-001"

    from app.api.v1.endpoints import cv_processing

    monkeypatch.setattr(
        cv_processing.analyze_recording_task,
        "delay",
        lambda *args, **kwargs: DummyTask(),
    )

    # 3. Trigger OpenCV analysis endpoint
    res = await async_client.post(
        f"/api/v1/recordings/{rec_id}/analyze",
        headers=auth_headers,
    )
    assert res.status_code == 202
    body = res.json()
    assert body["success"] is True
    assert body["data"]["task_id"] == "mock-cv-task-001"
    assert body["data"]["status"] == "queued"
