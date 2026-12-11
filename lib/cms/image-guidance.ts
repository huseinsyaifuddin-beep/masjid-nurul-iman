export type ImageGuidance = { title: string; width: number; height: number; ratio: string; note: string };

export const IMAGE_GUIDANCE = {
  logo: { title: "Logo website", width: 512, height: 512, ratio: "1:1 · persegi", note: "Gunakan PNG transparan agar latar mengikuti navbar atau footer. Sisakan ruang di tepi logo." },
  banner: { title: "Banner utama", width: 1920, height: 800, ratio: "12:5 · melebar", note: "Khusus desktop. Letakkan isi penting di tengah karena tepi foto dapat terpotong. Siapkan gambar persegi melalui tab Mobile untuk tampilan ponsel." },
  bannerMobile: { title: "Banner mobile", width: 1080, height: 1080, ratio: "1:1 · persegi", note: "Khusus banner ponsel. Geser dan zoom agar judul, wajah, serta informasi penting masuk ke bidang persegi. Versi desktop tetap terpisah." },
  poster: { title: "Poster agenda", width: 1080, height: 1350, ratio: "4:5 · potret", note: "Letakkan judul, tanggal, dan informasi acara di dalam area poster; jangan terlalu dekat dengan tepi." },
  portrait: { title: "Foto pengurus", width: 800, height: 1000, ratio: "4:5 · potret", note: "Posisikan wajah di tengah dan sisakan ruang di atas kepala agar foto mudah menyesuaikan kartu pengurus." },
  cover: { title: "Sampul halaman", width: 1600, height: 900, ratio: "16:9 · lanskap", note: "Tempatkan objek utama di tengah. Tepi foto dapat terpotong mengikuti ukuran bagian halaman." },
  photo: { title: "Foto kegiatan / dokumentasi", width: 1200, height: 900, ratio: "4:3 · lanskap", note: "Gunakan foto yang jelas. Sampul atau kartu dapat memotong tepi foto; dokumentasi lengkap mengikuti tampilan galeri." },
  qris: { title: "Gambar QRIS", width: 1000, height: 1000, ratio: "Mengikuti gambar QRIS resmi", note: "Disarankan area kode setidaknya 1.000 × 1.000 px. Gunakan gambar resmi utuh; jangan memotong kode atau ruang kosong di sekelilingnya." },
  house: { title: "Foto rumah penerima · privat", width: 1200, height: 900, ratio: "4:3 · lanskap", note: "Ambil tampak depan rumah dengan jelas. Foto disimpan pada data penerima privat, bukan pustaka media publik." },
  flexible: { title: "Gambar konten", width: 1200, height: 800, ratio: "3:2 · lanskap, boleh menyesuaikan", note: "Ukuran ini adalah saran. Gambar blok dapat memakai rasio lain dan ditampilkan mengikuti layout halaman." },
} satisfies Record<string, ImageGuidance>;

export function imageGuidance(path = "", label = ""): ImageGuidance {
  const context = `${path} ${label}`.toLowerCase();
  if (/qris|qr.?code/.test(context)) return IMAGE_GUIDANCE.qris;
  if (/house_photo|foto rumah/.test(context)) return IMAGE_GUIDANCE.house;
  if (/logo|image_transparency_reports_1/.test(context)) return IMAGE_GUIDANCE.logo;
  if (/home\.slides\.\d+\.mobileimage|banner mobile/.test(context)) return IMAGE_GUIDANCE.bannerMobile;
  if (/home\.slides|gambar slide|banner utama/.test(context)) return IMAGE_GUIDANCE.banner;
  if (/backgrounds|gambar latar/.test(context)) return IMAGE_GUIDANCE.cover;
  if (/poster/.test(context)) return IMAGE_GUIDANCE.poster;
  if (/organizations|foto pengurus/.test(context)) return IMAGE_GUIDANCE.portrait;
  if (/galleries|reports|photos|dokumentasi/.test(context)) return IMAGE_GUIDANCE.photo;
  if (/cover|sampul/.test(context)) return IMAGE_GUIDANCE.cover;
  if (/photourl|foto kegiatan|foto utama|foto lingkungan|mainphotourl|communityphotourl/.test(context)) return IMAGE_GUIDANCE.photo;
  return IMAGE_GUIDANCE.flexible;
}

export function imagePixels(width: number, height: number) {
  const format = new Intl.NumberFormat("id-ID");
  return `${format.format(width)} × ${format.format(height)} px`;
}
