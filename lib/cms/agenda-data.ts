export type EventItem = {
  id: string;
  day: number;
  month: number;
  year: number;
  title: string;
  time: string;
  location: string;
  description: string;
  category: string;
  theme: "green" | "sage" | "gold";
  poster: string;
};

export const events: EventItem[] = [
  { id: "kajian-ahad", day: 6, month: 12, year: 2026, title: "Kajian Ahad Pagi", time: "07.00–08.30 WIB", location: "Ruang utama masjid", description: "Membuka pagi dengan tadabur Al-Qur’an dan bincang keislaman bersama jamaah.", category: "KAJIAN & ILMU", theme: "green", poster: "/agenda-posters/Artboard%201.png" },
  { id: "tpq", day: 9, month: 12, year: 2026, title: "Belajar Al-Qur’an", time: "15.30–17.00 WIB", location: "Masjid Nurul Iman", description: "Sore belajar membaca Al-Qur’an dan adab sehari-hari bersama anak-anak.", category: "PENDIDIKAN", theme: "sage", poster: "/agenda-posters/NGOPI%20ALUS.png" },
  { id: "jumat-berkah", day: 11, month: 12, year: 2026, title: "Jumat Berbagi", time: "11.00–selesai", location: "Halaman masjid", description: "Gotong royong jamaah menyiapkan hidangan dan berbagi untuk warga sekitar.", category: "SOSIAL & KEBERSAMAAN", theme: "gold", poster: "/agenda-posters/jumat-berbagi.png" },
  { id: "remaja", day: 17, month: 12, year: 2026, title: "Malam Bina Remaja", time: "19.00–21.00 WIB", location: "Serambi masjid", description: "Ruang silaturahmi, diskusi, dan kegiatan positif remaja masjid.", category: "REMAJA MASJID", theme: "green", poster: "/agenda-posters/malam-bina-remaja.png" },
  { id: "kerja-bakti", day: 20, month: 12, year: 2026, title: "Kerja Bakti Masjid", time: "06.30–09.00 WIB", location: "Area Masjid Nurul Iman", description: "Merawat rumah ibadah bersama agar nyaman digunakan oleh seluruh jamaah.", category: "GOTONG ROYONG", theme: "sage", poster: "/agenda-posters/kerja-bakti.png" },
  { id: "kajian-keluarga", day: 27, month: 12, year: 2026, title: "Kajian Keluarga", time: "19.00–20.30 WIB", location: "Ruang utama masjid", description: "Kajian dan obrolan ringan tentang keluarga yang saling menguatkan.", category: "KAJIAN UMUM", theme: "gold", poster: "/agenda-posters/kajian-keluarga.png" },
];

