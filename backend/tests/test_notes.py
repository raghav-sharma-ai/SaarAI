import pytest
from httpx import AsyncClient
from app.workers.tasks.generate_notes import _async_generate_notes


async def _create_recording_with_transcript(client: AsyncClient, headers: dict) -> str:
    # 1. Recording
    intent_res = await client.post(
        "/api/v1/recordings/upload-intent",
        json={"title": "Cell Biology Lecture", "file_size_bytes": 1000, "mime_type": "video/mp4"},
        headers=headers,
    )
    ticket_id = intent_res.json()["data"]["upload_ticket_id"]
    confirm_res = await client.post(
        "/api/v1/recordings/confirm-upload",
        json={"upload_ticket_id": ticket_id, "title": "Cell Biology Lecture"},
        headers=headers,
    )
    rec_id = confirm_res.json()["data"]["id"]

    # 2. Add transcript segments
    await client.put(
        f"/api/v1/recordings/{rec_id}/transcripts",
        json={
            "segments": [
                {
                    "start_time_ms": 0,
                    "end_time_ms": 4000,
                    "text": "Today we discuss cellular mitosis and chromosomes.",
                    "sequence_order": 0,
                },
                {
                    "start_time_ms": 4001,
                    "end_time_ms": 9000,
                    "text": "Mitosis is the process of nuclear division creating two daughter cells.",
                    "sequence_order": 1,
                },
            ]
        },
        headers=headers,
    )
    return rec_id


@pytest.mark.asyncio
async def test_trigger_notes_fails_on_empty_transcript(async_client: AsyncClient, auth_headers):
    # Create recording without transcript
    intent_res = await async_client.post(
        "/api/v1/recordings/upload-intent",
        json={"title": "Empty Video", "file_size_bytes": 1000, "mime_type": "video/mp4"},
        headers=auth_headers,
    )
    ticket_id = intent_res.json()["data"]["upload_ticket_id"]
    confirm_res = await async_client.post(
        "/api/v1/recordings/confirm-upload",
        json={"upload_ticket_id": ticket_id, "title": "Empty Video"},
        headers=auth_headers,
    )
    rec_id = confirm_res.json()["data"]["id"]

    # Attempt trigger
    res = await async_client.post(
        f"/api/v1/recordings/{rec_id}/notes/generate",
        headers=auth_headers,
    )
    assert res.status_code == 400
    assert "empty" in res.json()["error"]["message"].lower()


@pytest.mark.asyncio
async def test_trigger_notes_and_fetch_output(
    async_client: AsyncClient, auth_headers, test_user
):
    rec_id = await _create_recording_with_transcript(async_client, auth_headers)

    # Trigger generation
    trigger_res = await async_client.post(
        f"/api/v1/recordings/{rec_id}/notes/generate",
        headers=auth_headers,
    )
    assert trigger_res.status_code == 202
    assert "task_id" in trigger_res.json()["data"]

    # Execute synthesis pipeline directly
    await _async_generate_notes(rec_id, str(test_user.id))

    # Fetch notes
    get_res = await async_client.get(
        f"/api/v1/recordings/{rec_id}/notes",
        headers=auth_headers,
    )
    assert get_res.status_code == 200
    note = get_res.json()["data"]
    assert note["status"] == "completed"
    assert len(note["summary"]) > 0
    assert isinstance(note["key_points"], list)
    assert isinstance(note["definitions"], list)
    assert isinstance(note["important_dates"], list)
    assert isinstance(note["action_items"], list)
    assert isinstance(note["flashcards"], list)
    assert len(note["flashcards"]) >= 1
