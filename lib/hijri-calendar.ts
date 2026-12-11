export const HIJRI_YEAR = 1448;
const DAY_MS = 86_400_000;

export const CALENDAR_SOURCES = {
  calendar2026: { label: "Kalender Hijriah Indonesia 2026 · Kemenag", url: "https://simbi.kemenag.go.id/eliterasi/portal-web/buku-digital/kalender-hijriah-indonesia-2026-68e5d49985916" },
  calendar2027: { label: "Kalender Hijriah Indonesia 2027 · Kemenag", url: "https://kemenag.go.id/nasional/kalender-hijriah-indonesia-tahun-2027-tersedia-di-perpustakaan-digital-kemenag-ini-cara-aksesnya-d3dNu" },
  weekdays: { label: "NU Online · Puasa Senin–Kamis", url: "https://islam.nu.or.id/puasa/tata-cara-puasa-senin-kamis-niat-waktu-dan-keutamaannya-Z4hw0" },
  bidh: { label: "NU Online · Puasa Ayyamul Bidh", url: "https://islam.nu.or.id/puasa/tata-cara-puasa-ayyamul-bidl-hukum-keutamaaan-dan-niat-sarao" },
  muharram: { label: "NU Online · Tasu’a dan Asyura", url: "https://jatim.nu.or.id/keislaman/sejarah-puasa-tasu-a-dan-asyura-serta-tata-cara-pelaksanaannya-4bzoc" },
  arafah: { label: "NU Online · Tarwiyah dan Arafah", url: "https://islam.nu.or.id/ubudiyah/fasting-tarwiyah-dan-arafah-ugEOz" },
  syawal: { label: "Kemenag · Puasa enam hari Syawal", url: "https://jabar.kemenag.go.id/assets/uploads/2024/khutbah/3f7de-istiqomah-beribadah-di-bulan-syawal.pdf" },
  tasyrik: { label: "NU Online · Hukum puasa hari Tasyrik", url: "https://islam.nu.or.id/puasa/hukum-berpuasa-di-hari-tasyrik-6Wl2a" },
  fiqih: { label: "Kemenag · Silabus Kajian Keislaman Majelis Taklim, hlm. 100", url: "https://simbi.kemenag.go.id/eliterasi/storage/perpustakaan/pusat/316a67e6-6a05-4bf8-9f1d-6e8b22741b90/buku-digital/82047ae56b-5010382206.pdf#page=110" },
} as const;

// Indonesian calendar boundaries, not Intl's Saudi Umm al-Qura calendar.
// Kemenag 2026/2027 calendar editions; upcoming isbat remains authoritative.
const MONTH_STARTS = [
  "2026-06-16", "2026-07-16", "2026-08-14", "2026-09-13",
  "2026-10-12", "2026-11-11", "2026-12-10", "2027-01-09",
  "2027-02-08", "2027-03-10", "2027-04-08", "2027-05-08", "2027-06-06",
];
const MONTH_NAMES = ["Muharam", "Safar", "Rabiulawal", "Rabiulakhir", "Jumadilawal", "Jumadilakhir", "Rajab", "Syakban", "Ramadan", "Syawal", "Zulkaidah", "Zulhijah"];
const ARABIC_NAMES = ["مُحَرَّم", "صَفَر", "رَبِيع الأَوَّل", "رَبِيع الآخِر", "جُمَادَى الأُولَى", "جُمَادَى الآخِرَة", "رَجَب", "شَعْبَان", "رَمَضَان", "شَوَّال", "ذُو الْقَعْدَة", "ذُو الْحِجَّة"];

export function civilDate(iso: string) { return new Date(`${iso}T12:00:00Z`); }
export function monthDate(month: number, day: number) { return new Date(civilDate(MONTH_STARTS[month - 1]).getTime() + (day - 1) * DAY_MS); }
export function dateKey(date: Date) { return date.toISOString().slice(0, 10); }
export function formatCivilDate(date: Date, short = false) {
  return new Intl.DateTimeFormat("id-ID", { timeZone: "UTC", day: "numeric", month: short ? "short" : "long", year: "numeric" }).format(date);
}
export const HIJRI_MONTHS = MONTH_NAMES.map((name, index) => ({
  number: index + 1, name, arabic: ARABIC_NAMES[index], start: MONTH_STARTS[index],
  days: Math.round((civilDate(MONTH_STARTS[index + 1]).getTime() - civilDate(MONTH_STARTS[index]).getTime()) / DAY_MS),
  offset: (civilDate(MONTH_STARTS[index]).getUTCDay() + 6) % 7,
}));

export type CalendarMark = { title: string; kind: "fast" | "bidh" | "holiday" | "forbidden" | "ramadan"; detail: string; source: keyof typeof CALENDAR_SOURCES };

