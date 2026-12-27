"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight, BookOpen, Clock3, Heart, Plus } from "lucide-react";

import { getChapters, type KeepsakeChapter } from "@/lib/chapters";

export default function LibraryPage() {
  const [chapters, setChapters] = useState<KeepsakeChapter[]>([]);

  useEffect(() => setChapters(getChapters()), []);

  return (
    <main className="min-h-screen bg-[#f8f4ed] text-[#242017]">
      <div className="mx-auto max-w-6xl px-6 py-5 sm:px-10 lg:px-12">
        <header className="flex items-center justify-between border-b border-[#dfd2bd] pb-5">
          <Link href="/" className="flex items-center gap-2 text-lg font-semibold tracking-tight"><span className="grid size-8 place-items-center rounded-full bg-[#2e4a3f] text-[#fffaf2]"><BookOpen className="size-4" /></span>Kahani Keepsake</Link>
          <Link href="/capture" className="inline-flex items-center gap-2 rounded-lg bg-[#2e4a3f] px-4 py-2 text-sm font-medium text-[#fffaf2] hover:bg-[#203a30]"><Plus className="size-4" /> New memory</Link>
        </header>

        <section className="py-12 sm:py-16">
          <p className="text-sm font-semibold uppercase tracking-[0.16em] text-[#63806a]">Your family library</p>
          <div className="mt-3 flex flex-col justify-between gap-5 sm:flex-row sm:items-end"><div><h1 className="text-4xl font-semibold tracking-[-0.045em] sm:text-5xl">Stories worth keeping close.</h1><p className="mt-4 max-w-xl leading-7 text-[#716452]">Every chapter you create on this device stays in your private family library.</p></div><span className="rounded-full bg-[#edf1e9] px-3 py-1.5 text-sm font-medium text-[#3f664e]">{chapters.length} {chapters.length === 1 ? "chapter" : "chapters"}</span></div>

          {chapters.length === 0 ? (
            <div className="mt-10 grid min-h-72 place-items-center rounded-[2rem] border border-dashed border-[#cdbda5] bg-[#fffaf2]/75 p-8 text-center"><div><span className="mx-auto grid size-14 place-items-center rounded-2xl bg-[#edf1e9] text-[#3f664e]"><Heart className="size-6" /></span><h2 className="mt-5 text-2xl font-semibold">Your first story is waiting.</h2><p className="mx-auto mt-2 max-w-md leading-7 text-[#716452]">Record a memory from someone you love, review the words together, and turn it into a chapter.</p><Link href="/capture" className="mt-6 inline-flex items-center gap-2 rounded-lg bg-[#2e4a3f] px-4 py-2.5 text-sm font-medium text-[#fffaf2] hover:bg-[#203a30]">Preserve a memory <ArrowRight className="size-4" /></Link></div></div>
          ) : (
            <div className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {chapters.map((chapter, index) => <Link key={chapter.id} href={`/chapters/${chapter.id}`} className="group rounded-2xl border border-[#ddcfbb] bg-[#fffaf2] p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-lg hover:shadow-[#604629]/10"><div className={`grid size-11 place-items-center rounded-xl ${index % 3 === 0 ? "bg-[#b7754f]" : index % 3 === 1 ? "bg-[#496957]" : "bg-[#ca995d]"} text-[#fffaf2]`}><BookOpen className="size-5" /></div><p className="mt-8 text-xs font-semibold uppercase tracking-[0.14em] text-[#71816b]">Told by {chapter.storytellerName}</p><h2 className="mt-2 text-2xl font-semibold tracking-[-0.03em] group-hover:text-[#2e4a3f]">{chapter.title}</h2><p className="mt-3 line-clamp-3 leading-6 text-[#716452]">{chapter.synopsis}</p><div className="mt-6 flex items-center justify-between border-t border-[#eadfce] pt-4 text-xs text-[#8c7d68]"><span className="flex items-center gap-1.5"><Clock3 className="size-3.5" /> {new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short" }).format(new Date(chapter.createdAt))}</span><span className="font-medium text-[#42654b]">Read story →</span></div></Link>)}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
