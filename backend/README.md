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

## Sarvam integration boundary

The next integration point is a provider adapter at `app/services/sarvam.py`, called by
future transcription, story-generation, and narration jobs. It requires `SARVAM_API_KEY`
only when those real provider calls are implemented. Never expose this key to Next.js.
