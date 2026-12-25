from uuid import UUID

from pydantic import Field

from app.schemas.common import IdentifiedModel


class KeepsakeCreate(IdentifiedModel):
    title: str = Field(min_length=1, max_length=160)
    subject_name: str = Field(min_length=1, max_length=120)
    relationship: str = Field(min_length=1, max_length=80)
    default_language: str = Field(default="en-IN", min_length=2, max_length=20)
    family_id: UUID | None = None


class Keepsake(KeepsakeCreate):
    cover_image_url: str | None = None
