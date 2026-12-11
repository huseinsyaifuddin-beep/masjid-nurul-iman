import type { SiteDocument } from "./model";

export type EditableGuide = NonNullable<SiteDocument["content"]>["guides"][number];
export type GuideReading = NonNullable<EditableGuide["readings"]>[number];
export const GUIDE_CATEGORIES = ["Panduan salat", "Doa & amalan", "Tahlil & istigasah", "Sholawat"] as const;

export function emptyGuideReading(): GuideReading {
  return { title: "", arabic: "", latin: "", meaning: "", note: "" };
}

export function nextGuideNumber(guides: readonly EditableGuide[]): string {
  if (guides.length >= 200) throw new Error("Maksimal 200 panduan. Hapus panduan yang tidak digunakan sebelum menambahkan lagi.");
  const used = new Set(guides.map(guide => Number(guide.number)));
  const highest = Math.max(-1, ...used);
  const next = highest < 999 ? highest + 1 : Array.from({ length: 1000 }, (_, index) => index).find(index => !used.has(index));
  if (next === undefined) throw new Error("Nomor panduan sudah penuh.");
  return String(next).padStart(2, "0");
}

export function createGuide(guides: readonly EditableGuide[], original?: EditableGuide): EditableGuide {
  const number = nextGuideNumber(guides);
  if (original) return { ...structuredClone(original), number, title: `Salinan ${original.title}` };
  return { number, category: "Doa & amalan", title: "Panduan baru", tag: "", description: "", steps: [""], readings: [emptyGuideReading()], note: "", source: "" };
}

export function addGuidePart(guide: EditableGuide, part: "step" | "reading"): EditableGuide {
  const next = structuredClone(guide);
  if (part === "step") {
    if ((next.steps?.length || 0) >= 200) throw new Error("Maksimal 200 langkah dalam satu panduan.");
    next.steps = [...(next.steps || []), ""];
  } else {
    if ((next.readings?.length || 0) >= 200) throw new Error("Maksimal 200 bacaan dalam satu panduan.");
    next.readings = [...(next.readings || []), emptyGuideReading()];
  }
  return next;
}

export function hasGuideReading(reading: Pick<GuideReading,"title"|"arabic"|"latin"|"meaning"> & {note?:string}): boolean {
  return [reading.title, reading.arabic, reading.latin, reading.meaning, reading.note].some(value => value?.trim());
}
