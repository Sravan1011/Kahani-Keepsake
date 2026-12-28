"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { ArrowLeft, BookOpen, CircleHelp, Heart, MapPin, Users } from "lucide-react";

import { NarrationPlayer } from "@/components/narration-player";
import { getChapter, type KeepsakeChapter } from "@/lib/chapters";

export default function ChapterPage() {
  return <Suspense fallback={<main className="min-h-screen bg-[#f8f4ed]" />}><ChapterReader /></Suspense>;
}

function ChapterReader() {
  const { chapterId } = useParams<{ chapterId: string }>();
  const [chapter, setChapter] = useState<KeepsakeChapter | null | undefined>(undefined);

  useEffect(() => setChapter(getChapter(chapterId)), [chapterId]);

  if (chapter === undefined) return <main className="min-h-screen bg-[#f8f4ed]" />;

  if (chapter === null) {
    return <main className="grid min-h-screen place-items-center bg-[#f8f4ed] px-6 text-center text-[#242017]"><div><BookOpen className="mx-auto size-9 text-[#63806a]" /><h1 className="mt-5 text-3xl font-semibold">This chapter is not on this device.</h1><p className="mt-3 max-w-md text-[#716452]">Chapters are currently kept in the browser where they were created.</p><Link href="/library" className="mt-6 inline-flex rounded-lg bg-[#2e4a3f] px-4 py-2.5 text-sm font-medium text-[#fffaf2]">Open your library</Link></div></main>;
  }

  return (
    <main className="min-h-screen bg-[#f5f0e7] text-[#282119]">
      <header className="border-b border-[#d9cbb8] bg-[#fbf8f2]/85 backdrop-blur"><div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-4 sm:px-8"><Link href="/library" className="flex items-center gap-2 text-sm font-medium text-[#4c5e4e]"><ArrowLeft className="size-4" /> Your library</Link><Link href="/capture" className="rounded-lg border border-[#cbbda7] px-3 py-2 text-sm font-medium text-[#4c5e4e] hover:bg-[#f3eadc]">New memory</Link></div></header>
      <div className="mx-auto grid max-w-6xl gap-8 px-5 py-8 sm:px-8 lg:grid-cols-[minmax(0,1fr)_18rem] lg:py-12">
        <article className="overflow-hidden rounded-[2rem] border border-[#dbcbb3] bg-[#fffcf7] shadow-[0_24px_80px_-44px_rgba(82,59,30,0.55)]">
          <section className="relative overflow-hidden bg-[#b96f4a] px-7 pb-12 pt-8 text-[#fff8ed] sm:px-12 sm:pb-16 sm:pt-12"><div className="absolute -right-12 -top-14 size-56 rounded-full border-[28px] border-[#f3cf89]/25" /><div className="relative flex items-center justify-between gap-3"><span className="inline-flex items-center gap-2 rounded-full border border-[#f4dcb4]/45 bg-[#fff3dc]/15 px-3 py-1 text-xs font-medium"><BookOpen className="size-3" /> Family archive</span><span className="text-sm text-[#fff4e4]/75">{chapter.sourceLanguage}</span></div><p className="relative mt-14 text-sm font-semibold uppercase tracking-[0.2em] text-[#ffe2ae]">Told by {chapter.storytellerName}</p><h1 className="relative mt-4 max-w-xl font-serif text-4xl leading-[1.04] sm:text-6xl">{chapter.title}</h1><p className="relative mt-5 max-w-lg text-base leading-7 text-[#fff4e4]/80">{chapter.synopsis}</p><NarrationPlayer text={`${chapter.title}. ${chapter.chapterBody}`} /></section>
          <section className="px-7 py-9 sm:px-12 sm:py-12"><div className="max-w-2xl space-y-7 font-serif text-lg leading-8 text-[#514334] sm:text-xl sm:leading-9">{chapter.chapterBody.split(/\n\s*\n/).filter(Boolean).map((paragraph) => <p key={paragraph}>{paragraph}</p>)}</div>{chapter.uncertainties.length > 0 && <p className="mt-9 rounded-xl bg-[#fbf1e2] px-4 py-3 text-sm leading-6 text-[#714e37]">Some details were left out because they were uncertain: {chapter.uncertainties.join(", ")}.</p>}</section>
        </article>
        <aside className="space-y-5"><section className="rounded-2xl border border-[#dccdb8] bg-[#fffcf7] p-5"><p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#71816b]">Memory details</p><div className="mt-5 space-y-4 text-sm"><div className="flex gap-3"><Heart className="mt-0.5 size-4 text-[#b96f4a]" /><div><p className="text-[#8c7d68]">Storyteller</p><p className="mt-0.5 font-medium">{chapter.storytellerName}</p></div></div>{chapter.keyPeople.length > 0 && <div className="flex gap-3"><Users className="mt-0.5 size-4 text-[#b96f4a]" /><div><p className="text-[#8c7d68]">People</p><p className="mt-0.5 font-medium">{chapter.keyPeople.join(", ")}</p></div></div>}{chapter.keyPlaces.length > 0 && <div className="flex gap-3"><MapPin className="mt-0.5 size-4 text-[#b96f4a]" /><div><p className="text-[#8c7d68]">Places</p><p className="mt-0.5 font-medium">{chapter.keyPlaces.join(", ")}</p></div></div>}</div></section>{chapter.memoryQuestions.length > 0 && <section className="rounded-2xl border border-[#d8d5c2] bg-[#edf2e9] p-5"><p className="flex items-center gap-2 text-sm font-semibold text-[#3d6247]"><CircleHelp className="size-4" /> Talk about this memory</p><div className="mt-4 space-y-3">{chapter.memoryQuestions.map((question, index) => <div key={question} className="rounded-xl border border-[#cfdbc9] bg-[#fbfdf9] p-3"><span className="text-xs font-semibold text-[#688064]">0{index + 1}</span><p className="mt-1 text-sm font-medium leading-5 text-[#344434]">{question}</p></div>)}</div></section>}</aside>
      </div>
    </main>
  );
}
