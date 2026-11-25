import pytest
from httpx import AsyncClient


async def _create_recording(client: AsyncClient, headers: dict) -> str:
    intent_res = await client.post(
        "/api/v1/recordings/upload-intent",
        json={"title": "Transcript Test Video", "file_size_bytes": 1000, "mime_type": "video/mp4"},
        headers=headers,
    )
    ticket_id = intent_res.json()["data"]["upload_ticket_id"]
    confirm_res = await client.post(
        "/api/v1/recordings/confirm-upload",
        json={"upload_ticket_id": ticket_id, "title": "Transcript Test Video"},
        headers=headers,
    )
    return confirm_res.json()["data"]["id"]


@pytest.mark.asyncio
async def test_add_transcript_segment(async_client: AsyncClient, auth_headers):
    rec_id = await _create_recording(async_client, auth_headers)

    seg_payload = {
        "start_time_ms": 0,
        "end_time_ms": 3500,
        "text": "Welcome to computer science.",
        "sequence_order": 0,
    }
    res = await async_client.post(
        f"/api/v1/recordings/{rec_id}/transcripts",
        json=seg_payload,
        headers=auth_headers,
    )
    assert res.status_code == 201
    data = res.json()["data"]
    assert data["text"] == "Welcome to computer science."
    assert data["start_time_ms"] == 0
    assert data["end_time_ms"] == 3500


@pytest.mark.asyncio
async def test_invalid_timestamps_rejected(async_client: AsyncClient, auth_headers):
    rec_id = await _create_recording(async_client, auth_headers)

    # Invalid: end_time <= start_time
    invalid_payload = {
        "start_time_ms": 5000,
        "end_time_ms": 4000,
        "text": "This should fail validation.",
        "sequence_order": 0,
    }
    res = await async_client.post(
        f"/api/v1/recordings/{rec_id}/transcripts",
        json=invalid_payload,
        headers=auth_headers,
    )
    assert res.status_code == 422


@pytest.mark.asyncio
async def test_batch_save_transcripts(async_client: AsyncClient, auth_headers):
    rec_id = await _create_recording(async_client, auth_headers)

    batch_payload = {
        "segments": [
            {"start_time_ms": 0, "end_time_ms": 3000, "text": "Segment 1", "sequence_order": 0},
            {"start_time_ms": 3001, "end_time_ms": 7000, "text": "Segment 2", "sequence_order": 1},
        ]
    }
    res = await async_client.put(
        f"/api/v1/recordings/{rec_id}/transcripts",
        json=batch_payload,
        headers=auth_headers,
    )
    assert res.status_code == 200
    segments = res.json()["data"]
    assert len(segments) == 2
    assert segments[0]["text"] == "Segment 1"
    assert segments[1]["text"] == "Segment 2"
