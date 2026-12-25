from fastapi import APIRouter, Depends, File, HTTPException, Query, UploadFile, status
from starlette.concurrency import run_in_threadpool

from app.core.config import Settings, get_settings
from app.schemas.ai import NarrationRequest, NarrationResponse, StoryDraft, StoryGenerationRequest, TranscriptionResponse
from app.services.sarvam import SarvamConfigurationError, SarvamService, SarvamServiceError

router = APIRouter(prefix="/ai", tags=["ai"])


def get_sarvam_service(settings: Settings = Depends(get_settings)) -> SarvamService:
    try:
        return SarvamService.from_settings(settings)
    except SarvamConfigurationError as exc:
        raise HTTPException(status_code=status.HTTP_503_SERVICE_UNAVAILABLE, detail=str(exc)) from exc


@router.post("/transcriptions", response_model=TranscriptionResponse)
async def transcribe_audio(
    file: UploadFile = File(...),
    language_code: str = Query(default="unknown"),
    mode: str = Query(default="transcribe", pattern="^(transcribe|translate|verbatim|translit|codemix)$"),
    keyterms: list[str] | None = Query(default=None),
    service: SarvamService = Depends(get_sarvam_service),
) -> TranscriptionResponse:
    try:
        return await run_in_threadpool(
            service.transcribe,
            file.file,
            language_code=language_code,
            mode=mode,
            keyterms=keyterms,
        )
    except SarvamServiceError as exc:
        raise HTTPException(status_code=status.HTTP_502_BAD_GATEWAY, detail=str(exc)) from exc
    finally:
        await file.close()


@router.post("/chapters", response_model=StoryDraft)
async def generate_chapter(
    request: StoryGenerationRequest,
    service: SarvamService = Depends(get_sarvam_service),
) -> StoryDraft:
    try:
        return await run_in_threadpool(service.generate_story, request)
    except SarvamServiceError as exc:
        raise HTTPException(status_code=status.HTTP_502_BAD_GATEWAY, detail=str(exc)) from exc


@router.post("/narrations", response_model=NarrationResponse)
async def generate_narration(
    request: NarrationRequest,
    service: SarvamService = Depends(get_sarvam_service),
) -> NarrationResponse:
    try:
        return await run_in_threadpool(
            service.narrate,
            text=request.text,
            language_code=request.language_code,
            speaker=request.speaker,
        )
    except SarvamServiceError as exc:
        raise HTTPException(status_code=status.HTTP_502_BAD_GATEWAY, detail=str(exc)) from exc
