import pytest
from httpx import AsyncClient


@pytest.mark.asyncio
async def test_upload_intent_and_confirm_lifecycle(async_client: AsyncClient, auth_headers):
    # Step 1: Request upload ticket
    intent_payload = {
        "title": "Bio 101 Lecture",
        "file_size_bytes": 50000000,  # 50 MB
        "mime_type": "video/mp4",
    }
    intent_res = await async_client.post(
        "/api/v1/recordings/upload-intent",
        json=intent_payload,
        headers=auth_headers,
    )
    assert intent_res.status_code == 200
    intent_body = intent_res.json()["data"]
    ticket_id = intent_body["upload_ticket_id"]
    assert "presigned_upload_url" in intent_body
    assert "recordings/" in intent_body["file_key"]

    # Step 2: Confirm upload (simulating S3 PUT complete)
    confirm_payload = {
        "upload_ticket_id": ticket_id,
        "title": "Bio 101 Lecture",
    }
    confirm_res = await async_client.post(
        "/api/v1/recordings/confirm-upload",
        json=confirm_payload,
        headers=auth_headers,
    )
    assert confirm_res.status_code == 201
    recording = confirm_res.json()["data"]
    assert recording["title"] == "Bio 101 Lecture"
    assert recording["status"] == "ready"
    assert "presigned_playback_url" in recording


@pytest.mark.asyncio
async def test_upload_exceeding_max_size_rejected(async_client: AsyncClient, auth_headers):
    # Attempt 501 MB upload (limit is 500 MB)
    intent_payload = {
        "title": "Huge Video",
        "file_size_bytes": 501 * 1024 * 1024,
        "mime_type": "video/mp4",
    }
    res = await async_client.post(
        "/api/v1/recordings/upload-intent",
        json=intent_payload,
        headers=auth_headers,
    )
    assert res.status_code == 422


@pytest.mark.asyncio
async def test_multi_tenant_isolation(
    async_client: AsyncClient, auth_headers, other_auth_headers
):
    # User 1 creates recording
    intent_res = await async_client.post(
        "/api/v1/recordings/upload-intent",
        json={"title": "User1 Private Recording", "file_size_bytes": 1000, "mime_type": "video/mp4"},
        headers=auth_headers,
    )
    ticket_id = intent_res.json()["data"]["upload_ticket_id"]
    confirm_res = await async_client.post(
        "/api/v1/recordings/confirm-upload",
        json={"upload_ticket_id": ticket_id, "title": "User1 Private Recording"},
        headers=auth_headers,
    )
    recording_id = confirm_res.json()["data"]["id"]

    # User 2 tries to access User 1's recording
    u2_res = await async_client.get(
        f"/api/v1/recordings/{recording_id}",
        headers=other_auth_headers,
    )
    assert u2_res.status_code == 404

    # User 2 tries to delete User 1's recording
    del_res = await async_client.delete(
        f"/api/v1/recordings/{recording_id}",
        headers=other_auth_headers,
    )
    assert del_res.status_code == 404


@pytest.mark.asyncio
async def test_delete_recording_success(async_client: AsyncClient, auth_headers):
    # Create recording
    intent_res = await async_client.post(
        "/api/v1/recordings/upload-intent",
        json={"title": "To Be Deleted", "file_size_bytes": 1000, "mime_type": "video/mp4"},
        headers=auth_headers,
    )
    ticket_id = intent_res.json()["data"]["upload_ticket_id"]
    confirm_res = await async_client.post(
        "/api/v1/recordings/confirm-upload",
        json={"upload_ticket_id": ticket_id, "title": "To Be Deleted"},
        headers=auth_headers,
    )
    rec_id = confirm_res.json()["data"]["id"]

    # Delete
    del_res = await async_client.delete(f"/api/v1/recordings/{rec_id}", headers=auth_headers)
    assert del_res.status_code == 200
    assert del_res.json()["data"]["deleted"] is True

    # Verify 404 on subsequent get
    get_res = await async_client.get(f"/api/v1/recordings/{rec_id}", headers=auth_headers)
    assert get_res.status_code == 404
