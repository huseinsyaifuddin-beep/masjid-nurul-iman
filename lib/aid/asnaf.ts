// QS At-Taubah: 60. Reference: BAZNAS (see ASNAF_SOURCE).
export const ASNAF_SOURCE = "https://baznas.go.id/artikel-show/Siapa-Saja-yang-Berhak-Menerima-Zakat:-Mengenal-8-Asnaf/2562";
export const ASNAF = [
  { value: "fakir", label: "Fakir", description: "Penghasilan atau harta sangat terbatas untuk kebutuhan dasar." },
  { value: "miskin", label: "Miskin", description: "Memiliki penghasilan, tetapi belum mencukupi kebutuhan pokok." },
  { value: "amil", label: "Amil", description: "Petugas yang berwenang mengelola zakat." },
  { value: "mualaf", label: "Mualaf", description: "Orang yang perlu dikuatkan keimanannya." },
  { value: "riqab", label: "Riqab", description: "Pembebasan dari perbudakan atau belenggu sejenis." },
  { value: "gharimin", label: "Gharimin", description: "Orang berutang untuk keperluan yang dibenarkan dan tidak mampu melunasinya." },
  { value: "fisabilillah", label: "Fisabilillah", description: "Perjuangan di jalan Allah sesuai ketentuan zakat." },
  { value: "ibnu_sabil", label: "Ibnu Sabil", description: "Musafir yang kehabisan bekal dalam perjalanan yang dibenarkan." },
] as const;
export type Asnaf = (typeof ASNAF)[number]["value"];
const normalize = (value: string) => value.toLowerCase().replace(/[^a-z]/g, "");
const aliases: Record<string, Asnaf> = {
  fakir: "fakir", faqir: "fakir", miskin: "miskin", amil: "amil", amilzakat: "amil",
  mualaf: "mualaf", muallaf: "mualaf", muallafah: "mualaf", riqab: "riqab", budak: "riqab", hambasahaya: "riqab",
  gharimin: "gharimin", gharim: "gharimin", ghorimin: "gharimin", fisabilillah: "fisabilillah", fiisabilillah: "fisabilillah", ibnusabil: "ibnu_sabil",
};
export function parseAsnaf(value: string): Asnaf | null { return aliases[normalize(value)] || null; }
export function asnafLabel(value: Asnaf | null | undefined) { return ASNAF.find(a => a.value === value)?.label || "Belum ditentukan"; }
