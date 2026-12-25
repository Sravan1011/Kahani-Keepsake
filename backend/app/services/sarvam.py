"""Sarvam adapter with a narrow, server-only interface for Kahani Keepsake."""

import json
import logging
from typing import BinaryIO

from sarvamai import SarvamAI

from app.core.config import Settings
from app.schemas.ai import NarrationResponse, StoryDraft, StoryGenerationRequest, TranscriptionResponse

logger = logging.getLogger(__name__)


class SarvamConfigurationError(RuntimeError):
    """Raised when this service was started without a usable Sarvam key."""


class SarvamServiceError(RuntimeError):
    """A safe-to-return wrapper around an upstream Sarvam failure."""


class SarvamService:
    """Synchronous SDK adapter; call it through a threadpool from FastAPI routes."""

    def __init__(self, api_key: str) -> None:
        self._client = SarvamAI(api_subscription_key=api_key)

    @classmethod
    def from_settings(cls, settings: Settings) -> "SarvamService":
        if settings.sarvam_api_key is None:
            raise SarvamConfigurationError("Sarvam is not configured on this server.")

        api_key = settings.sarvam_api_key.get_secret_value().strip()
        if not api_key:
            raise SarvamConfigurationError("Sarvam is not configured on this server.")
        return cls(api_key)

    def transcribe(
        self,
        audio_file: BinaryIO,
        *,
        language_code: str = "unknown",
        mode: str = "transcribe",
        keyterms: list[str] | None = None,
    ) -> TranscriptionResponse:
        try:
            response = self._client.speech_to_text.transcribe(
                file=audio_file,
                model="saaras:v4",
                mode=mode,
                language_code=language_code,
                keyterms=keyterms or None,
            )
            return TranscriptionResponse(
                transcript=response.transcript,
                language_code=getattr(response, "language_code", None),
                language_probability=getattr(response, "language_probability", None),
                request_id=getattr(response, "request_id", None),
            )
        except Exception as exc:  # SDK errors differ by endpoint/version.
            logger.warning("Sarvam transcription failed: %s", type(exc).__name__)
            raise SarvamServiceError("The audio could not be transcribed right now.") from exc

    def generate_story(self, request: StoryGenerationRequest) -> StoryDraft:
        response_format = {
            "type": "json_schema",
            "json_schema": {
                "name": "kahani_story_draft",
                "strict": True,
                "schema": StoryDraft.model_json_schema(),
            },
        }
        system_prompt = (
            "You are a careful oral-history editor. Create a faithful family-story chapter "
            "from only the reviewed transcript. Do not invent facts, dates, people, places, "
            "or dialogue. Omit uncertain details and list them under uncertainties. Preserve "
            "cultural references and write in the requested target language."
        )
        user_prompt = (
            f"Storyteller: {request.storyteller_name}\n"
            f"Source language: {request.source_language}\n"
            f"Target language: {request.target_language}\n"
            f"Audience: {request.audience}\nTone: {request.tone}\n\n"
            f"Reviewed transcript:\n{request.transcript}"
        )
        try:
            response = self._client.chat.completions_v2(
                model="sarvam-105b",
                messages=[
                    {"role": "system", "content": system_prompt},
                    {"role": "user", "content": user_prompt},
                ],
                response_format=response_format,
            )
            content = response.choices[0].message.content
            return StoryDraft.model_validate(json.loads(content))
        except Exception as exc:
            logger.warning("Sarvam story generation failed: %s", type(exc).__name__)
            raise SarvamServiceError("The story could not be generated right now.") from exc

    def narrate(self, *, text: str, language_code: str, speaker: str) -> NarrationResponse:
        try:
            response = self._client.text_to_speech.convert(
                text=text,
                language_code=language_code,
                model="bulbul:v4-flash",
                speaker=speaker,
                output_audio_codec="wav",
            )
            audios = getattr(response, "audios", [])
            if not audios:
                raise SarvamServiceError("Sarvam returned no narration audio.")
            return NarrationResponse(
                audio_b64=audios[0],
                request_id=getattr(response, "request_id", None),
            )
        except SarvamServiceError:
            raise
        except Exception as exc:
            logger.warning("Sarvam narration failed: %s", type(exc).__name__)
            raise SarvamServiceError("The narration could not be generated right now.") from exc