export function dayMarks(month: number, day: number): CalendarMark[] {
  const marks: CalendarMark[] = [];
  const add = (title: string, kind: CalendarMark["kind"], detail: string, source: CalendarMark["source"]) => marks.push({ title, kind, detail, source });
  if (month === 10 && day === 1) {
    add("Idulfitri", "forbidden", "Hari raya 1 Syawal. Tidak diperbolehkan berpuasa pada hari ini.", "fiqih");
    return marks;
  }
  if (month === 12 && day >= 10 && day <= 13) {
    add(day === 10 ? "Iduladha" : "Hari Tasyrik", "forbidden", day === 10 ? "Hari raya 10 Zulhijah. Tidak diperbolehkan berpuasa." : "Tanggal 11–13 Zulhijah merupakan hari Tasyrik. Bagi jamaah umum, hari ini bukan jadwal puasa sunnah.", "tasyrik");
    return marks;
  }
  if (month === 9) {
    add("Puasa Ramadan", "ramadan", "Puasa wajib bagi muslim yang memenuhi syarat. Awal dan akhir Ramadan mengikuti keputusan sidang isbat Kementerian Agama.", "fiqih");
    if (day === 17) add("Nuzulul Quran", "holiday", "Peringatan turunnya Al-Qur’an yang lazim diperingati pada 17 Ramadan di Indonesia.", "calendar2027");
    return marks;
  }
  const weekday = monthDate(month, day).getUTCDay();
  if (weekday === 1 || weekday === 4) add(weekday === 1 ? "Puasa Senin" : "Puasa Kamis", "fast", "Puasa sunnah mingguan. Di paruh akhir Syakban, lanjutkan bila sudah menjadi kebiasaan atau tersambung dengan puasa sebelumnya; jangan baru memulai puasa sunnah tanpa sebab.", "weekdays");
  if ((month !== 12 && day >= 13 && day <= 15) || (month === 12 && day >= 14 && day <= 16)) {
    add("Puasa Ayyamul Bidh", "bidh", month === 12 ? "Khusus Zulhijah: 14, 15, dan pengganti pada 16 menurut pendapat dalam mazhab Syafi’i. Tanggal 13 tetap hari Tasyrik, sehingga tidak ditandai sebagai puasa sunnah." : "Puasa tiga hari pada tanggal 13, 14, dan 15 setiap bulan Hijriah.", "bidh");
  }
  if (month === 1 && day === 9) add("Puasa Tasu’a", "fast", "Puasa sunnah pada 9 Muharam, menyertai puasa Asyura keesokan harinya.", "muharram");
  if (month === 1 && day === 10) add("Puasa Asyura", "fast", "Puasa sunnah 10 Muharam; dianjurkan disertai puasa Tasu’a pada tanggal 9.", "muharram");
  if (month === 10 && day >= 2) add("Pilihan puasa Syawal", "fast", "Pilih enam hari selama Syawal setelah Idulfitri, boleh berurutan atau terpisah. Penanda ini adalah rentang pilihan, bukan anjuran berpuasa seluruh bulan.", "syawal");
  if (month === 12 && day <= 9) add(day === 8 ? "Puasa Tarwiyah" : day === 9 ? "Puasa Arafah" : "Puasa awal Zulhijah", "fast", day === 9 ? "Puasa 9 Zulhijah bagi yang tidak sedang berhaji. Penanggalannya mengikuti ketetapan pemerintah Indonesia." : "Anjuran memperbanyak puasa pada sembilan hari awal Zulhijah; tanggal 8 dikenal sebagai Tarwiyah. Hari raya tanggal 10 tidak boleh dipuasai.", "arafah");
  if (month === 1 && day === 1) add("Tahun Baru Islam", "holiday", "Awal tahun Hijriah, 1 Muharam.", "calendar2026");
  if (month === 3 && day === 12) add("Maulid Nabi Muhammad", "holiday", "Peringatan kelahiran Nabi Muhammad saw. pada 12 Rabiulawal.", "calendar2026");
  if (month === 7 && day === 27) add("Isra Mikraj", "holiday", "Peringatan Isra Mikraj Nabi Muhammad saw. pada 27 Rajab.", "calendar2027");
  if (month === 8 && day === 15) add("Nisfu Syakban", "holiday", "Pertengahan Syakban. Malam Nisfu Syakban dimulai sejak Magrib pada tanggal Masehi sebelumnya.", "calendar2027");
  return marks;
}

export const FASTING_GUIDES = [
  { title: "Senin & Kamis", time: "Setiap pekan", text: "Rutinitas puasa pada Senin dan Kamis, selama tidak bertepatan dengan hari yang dilarang. Perhatikan ketentuan paruh akhir Syakban pada rincian tanggal.", source: "weekdays" },
  { title: "Ayyamul Bidh", time: "13, 14 & 15 Hijriah", text: "Tiga hari setiap bulan, di luar Ramadan. Khusus Zulhijah: 14–16 menurut pendapat mazhab Syafi’i, karena tanggal 13 adalah hari Tasyrik.", source: "bidh" },
  { title: "Tasu’a & Asyura", time: "9 & 10 Muharam", text: "Dikerjakan pada bulan Muharam. Tasu’a menyertai puasa Asyura pada hari berikutnya.", source: "muharram" },
  { title: "Enam hari Syawal", time: "Pilih 6 hari setelah Idulfitri", text: "Dapat dikerjakan berurutan atau terpisah selama Syawal. Tanggal 1 Syawal tidak termasuk karena merupakan hari raya.", source: "syawal" },
  { title: "Tarwiyah & Arafah", time: "8 & 9 Zulhijah", text: "Bagian dari anjuran puasa di awal Zulhijah. Puasa Arafah ditujukan bagi yang tidak sedang menunaikan ibadah haji.", source: "arafah" },
  { title: "Puasa Daud", time: "Sehari puasa, sehari berbuka", text: "Pola selang sehari yang disesuaikan kemampuan dan tidak dilakukan pada hari raya maupun hari Tasyrik. Tidak diberi tanggal tetap karena awal pola setiap orang berbeda.", source: "fiqih" },
] as const;
