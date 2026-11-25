import pytest
from httpx import AsyncClient


@pytest.mark.asyncio
async def test_search_transcripts_and_notes(async_client: AsyncClient, auth_headers):
    # 1. Create recording
    intent_res = await async_client.post(
        "/api/v1/recordings/upload-intent",
        json={"title": "Computer Networks", "file_size_bytes": 1000, "mime_type": "video/mp4"},
        headers=auth_headers,
    )
    ticket_id = intent_res.json()["data"]["upload_ticket_id"]
    confirm_res = await async_client.post(
        "/api/v1/recordings/confirm-upload",
        json={"upload_ticket_id": ticket_id, "title": "Computer Networks"},
        headers=auth_headers,
    )
    rec_id = confirm_res.json()["data"]["id"]

    # 2. Add transcript segment with target term 'TCP handshake'
    await async_client.post(
        f"/api/v1/recordings/{rec_id}/transcripts",
        json={
            "start_time_ms": 1000,
            "end_time_ms": 5000,
            "text": "The three-way TCP handshake establishes reliable transmission.",
            "sequence_order": 0,
        },
        headers=auth_headers,
    )

    # 3. Query search endpoint
    search_res = await async_client.get(
        "/api/v1/search?q=handshake",
        headers=auth_headers,
    )
    assert search_res.status_code == 200
    data = search_res.json()["data"]
    assert len(data["transcripts"]) >= 1
    assert "<b>handshake</b>" in data["transcripts"][0]["headline"].lower()


@pytest.mark.asyncio
async def test_search_respects_user_isolation(
    async_client: AsyncClient, auth_headers, other_auth_headers
):
    # User 1 creates recording with secret term
    intent_res = await async_client.post(
        "/api/v1/recordings/upload-intent",
        json={"title": "Confidential Study", "file_size_bytes": 1000, "mime_type": "video/mp4"},
        headers=auth_headers,
    )
    ticket_id = intent_res.json()["data"]["upload_ticket_id"]
    confirm_res = await async_client.post(
        "/api/v1/recordings/confirm-upload",
        json={"upload_ticket_id": ticket_id, "title": "Confidential Study"},
        headers=auth_headers,
    )
    rec_id = confirm_res.json()["data"]["id"]

    await async_client.post(
        f"/api/v1/recordings/{rec_id}/transcripts",
        json={
            "start_time_ms": 0,
            "end_time_ms": 2000,
            "text": "UniqueQuantumCryptogram123",
            "sequence_order": 0,
        },
        headers=auth_headers,
    )

    # User 2 searches for that secret term -> must return 0 results
    search_res = await async_client.get(
        "/api/v1/search?q=UniqueQuantumCryptogram123",
        headers=other_auth_headers,
    )
    assert search_res.status_code == 200
    data = search_res.json()["data"]
    assert len(data["transcripts"]) == 0
    assert len(data["notes"]) == 0
