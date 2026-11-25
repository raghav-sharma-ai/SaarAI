import pytest
from httpx import AsyncClient
from app.workers.tasks.generate_notes import _async_generate_notes


@pytest.mark.asyncio
async def test_export_note_markdown_and_pdf(
    async_client: AsyncClient, auth_headers, test_user
):
    # 1. Create recording & transcript
    intent_res = await async_client.post(
        "/api/v1/recordings/upload-intent",
        json={"title": "Algorithms 101", "file_size_bytes": 1000, "mime_type": "video/mp4"},
        headers=auth_headers,
    )
    ticket_id = intent_res.json()["data"]["upload_ticket_id"]
    confirm_res = await async_client.post(
        "/api/v1/recordings/confirm-upload",
        json={"upload_ticket_id": ticket_id, "title": "Algorithms 101"},
        headers=auth_headers,
    )
    rec_id = confirm_res.json()["data"]["id"]

    await async_client.put(
        f"/api/v1/recordings/{rec_id}/transcripts",
        json={
            "segments": [
                {
                    "start_time_ms": 0,
                    "end_time_ms": 4000,
                    "text": "Merge sort divides the array in half recursively.",
                    "sequence_order": 0,
                }
            ]
        },
        headers=auth_headers,
    )

    # 2. Generate note
    await _async_generate_notes(rec_id, str(test_user.id))

    note_res = await async_client.get(f"/api/v1/recordings/{rec_id}/notes", headers=auth_headers)
    note_id = note_res.json()["data"]["id"]

    # 3. Export as Markdown
    md_res = await async_client.get(
        f"/api/v1/notes/{note_id}/export?format=markdown",
        headers=auth_headers,
    )
    assert md_res.status_code == 200
    assert "text/markdown" in md_res.headers.get("content-type", "")
    assert "# Algorithms 101" in md_res.text
    assert "## 📌 Executive Summary" in md_res.text

    # 4. Export as PDF
    pdf_res = await async_client.get(
        f"/api/v1/notes/{note_id}/export?format=pdf",
        headers=auth_headers,
    )
    assert pdf_res.status_code == 200
    assert "application/pdf" in pdf_res.headers.get("content-type", "")
    assert len(pdf_res.content) > 0
