from enum import StrEnum
from uuid import UUID

from pydantic import Field, HttpUrl

from app.schemas.common import IdentifiedModel


class MemoryStatus(StrEnum):
    UPLOADED = "uploaded"
    TRANSCRIBING = "transcribing"
    NEEDS_REVIEW = "needs_review"
    APPROVED = "approved"
    FAILED = "failed"


class MemoryCreate(IdentifiedModel):
    keepsake_id: UUID
    storyteller_name: str = Field(min_length=1, max_length=120)
    storyteller_language: str = Field(min_length=2, max_length=20)
    audio_url: HttpUrl
    consent_recorded: bool = False


class Memory(MemoryCreate):
    duration_seconds: int | None = Field(default=None, ge=0)
    transcript_raw: str | None = None
    transcript_reviewed: str | None = None
    status: MemoryStatus = MemoryStatus.UPLOADED
