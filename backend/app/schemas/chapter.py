from enum import StrEnum
from uuid import UUID

from pydantic import Field, HttpUrl

from app.schemas.common import IdentifiedModel


class ChapterStatus(StrEnum):
    GENERATING = "generating"
    READY = "ready"
    FAILED = "failed"


class TimelineEvent(IdentifiedModel):
    label: str = Field(min_length=1, max_length=180)
    year: int | None = Field(default=None, ge=1800, le=2200)


class MemoryQuestion(IdentifiedModel):
    question: str = Field(min_length=1, max_length=500)
    answer_hint: str | None = Field(default=None, max_length=500)


class Chapter(IdentifiedModel):
    memory_id: UUID
    title: str = Field(min_length=1, max_length=180)
    synopsis: str | None = Field(default=None, max_length=600)
    body_original: str | None = None
    body_translated: str | None = None
    translated_language: str | None = Field(default=None, max_length=20)
    narration_url: HttpUrl | None = None
    timeline_events: list[TimelineEvent] = Field(default_factory=list)
    memory_questions: list[MemoryQuestion] = Field(default_factory=list)
    status: ChapterStatus = ChapterStatus.GENERATING
