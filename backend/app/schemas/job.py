from enum import StrEnum
from uuid import UUID

from pydantic import Field

from app.schemas.common import IdentifiedModel


class JobKind(StrEnum):
    TRANSCRIBE = "transcribe"
    GENERATE_CHAPTER = "generate_chapter"
    TRANSLATE_CHAPTER = "translate_chapter"
    NARRATE_CHAPTER = "narrate_chapter"


class JobStatus(StrEnum):
    QUEUED = "queued"
    RUNNING = "running"
    COMPLETED = "completed"
    FAILED = "failed"


class Job(IdentifiedModel):
    kind: JobKind
    status: JobStatus = JobStatus.QUEUED
    entity_id: UUID
    error_message: str | None = Field(default=None, max_length=1000)
