"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Check, FileAudio, Heart, Lightbulb, LoaderCircle, Mic, Square, Upload, Volume2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { createChapterId, saveChapter } from "@/lib/chapters";

const prompts = [
  "Tell us about the home you grew up in.",
  "What is a small tradition you want the family to remember?",
  "Tell us about a day you will never forget.",
  "Who taught you something that still stays with you?",
];

const languageCodes: Record<string, string> = {
  Tamil: "ta-IN",
  Hindi: "hi-IN",
  Telugu: "te-IN",
  Kannada: "kn-IN",
  Malayalam: "ml-IN",
  Bengali: "bn-IN",
  English: "en-IN",
};

const apiBaseUrl = process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:8000";

function formatDuration(seconds: number) {
  const minutes = Math.floor(seconds / 60);
  return `${minutes}:${(seconds % 60).toString().padStart(2, "0")}`;
}

function getErrorMessage(body: unknown) {
  if (typeof body === "object" && body && "detail" in body && typeof body.detail === "string") {
    return body.detail;
  }
  return "We could not transcribe this recording. Please try again.";
}

export default function CapturePage() {
  const router = useRouter();
  const [storyteller, setStoryteller] = useState("");
  const [language, setLanguage] = useState("Tamil");
  const [prompt, setPrompt] = useState(prompts[0]);
  const [notes, setNotes] = useState("");
  const [isRecording, setIsRecording] = useState(false);
  const [isTranscribing, setIsTranscribing] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [duration, setDuration] = useState(0);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [audioFile, setAudioFile] = useState<File | null>(null);
  const [fileName, setFileName] = useState<string | null>(null);
  const [transcript, setTranscript] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const recorder = useRef<MediaRecorder | null>(null);
  const chunks = useRef<Blob[]>([]);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);
  const fileInput = useRef<HTMLInputElement>(null);

  useEffect(() => () => {
    if (timer.current) clearInterval(timer.current);
    if (audioUrl) URL.revokeObjectURL(audioUrl);
  }, [audioUrl]);

  function clearTimer() {
    if (timer.current) clearInterval(timer.current);
    timer.current = null;
  }

  function setAudioSource(file: File) {
    if (audioUrl) URL.revokeObjectURL(audioUrl);
    setAudioFile(file);
    setAudioUrl(URL.createObjectURL(file));
    setFileName(file.name);
    setTranscript(null);
    setError(null);
  }

  async function startRecording() {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      chunks.current = [];
      mediaRecorder.ondataavailable = (event) => chunks.current.push(event.data);
      mediaRecorder.onstop = () => {
        const mimeType = mediaRecorder.mimeType || "audio/webm";
        const file = new File([new Blob(chunks.current, { type: mimeType })], "family-memory.webm", { type: mimeType });
        setAudioSource(file);
        stream.getTracks().forEach((track) => track.stop());
      };
      recorder.current = mediaRecorder;
      setDuration(0);
      setError(null);
      mediaRecorder.start();
      setIsRecording(true);
      timer.current = setInterval(() => setDuration((value) => value + 1), 1000);
    } catch {
      setError("Microphone access was not available. You can upload an audio recording instead.");
    }
  }

  function stopRecording() {
    recorder.current?.stop();
    setIsRecording(false);
    clearTimer();
  }

  function handleUpload(file?: File) {
    if (!file) return;
    setAudioSource(file);
    setDuration(0);
  }

  function resetCapture() {
    if (audioUrl) URL.revokeObjectURL(audioUrl);
    setAudioFile(null);
    setAudioUrl(null);
    setFileName(null);
    setDuration(0);
    setTranscript(null);
    setError(null);
  }

  async function transcribeMemory() {
    if (!audioFile || !storyteller.trim()) return;

    setIsTranscribing(true);
    setError(null);
    const formData = new FormData();
    formData.append("file", audioFile);

    try {
      const response = await fetch(
        `${apiBaseUrl}/api/v1/ai/transcriptions?language_code=${encodeURIComponent(languageCodes[language])}`,
        { method: "POST", body: formData },
      );
      const body: unknown = await response.json();
      if (!response.ok) throw new Error(getErrorMessage(body));
      if (typeof body !== "object" || !body || !("transcript" in body) || typeof body.transcript !== "string") {
        throw new Error("The transcription response was incomplete. Please try again.");
      }
      setTranscript(body.transcript);
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "We could not transcribe this recording. Please try again.");
    } finally {
      setIsTranscribing(false);
    }
  }

  async function createChapter() {
    const reviewedTranscript = transcript?.trim();
    if (!reviewedTranscript) return;

    setIsGenerating(true);
    setError(null);
    try {
      const response = await fetch(`${apiBaseUrl}/api/v1/ai/chapters`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          transcript: reviewedTranscript,
          storyteller_name: storyteller,
          source_language: languageCodes[language],
          target_language: "en-IN",
          audience: "child",
          tone: "warm",
        }),
      });
      const body: unknown = await response.json();
      if (!response.ok) throw new Error(getErrorMessage(body));
      if (
        typeof body !== "object" || !body ||
        !("title" in body) || !("synopsis" in body) || !("chapter_body" in body) ||
        typeof body.title !== "string" || typeof body.synopsis !== "string" || typeof body.chapter_body !== "string"
      ) {
        throw new Error("The chapter response was incomplete. Please try again.");
      }

      const chapter = {
        id: createChapterId(),
        title: body.title,
        synopsis: body.synopsis,
        chapterBody: body.chapter_body,
        storytellerName: storyteller,
        sourceLanguage: language,
        createdAt: new Date().toISOString(),
        keyPeople: "key_people" in body && Array.isArray(body.key_people) ? body.key_people.filter((value): value is string => typeof value === "string") : [],
        keyPlaces: "key_places" in body && Array.isArray(body.key_places) ? body.key_places.filter((value): value is string => typeof value === "string") : [],
        memoryQuestions: "memory_questions" in body && Array.isArray(body.memory_questions) ? body.memory_questions.filter((value): value is string => typeof value === "string") : [],
        uncertainties: "uncertainties" in body && Array.isArray(body.uncertainties) ? body.uncertainties.filter((value): value is string => typeof value === "string") : [],
      };
      saveChapter(chapter);
      router.push(`/chapters/${chapter.id}`);
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "We could not create this chapter. Please try again.");
    } finally {
      setIsGenerating(false);
    }
  }

  if (transcript !== null) {
    return (
      <main className="min-h-screen bg-[#f8f4ed] text-[#242017]">
        <div className="mx-auto max-w-3xl px-6 py-5 sm:px-10 lg:px-12">
          <header className="flex items-center justify-between border-b border-[#dfd2bd] pb-5">
            <button type="button" onClick={() => setTranscript(null)} className="flex items-center gap-2 text-sm font-medium text-[#506250] hover:text-[#2e4a3f]"><ArrowLeft className="size-4" /> Back to recording</button>
            <div className="flex items-center gap-2 text-sm font-semibold tracking-tight"><Heart className="size-4 fill-[#be7654] text-[#be7654]" /> Kahani Keepsake</div>
          </header>
          <section className="py-12 sm:py-16">
            <p className="text-sm font-semibold uppercase tracking-[0.16em] text-[#63806a]">Step 2 of 3 · Review</p>
            <h1 className="mt-3 text-4xl font-semibold tracking-[-0.045em] sm:text-5xl">Every word is yours to keep.</h1>
            <p className="mt-4 max-w-2xl leading-7 text-[#716452]">Saaras has transcribed {storyteller}&apos;s memory. Correct any names or phrases before we turn it into a chapter.</p>
            <div className="mt-9 rounded-2xl border border-[#d8c9b3] bg-[#fffaf2] p-5 sm:p-7">
              <div className="mb-5 flex items-center justify-between gap-4"><div><p className="font-medium">{fileName}</p><p className="mt-1 text-sm text-[#867c6c]">{language} · original recording</p></div><span className="rounded-full bg-[#edf1e9] px-3 py-1 text-xs font-medium text-[#3f664e]">Transcribed</span></div>
              <Textarea value={transcript} onChange={(event) => setTranscript(event.target.value)} className="min-h-72 border-[#d8c9b3] bg-[#fffcf6] font-serif text-lg leading-8" />
              <p className="mt-3 text-xs leading-5 text-[#978a78]">This transcript stays in your browser until you choose to create the story.</p>
            </div>
            {error && <p role="alert" className="mt-4 rounded-xl border border-[#e2b6a9] bg-[#fff1ed] px-4 py-3 text-sm leading-6 text-[#8c3e2f]">{error}</p>}
            <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <Button variant="outline" onClick={resetCapture} className="border-[#d8c9b3] bg-transparent">Start over</Button>
              <Button disabled={isGenerating || !transcript.trim()} onClick={createChapter} className="bg-[#2e4a3f] text-[#fffaf2] disabled:opacity-70">{isGenerating ? <><LoaderCircle className="mr-2 size-4 animate-spin" /> Writing your chapter…</> : <>Create chapter <ArrowRight className="ml-2 size-4" /></>}</Button>
            </div>
          </section>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#f8f4ed] text-[#242017]">
      <div className="mx-auto max-w-6xl px-6 py-5 sm:px-10 lg:px-12">
        <header className="flex items-center justify-between border-b border-[#dfd2bd] pb-5">
          <Link href="/" className="flex items-center gap-2 text-sm font-medium text-[#506250] hover:text-[#2e4a3f]"><ArrowLeft className="size-4" /> Back to family archive</Link>
          <div className="flex items-center gap-2 text-sm font-semibold tracking-tight"><Heart className="size-4 fill-[#be7654] text-[#be7654]" /> Kahani Keepsake</div>
          <Link href="/library" className="hidden rounded-lg px-3 py-2 text-sm font-medium text-[#506250] transition-colors hover:bg-[#edf1e9] sm:inline-flex">Your library</Link>
        </header>

        <div className="grid gap-12 py-12 lg:grid-cols-[1fr_0.78fr] lg:py-16">
          <section>
            <p className="text-sm font-semibold uppercase tracking-[0.16em] text-[#63806a]">Step 1 of 3 · A new memory</p>
            <h1 className="mt-3 max-w-xl text-4xl font-semibold tracking-[-0.045em] sm:text-5xl">Let the story begin in their own voice.</h1>
            <p className="mt-4 max-w-xl leading-7 text-[#716452]">There is no need to get it perfect. Choose a gentle prompt, press record, and let the memory wander where it wants to.</p>
            <div className="mt-9 grid gap-4 sm:grid-cols-2">
              <div className="space-y-2"><Label htmlFor="storyteller">Who is sharing this memory?</Label><Input id="storyteller" value={storyteller} onChange={(event) => setStoryteller(event.target.value)} placeholder="e.g. Meenakshi, Paati" className="border-[#d8c9b3] bg-[#fffaf2]" /></div>
              <div className="space-y-2"><Label htmlFor="language">Language of the memory</Label><select id="language" value={language} onChange={(event) => setLanguage(event.target.value)} className="flex h-9 w-full rounded-lg border border-[#d8c9b3] bg-[#fffaf2] px-3 text-sm outline-none focus:border-[#6e8a73] focus:ring-3 focus:ring-[#d9e5d9]"><option>Tamil</option><option>Hindi</option><option>Telugu</option><option>Kannada</option><option>Malayalam</option><option>Bengali</option><option>English</option></select></div>
            </div>
            <div className="mt-8 rounded-2xl border border-[#d8c9b3] bg-[#fffaf2] p-5 sm:p-6">
              <div className="flex items-start gap-3"><span className="grid size-9 shrink-0 place-items-center rounded-full bg-[#edf1e9] text-[#3f664e]"><Lightbulb className="size-4" /></span><div><p className="font-medium">A little place to start</p><p className="mt-1 text-sm leading-6 text-[#716452]">Choose a prompt, or ignore it completely and speak from the heart.</p></div></div>
              <div className="mt-5 grid gap-2 sm:grid-cols-2">{prompts.map((item) => <button key={item} type="button" onClick={() => setPrompt(item)} className={`rounded-xl border p-3 text-left text-sm leading-5 transition-colors ${prompt === item ? "border-[#759378] bg-[#edf1e9] text-[#2e4a3f]" : "border-[#e3d8c8] bg-[#fffcf6] text-[#716452] hover:border-[#b5c4b2]"}`}>{prompt === item && <Check className="mb-1 size-3.5" />}{item}</button>)}</div>
            </div>
            <div className="mt-8 space-y-2"><Label htmlFor="notes">A note for the family <span className="font-normal text-[#9b8d78]">(optional)</span></Label><Textarea id="notes" value={notes} onChange={(event) => setNotes(event.target.value)} placeholder="For example: This story is about her first trip away from home." className="min-h-24 border-[#d8c9b3] bg-[#fffaf2]" /></div>
          </section>

          <aside className="lg:pt-9"><div className="rounded-[1.75rem] border border-[#d7c7ae] bg-[#fffaf2] p-5 shadow-[0_24px_70px_-36px_rgba(74,57,31,0.45)] sm:p-7">
            <div className="flex items-center justify-between"><div><p className="text-sm font-semibold text-[#3f664e]">Record a memory</p><p className="mt-1 text-sm text-[#867c6c]">{language} · private to your family</p></div><span className={`size-3 rounded-full ${isRecording ? "animate-pulse bg-[#c35d50]" : "bg-[#b9c9b4]"}`} /></div>
            <div className="mt-7 grid min-h-56 place-items-center rounded-2xl bg-[#e7d2b7] px-5 text-center">{audioUrl ? <div><span className="mx-auto grid size-14 place-items-center rounded-full bg-[#b7754f] text-[#fff7e9]"><FileAudio className="size-6" /></span><p className="mt-4 font-medium">{fileName}</p><p className="mt-1 text-sm text-[#786650]">Your memory is ready for a listen.</p><audio className="mt-5 w-full max-w-xs" controls src={audioUrl}>Your browser cannot play this audio.</audio></div> : <div><span className="mx-auto grid size-14 place-items-center rounded-full bg-[#fffaf2]/70 text-[#3f664e]"><Volume2 className="size-6" /></span><p className="mt-4 font-medium">{isRecording ? "We are listening" : "A quiet space for their voice"}</p><p className="mt-1 text-sm leading-6 text-[#786650]">{isRecording ? "Take your time. Pauses are part of the story." : `Try: “${prompt}”`}</p></div>}</div>
            <div className="mt-6 flex flex-col items-center gap-3"><button type="button" aria-label={isRecording ? "Stop recording" : "Start recording"} onClick={isRecording ? stopRecording : startRecording} className={`grid size-16 place-items-center rounded-full text-white shadow-lg transition-transform hover:scale-105 ${isRecording ? "bg-[#b75046] shadow-[#b75046]/25" : "bg-[#2e4a3f] shadow-[#2e4a3f]/20"}`}>{isRecording ? <Square className="size-5 fill-current" /> : <Mic className="size-6" />}</button><p className="text-sm font-medium text-[#5d5242]">{isRecording ? `${formatDuration(duration)} · Tap to finish` : audioUrl ? "Make another recording" : "Tap to start recording"}</p>{audioUrl && !isRecording && <button type="button" onClick={resetCapture} className="text-xs font-medium text-[#8d634d] hover:underline">Discard and record again</button>}</div>
            <div className="my-6 flex items-center gap-3 text-xs text-[#a09280]"><span className="h-px flex-1 bg-[#e2d7c6]" />or<span className="h-px flex-1 bg-[#e2d7c6]" /></div>
            <input ref={fileInput} onChange={(event) => handleUpload(event.target.files?.[0])} accept="audio/*" className="hidden" type="file" />
            <Button variant="outline" className="w-full border-[#d8c9b3] bg-[#fffdf8] text-[#5d5242] hover:bg-[#f7f0e5]" onClick={() => fileInput.current?.click()}><Upload className="mr-2 size-4" /> Upload an audio recording</Button><p className="mt-3 text-center text-xs leading-5 text-[#978a78]">Your voice stays private. You can review every word before anything is shared.</p>
          </div>{error && <p role="alert" className="mt-4 rounded-xl border border-[#e2b6a9] bg-[#fff1ed] px-4 py-3 text-sm leading-6 text-[#8c3e2f]">{error}</p>}<Button disabled={isTranscribing || !audioFile || !storyteller.trim()} onClick={transcribeMemory} className="mt-5 w-full bg-[#2e4a3f] py-5 text-[#fffaf2] hover:bg-[#203a30]">{isTranscribing ? <><LoaderCircle className="mr-2 size-4 animate-spin" /> Listening to the memory…</> : <>Continue to review <ArrowRight className="ml-2 size-4" /></>}</Button></aside>
        </div>
      </div>
    </main>
  );
}
