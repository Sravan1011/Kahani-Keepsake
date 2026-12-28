"use client";

import { useEffect, useRef, useState } from "react";
import { LoaderCircle, Pause, Play, Volume2 } from "lucide-react";

import { Button } from "@/components/ui/button";

const apiBaseUrl = process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:8000";

type NarrationResponse = { audio_b64: string; codec?: string };

function decodeAudio(base64: string, codec: string) {
  const bytes = Uint8Array.from(atob(base64), (character) => character.charCodeAt(0));
  return URL.createObjectURL(new Blob([bytes], { type: `audio/${codec}` }));
}

function getErrorMessage(body: unknown) {
  if (typeof body === "object" && body && "detail" in body && typeof body.detail === "string") return body.detail;
  return "We could not create narration right now. Please try again.";
}

export function NarrationPlayer({ text, languageCode = "en-IN" }: { text: string; languageCode?: string }) {
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const audioRef = useRef<HTMLAudioElement>(null);

  useEffect(() => () => {
    if (audioUrl) URL.revokeObjectURL(audioUrl);
  }, [audioUrl]);

  async function playNarration() {
    if (audioUrl && audioRef.current) {
      if (audioRef.current.paused) await audioRef.current.play();
      else audioRef.current.pause();
      return;
    }

    setIsGenerating(true);
    setError(null);
    try {
      const response = await fetch(`${apiBaseUrl}/api/v1/ai/narrations`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text, language_code: languageCode }),
      });
      const body: unknown = await response.json();
      if (!response.ok) throw new Error(getErrorMessage(body));
      if (typeof body !== "object" || !body || !("audio_b64" in body) || typeof body.audio_b64 !== "string") {
        throw new Error("The narration response was incomplete. Please try again.");
      }
      const codec = "codec" in body && typeof body.codec === "string" ? body.codec : "wav";
      setAudioUrl(decodeAudio(body.audio_b64, codec));
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "We could not create narration right now. Please try again.");
    } finally {
      setIsGenerating(false);
    }
  }

  useEffect(() => {
    if (audioUrl && audioRef.current) {
      void audioRef.current.play().catch(() => undefined);
    }
  }, [audioUrl]);

  return (
    <div className="mt-8">
      <Button onClick={() => void playNarration()} disabled={isGenerating} className="h-11 rounded-full bg-[#fff8ed] px-5 text-[#80492f] hover:bg-white">
        {isGenerating ? <LoaderCircle className="size-4 animate-spin" /> : isPlaying ? <Pause className="size-4 fill-current" /> : <Play className="size-4 fill-current" />}
        {isGenerating ? "Creating narration…" : isPlaying ? "Pause narration" : audioUrl ? "Play narration" : "Listen to this story"}
      </Button>
      {audioUrl && <audio ref={audioRef} src={audioUrl} controls className="mt-4 w-full" onPlay={() => setIsPlaying(true)} onPause={() => setIsPlaying(false)} onEnded={() => setIsPlaying(false)}>Your browser cannot play this audio.</audio>}
      {error && <p role="alert" className="mt-3 text-sm leading-6 text-[#ffe2d7]">{error}</p>}
      {!audioUrl && !error && <p className="mt-3 flex items-center gap-1.5 text-sm text-[#fff4e4]/75"><Volume2 className="size-4" /> Generate a spoken version of this chapter.</p>}
    </div>
  );
}
