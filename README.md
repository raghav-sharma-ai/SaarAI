# SignNotes AI (Version 0.1)

A mobile-first accessibility study companion for Deaf and hard-of-hearing university students.

> **Version 0.1 Notice:** In strict accordance with the Version 0.1 specification, automated sign-language translation, MediaPipe, OpenCV, and live video ML are excluded. Version 0.1 focuses on manual transcript entry/correction and AI-powered study note synthesis (Summary, Key Points, Definitions, Important Dates, Action Items, Flashcards).

---

## 🏗️ Architecture & Tech Stack

- **Web Application (`/web`):** React 19, Vite, TypeScript, Tailwind CSS v4, WCAG 2.1 AAA high-contrast theming (Light / Dark / Yellow-on-Black), dynamic text scaling, full landing page + interactive workspace (supports both FastAPI backend and instant Demo Mode).
- **Mobile Client (`/mobile`):** React Native with Expo SDK 52, TypeScript, Dynamic Type accessibility scaling, and WCAG 2.1 AAA high-contrast theming.
- **Backend API:** Python 3.12, FastAPI, SQLAlchemy 2.0 (async), Pydantic v2.
- **Database:** PostgreSQL 16 with UUID primary keys and Alembic migrations.
- **Asynchronous Processing:** Celery 5.4 + Redis 7.
- **Computer Vision (OpenCV):** `opencv-python-headless` + `numpy` inside Celery workers for video metadata extraction, thumbnail generation, and motion-based active signing segment detection (`POST /api/v1/recordings/{id}/analyze`).
- **Cloud Storage:** S3-compatible object storage (AWS S3 / MinIO) with two-phase presigned upload tickets (up to 500 MB).
- **Authentication:** Dual-token JWT (15-min access token + 30-day rotating refresh token).
- **AI Synthesis:** Google Gemini 2.5 Flash via official `google-genai` SDK with strict JSON schema enforcement.

---

## 📂 Project Structure

```
signnotes-ai/
├── backend/                # FastAPI application, Celery workers, Alembic, and tests
│   ├── app/
│   │   ├── api/            # API endpoints & dependency injection
│   │   ├── core/           # Security, config, database, Celery configuration
│   │   ├── models/         # SQLAlchemy 2.0 models (6 tables)
│   │   ├── schemas/        # Pydantic v2 schemas
│   │   ├── services/       # Pure business logic services
│   │   └── workers/        # Celery background tasks
│   ├── alembic/            # Database migrations
│   └── tests/              # Pytest unit & integration test suite
├── mobile/                 # React Native / Expo application
│   ├── src/
│   │   ├── api/            # Axios HTTP client with auto-refresh interceptor
│   │   ├── components/     # High-contrast accessible UI primitives & cards
│   │   ├── context/        # AuthContext and AccessibilityContext
│   │   ├── hooks/          # React hooks (video upload, transcripts, notes)
│   │   ├── navigation/     # React Navigation stacks & bottom tabs
│   │   ├── screens/        # Login, Signup, Recordings, Transcript, Notes, Flashcards, Search
│   │   └── styles/         # WCAG AAA themes (Standard, Dark, Yellow-on-Black)
│   └── __tests__/          # Mobile unit & component tests
├── docker-compose.yml      # Local dev stack (Postgres, Redis, MinIO, Backend, Worker)
└── ml/                     # Architecture boundary placeholder for post-v0.1 models
```

---

## 🚀 Quickstart (Local Development)

### 1. Start Infrastructure via Docker Compose

```bash
docker compose up -d
```
This spins up:
- PostgreSQL on `localhost:5432`
- Redis on `localhost:6379`
- MinIO (S3) on `localhost:9000` (Console on `localhost:9001`)

### 2. Backend Setup & Migrations

```bash
cd backend
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt

# Run migrations
alembic upgrade head

# Start API server
uvicorn app.main:app --reload --port 8000

# Start Celery worker in another terminal
celery -A app.core.celery_app.celery_app worker --loglevel=info
```

### 3. Run Backend Test Suite

```bash
pytest -v
```

### 4. Start Web Application

```bash
cd web
npm install
npm run dev
```
Open `http://localhost:5173` — click **Try Interactive Demo** to explore immediately, or connect to your local FastAPI server at `http://localhost:8000/api/v1`.

### 5. Start Mobile App (Expo)

```bash
cd mobile
npm install
npm start
```
Use the Expo Go app on your phone or launch in the iOS/Android simulator.
