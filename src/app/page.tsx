import { ArrowRight, BookOpen, Heart, Mic, Play, Sparkles } from "lucide-react";
import Link from "next/link";

import { Badge } from "@/components/ui/badge";

const steps = [
  { icon: Mic, number: "01", title: "Speak naturally", description: "Record a memory in the language that feels like home." },
  { icon: Sparkles, number: "02", title: "Shape the story", description: "Review the transcript, then turn it into a chapter together." },
  { icon: BookOpen, number: "03", title: "Keep it close", description: "Share a beautiful, listenable keepsake with your family." },
];

export default function Home() {
  return (
    <main className="min-h-screen overflow-hidden bg-[#f8f4ed] text-[#242017]">
      <div className="absolute inset-x-0 top-0 -z-0 h-[38rem] bg-[radial-gradient(circle_at_62%_6%,#f3d9a7_0,transparent_30%),radial-gradient(circle_at_15%_22%,#e8d5bd_0,transparent_27%)]" />
      <div className="relative z-10 mx-auto max-w-7xl px-6 pb-16 pt-5 sm:px-10 lg:px-12">
        <header className="flex items-center justify-between py-4">
          <a className="flex items-center gap-2.5" href="#top">
            <span className="grid size-9 place-items-center rounded-full bg-[#2e4a3f] text-[#fffaf2]"><BookOpen className="size-4" /></span>
            <span className="text-lg font-semibold tracking-tight">Kahani Keepsake</span>
          </a>
          <Link href="/stories/first-train" className="hidden rounded-lg px-4 py-2 text-sm font-medium text-[#3c4d3f] transition-colors hover:bg-[#edf1e9] sm:inline-flex">Explore stories</Link>
        </header>

        <section id="top" className="grid items-center gap-12 pb-20 pt-16 lg:grid-cols-[1.04fr_0.96fr] lg:pb-28 lg:pt-24">
          <div className="max-w-2xl">
            <Badge className="mb-7 border-[#a5b6a1] bg-[#eef2e9] px-3 py-1 text-[#365444] hover:bg-[#eef2e9]"><Heart className="mr-1.5 size-3" /> Family stories, kept alive</Badge>
            <h1 className="text-balance text-5xl font-semibold leading-[0.98] tracking-[-0.055em] sm:text-6xl lg:text-7xl">The stories that made your family deserve to stay.</h1>
            <p className="mt-7 max-w-xl text-lg leading-8 text-[#645d4f]">Record a memory in your own voice. Kahani Keepsake turns it into a story your family can read, listen to, and pass on.</p>
            <div className="mt-9 flex flex-col gap-3 sm:flex-row">
              <Link href="/capture" className="inline-flex h-11 items-center justify-center rounded-lg bg-[#2e4a3f] px-6 text-sm font-medium text-[#fffaf2] shadow-lg shadow-[#2e4a3f]/15 transition-colors hover:bg-[#203a30]">Preserve a memory <ArrowRight className="ml-2 size-4" /></Link>
              <Link href="/stories/first-train" className="inline-flex h-11 items-center justify-center rounded-lg border border-[#cfc2ae] bg-[#fffaf2]/60 px-6 text-sm font-medium transition-colors hover:bg-[#fffaf2]"><Play className="mr-2 size-4 fill-current" /> Watch the story</Link>
            </div>
            <p className="mt-5 text-sm text-[#867c6c]">Made for every voice, every language, every generation.</p>
          </div>

          <div className="relative mx-auto w-full max-w-lg lg:max-w-none">
            <div className="absolute -right-10 top-8 size-40 rounded-full bg-[#ebc981]/35 blur-3xl" />
            <div className="relative rotate-[1.5deg] rounded-[2rem] border border-[#d9c8ae] bg-[#fffaf2] p-3 shadow-[0_28px_70px_-30px_rgba(74,57,31,0.45)]">
              <div className="rounded-[1.35rem] bg-[#e6d2b7] p-7 sm:p-9">
                <div className="flex items-center justify-between text-xs font-medium uppercase tracking-[0.18em] text-[#695b49]"><span>Family archive</span><span>Chapter 01</span></div>
                <div className="mt-12 rounded-2xl border border-[#d0ad82]/50 bg-[#b7754f] p-7 text-[#fff7e9] shadow-inner">
                  <p className="font-serif text-[2rem] leading-tight sm:text-[2.45rem]">“The first train I took alone.”</p>
                  <div className="mt-10 flex items-center gap-3"><span className="grid size-10 place-items-center rounded-full bg-[#fff3dd]/20"><Play className="size-4 fill-current" /></span><div><p className="text-sm font-medium">Told by Paati</p><p className="text-xs text-[#fff7e9]/70">Tamil · 4 min listen</p></div></div>
                </div>
                <p className="mt-7 font-serif text-xl leading-relaxed text-[#463b2e]">At sixteen, Meenakshi boarded the morning train from Madurai, carrying a small tin box and a great big dream.</p>
                <div className="mt-8 flex gap-2"><span className="h-1.5 w-14 rounded-full bg-[#2e4a3f]" /><span className="h-1.5 w-8 rounded-full bg-[#b7a58d]" /><span className="h-1.5 w-8 rounded-full bg-[#b7a58d]" /></div>
              </div>
            </div>
            <div className="absolute -bottom-6 -left-5 rounded-2xl border border-[#d7c7ae] bg-[#fffaf2] px-4 py-3 shadow-lg shadow-[#604629]/10 sm:-left-10"><p className="text-xs font-medium text-[#2e4a3f]">Now preserved</p><p className="mt-0.5 text-sm text-[#716452]">Tamil → English</p></div>
          </div>
        </section>

        <section className="border-t border-[#ddcfbb] py-16 sm:py-20">
          <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end"><div><p className="text-sm font-semibold uppercase tracking-[0.16em] text-[#63806a]">A gentle ritual</p><h2 className="mt-3 text-3xl font-semibold tracking-[-0.035em] sm:text-4xl">From a voice note to a family heirloom.</h2></div><p className="max-w-xs text-sm leading-6 text-[#716452]">Built to make oral history feel simple, warm, and safe to share.</p></div>
          <div className="grid gap-5 md:grid-cols-3">
            {steps.map((step) => (
              <article key={step.number} className="rounded-2xl border border-[#decfb9] bg-[#fffaf2]/75 p-6 transition-transform duration-300 hover:-translate-y-1">
                <div className="flex items-start justify-between"><span className="grid size-10 place-items-center rounded-xl bg-[#edf1e9] text-[#3f664e]"><step.icon className="size-5" /></span><span className="text-sm font-medium text-[#ae9d84]">{step.number}</span></div>
                <h3 className="mt-8 text-xl font-semibold">{step.title}</h3><p className="mt-2 leading-7 text-[#716452]">{step.description}</p>
              </article>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}
