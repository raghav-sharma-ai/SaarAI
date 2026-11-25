import pytest
from httpx import AsyncClient


@pytest.mark.asyncio
async def test_signup_success(async_client: AsyncClient):
    payload = {
        "email": "newstudent@gallaudet.edu",
        "password": "SecurePassword123!",
        "full_name": "New Student",
    }
    response = await async_client.post("/api/v1/auth/signup", json=payload)
    assert response.status_code == 201
    body = response.json()
    assert body["success"] is True
    assert body["data"]["user"]["email"] == "newstudent@gallaudet.edu"
    assert "access_token" in body["data"]["tokens"]
    assert "refresh_token" in body["data"]["tokens"]


@pytest.mark.asyncio
async def test_signup_duplicate_email(async_client: AsyncClient, test_user):
    payload = {
        "email": test_user.email,
        "password": "AnotherPassword123!",
        "full_name": "Duplicate User",
    }
    response = await async_client.post("/api/v1/auth/signup", json=payload)
    assert response.status_code == 409
    body = response.json()
    assert body["success"] is False
    assert "already exists" in body["error"]["message"].lower()


@pytest.mark.asyncio
async def test_login_success(async_client: AsyncClient, test_user):
    payload = {
        "email": test_user.email,
        "password": "TestPass123!",
    }
    response = await async_client.post("/api/v1/auth/login", json=payload)
    assert response.status_code == 200
    body = response.json()
    assert body["success"] is True
    assert "access_token" in body["data"]["tokens"]
    assert "refresh_token" in body["data"]["tokens"]


@pytest.mark.asyncio
async def test_login_invalid_password(async_client: AsyncClient, test_user):
    payload = {
        "email": test_user.email,
        "password": "WrongPassword!",
    }
    response = await async_client.post("/api/v1/auth/login", json=payload)
    assert response.status_code == 401
    body = response.json()
    assert body["success"] is False


@pytest.mark.asyncio
async def test_refresh_token_rotation(async_client: AsyncClient, test_user):
    # 1. Login to get a valid refresh token
    login_res = await async_client.post(
        "/api/v1/auth/login",
        json={"email": test_user.email, "password": "TestPass123!"},
    )
    raw_refresh = login_res.json()["data"]["tokens"]["refresh_token"]

    # 2. Refresh tokens
    ref_res = await async_client.post(
        "/api/v1/auth/refresh",
        json={"refresh_token": raw_refresh},
    )
    assert ref_res.status_code == 200
    new_tokens = ref_res.json()["data"]
    assert "access_token" in new_tokens
    assert new_tokens["refresh_token"] != raw_refresh

    # 3. Trying to reuse the old refresh token should fail (token rotation security)
    reuse_res = await async_client.post(
        "/api/v1/auth/refresh",
        json={"refresh_token": raw_refresh},
    )
    assert reuse_res.status_code == 401


@pytest.mark.asyncio
async def test_get_current_user_me(async_client: AsyncClient, test_user, auth_headers):
    response = await async_client.get("/api/v1/auth/me", headers=auth_headers)
    assert response.status_code == 200
    body = response.json()
    assert body["success"] is True
    assert body["data"]["email"] == test_user.email
