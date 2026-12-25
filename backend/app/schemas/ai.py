from typing import Literal

from pydantic import BaseModel, ConfigDict, Field


class TranscriptionResponse(BaseModel):
    transcript: str
    language_code: str | None = None
    language_probability: float | None = Field(default=None, ge=0, le=1)
    request_id: str | None = None


class StoryGenerationRequest(BaseModel):
    transcript: str = Field(min_length=1, max_length=40_000)
    storyteller_name: str = Field(min_length=1, max_length=120)
    source_language: str = Field(default="unknown", min_length=2, max_length=20)
    target_language: str = Field(default="en-IN", min_length=2, max_length=20)
    audience: Literal["child", "teen", "adult"] = "child"
    tone: Literal["warm", "playful", "reflective"] = "warm"


class StoryDraft(BaseModel):
    model_config = ConfigDict(extra="forbid")

    title: str = Field(min_length=1, max_length=180)
    synopsis: str = Field(min_length=1, max_length=600)
    chapter_body: str = Field(min_length=1)
    key_people: list[str] = Field(default_factory=list, max_length=20)
    key_places: list[str] = Field(default_factory=list, max_length=20)
    memory_questions: list[str] = Field(default_factory=list, max_length=5)
    uncertainties: list[str] = Field(default_factory=list, max_length=10)


class NarrationRequest(BaseModel):
    text: str = Field(min_length=1, max_length=2_500)
    language_code: str = Field(default="en-IN", min_length=2, max_length=20)
    speaker: str = Field(default="shubh_enhi_ads", min_length=1, max_length=100)


class NarrationResponse(BaseModel):
    audio_b64: str
    codec: str = "wav"
    request_id: str | None = None
