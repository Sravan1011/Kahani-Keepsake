# Kahani Keepsake API

The FastAPI foundation for Kahani Keepsake. It contains the versioned API structure,
typed domain schemas, CORS configuration, and a health endpoint. Persistence and AI
providers are intentionally not connected yet.

## Run locally

Use Python 3.11 or newer.

```bash
cd backend
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

The OpenAPI documentation is available at `http://localhost:8000/docs`.

## Current routes

- `GET /health` — process health check
- `GET /api/v1/health` — versioned health check
- `POST /api/v1/ai/transcriptions` — multipart audio to Saaras v4
- `POST /api/v1/ai/chapters` — reviewed transcript to a structured Sarvam 105B story draft
- `POST /api/v1/ai/narrations` — text to Bulbul v4 Flash narration (base64 WAV)

## Sarvam integration boundary

Sarvam is isolated in `app/services/sarvam.py`. Set `SARVAM_API_KEY` in the repository
root `.env` for local development; it is required only by the `/api/v1/ai/*` routes.
Never expose this key to Next.js, commit it, or return it from an endpoint.

The current transcription endpoint uses Saaras REST, appropriate for clips up to 30
seconds. Longer recordings should be routed to Sarvam's Batch API in a later job-worker
implementation.
