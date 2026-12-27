export type KeepsakeChapter = {
  id: string;
  title: string;
  synopsis: string;
  chapterBody: string;
  storytellerName: string;
  sourceLanguage: string;
  createdAt: string;
  keyPeople: string[];
  keyPlaces: string[];
  memoryQuestions: string[];
  uncertainties: string[];
};

const storageKey = "kahani-keepsake:current-user:chapters";

export function getChapters(): KeepsakeChapter[] {
  if (typeof window === "undefined") return [];
  try {
    const parsed: unknown = JSON.parse(window.localStorage.getItem(storageKey) ?? "[]");
    return Array.isArray(parsed) ? parsed as KeepsakeChapter[] : [];
  } catch {
    return [];
  }
}

export function getChapter(id: string): KeepsakeChapter | undefined {
  return getChapters().find((chapter) => chapter.id === id);
}

export function saveChapter(chapter: KeepsakeChapter) {
  const existing = getChapters();
  window.localStorage.setItem(storageKey, JSON.stringify([chapter, ...existing]));
}

export function createChapterId() {
  return globalThis.crypto?.randomUUID?.() ?? `chapter-${Date.now()}`;
}
