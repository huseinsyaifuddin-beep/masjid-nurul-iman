import { PAGE_COPY } from "./page-copy";
import { DEFAULT_BACKGROUNDS } from "./backgrounds";
import { guides } from "./guide-data";
import { holidays } from "./holiday-data";
import { events } from "./agenda-data";
import { galleries } from "./gallery-data";
import { organizations } from "../../app/tentang/pengurus/organization-data";
import type { FridayCashReport } from "./friday-reports";
export const DEFAULT_CONTENT = {
  ...PAGE_COPY,
  backgrounds: DEFAULT_BACKGROUNDS,
  fridayReports: [] as FridayCashReport[],
  agenda: events,
  galleries: galleries.map(item => ({ ...item, videoUrl: item.videoUrl || "" })),
  organizations: organizations.map(o=>({...o,chair:{...o.chair,photoUrl:""},secretary:{...o.secretary,photoUrl:""},treasurer:{...o.treasurer,photoUrl:""},advisors:o.advisors.map(g=>({...g,photoUrl:""})),deputies:o.deputies.map(g=>({...g,photoUrl:""})),divisions:o.divisions.map(g=>({...g,photoUrl:""}))})),
  guides: guides.map(g=>({...g,steps:g.steps||[],readings:(g.readings||[]).map(r=>({...r,note:r.note||""})),note:g.note||""})),
  calendar: {holidays:holidays.map(([date,event,faith])=>({date,event,faith,year:2027})),sourceUrl:"https://kemnaker.go.id/news/detail/pemerintah-tetapkan-18-hari-libur-nasional-dan-8-hari-cuti-bersama-tahun-2027"},
  khutbah: Array.from({ length: 6 }, () => ({ speaker: "Khatib dan tema menyusul", theme: "Informasi disampaikan oleh pengurus masjid" })),
  iqamah: { published: false, minutes: { subuh: 10, zuhur: 10, asar: 10, magrib: 5, isya: 10 } },
  donation: { title: "Gerakan Infak Jumat", ribbon: "Untuk kemaslahatan jamaah dan warga sekitar", description: "Manfaatkan hari Jumat untuk berbagi. Dukung perawatan masjid, kegiatan belajar, dan bantuan bagi warga yang membutuhkan.", photoUrl: "", qrisUrl: "", nmid: "GANTI DATA RESMI", code: "000", confirmationPhone: "08xx-xxxx-xxxx", confirmationHref: "mailto:kontak@masjidnuruliman.id?subject=Konfirmasi%20Infak%20Masjid", accounts: [{ bank: "Bank Syariah", number: "XXXX XXXX XXXX", holder: "Nama penerima resmi" }, { bank: "Bank lainnya", number: "XXXX XXXX XXXX", holder: "Nama penerima resmi" }] },
  reports: [{ period: "2026-12", published: false, categories: [{ title: "Operasional masjid", detail: "Perawatan dan kebutuhan ibadah", amount: 0, icon: "⌂" }, { title: "Pendidikan & kajian", detail: "Belajar, kajian, dan pembinaan", amount: 0, icon: "۞" }, { title: "Sosial & kepedulian", detail: "Bantuan jamaah dan warga", amount: 0, icon: "✳" }, { title: "Zakat, infak & qurban", detail: "Dana program dan penyaluran", amount: 0, icon: "✳" }], photos: ["", "", ""], photoCaptions: ["Kegiatan masjid", "Penyaluran bantuan", "Program jamaah"] }],
  contact: { cover: "/Gemini_Generated_Image_y6lwnsy6lwnsy6lw.jpg", mapsUrl: "https://maps.app.goo.gl/zPp9sujVo1NJrVnTA", embedUrl: "https://maps.google.com/maps?q=-8.3398929%2C113.6028503&z=17&output=embed", title: "Temukan jalan menuju masjid.", description: "Masjid Nurul Iman berada di lingkungan Dusun Tutul, Desa Tegalsari, Kecamatan Ambulu.", visitingHours: "Setiap hari · 04.00–21.00 WIB", lead: "Kami senang menyambut jamaah dan warga sekitar. Hubungi pengurus jika membutuhkan informasi sebelum berkunjung." },
};
export type ContentKey = keyof typeof DEFAULT_CONTENT;
export const CONTENT_LABELS: Record<ContentKey, string> = {fridayReports:"Infak Jumat & kas mingguan",backgrounds:"Latar belakang halaman",history:"Sejarah & profil: teks dan foto",facilities:"Fasilitas & layanan",zakat:"Halaman zakat: teks & panduan",qurban:"Halaman qurban: teks & paket", agenda: "Agenda & poster kegiatan", galleries: "Album foto & video galeri", organizations: "Struktur takmir & remas", khutbah: "Pemateri & tema khutbah Jumat", iqamah: "Jeda iqamah (menit setelah azan)", donation: "Infak, sedekah & wakaf: rekening / QRIS", reports: "Laporan dan dokumentasi per bulan", contact: "Kontak, peta & waktu kunjungan", guides: "Panduan salat, doa & sholawat", calendar: "Kalender & hari besar" };
