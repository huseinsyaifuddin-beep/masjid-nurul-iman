import type { Metadata } from "next";
import Link from "next/link";
import BrandMark from "../../brand-mark";

export const metadata: Metadata = {
  title: "Program Qurban | Masjid Nurul Iman",
  description: "Informasi paket, pendaftaran, dan penyaluran hewan qurban Masjid Nurul Iman.",
};

const packages = [
  { id: "sapi", number: "01", title: "Qurban sapi", description: "Pilih satu ekor sapi atau ikut patungan sesuai ketentuan qurban." },
  { id: "kambing", number: "02", title: "Qurban kambing", description: "Daftarkan qurban kambing dan konfirmasikan pilihan hewan kepada pengurus." },
  { id: "patungan", number: "03", title: "Patungan qurban", description: "Tanyakan ketersediaan kelompok dan bagian patungan untuk tahun berjalan." },
];

export default function QurbanPage() {
  return (
    <main className="program-page">
      <header className="program-page-header"><BrandMark /><div className="program-header-actions"><Link className="program-back" href="/#beranda">← Kembali ke beranda</Link></div></header>
      <section className="program-hero qurban-hero">
        <p className="eyebrow">IBADAH QURBAN · BERBAGI KEBAIKAN</p>
        <h1>Berbagi dalam<br /><em>semangat qurban.</em></h1>
        <p>Informasi pilihan hewan, pendaftaran, dan penyaluran qurban tersedia melalui pengurus Masjid Nurul Iman.</p>
        <a className="button button-dark" href="#paket">Lihat pilihan qurban <span>↓</span></a>
      </section>
      <section className="program-content" id="paket">
        <div className="program-section-heading"><p className="eyebrow">PILIHAN QURBAN</p><h2>Tentukan niat baikmu.</h2><p>Harga dan ketersediaan hewan diperbarui setiap musim qurban. Silakan konfirmasi langsung kepada pengurus.</p></div>
        <div className="qurban-packages">
          {packages.map((item) => <article className="qurban-package" id={item.id} key={item.id}><span>{item.number}</span><h3>{item.title}</h3><p>{item.description}</p><a href={`mailto:kontak@masjidnuruliman.id?subject=Informasi%20${encodeURIComponent(item.title)}`}>Tanya ketersediaan <b>→</b></a></article>)}
        </div>
      </section>
      <section className="program-content guide-section" id="alur">
        <div className="program-section-heading"><p className="eyebrow">ALUR PENDAFTARAN</p><h2>Langkah yang mudah.</h2></div>
        <div className="guide-grid qurban-steps">
          <article><span>01</span><h3>Pilih paket</h3><p>Hubungi pengurus untuk mengetahui pilihan hewan, biaya, dan ketersediaan tahun berjalan.</p></article>
          <article><span>02</span><h3>Konfirmasi</h3><p>Sampaikan nama, pilihan qurban, dan informasi yang diperlukan kepada panitia.</p></article>
          <article><span>03</span><h3>Pantau penyaluran</h3><p>Ikuti pengumuman pelaksanaan dan informasi distribusi daging qurban dari panitia.</p></article>
        </div>
      </section>
      <section className="program-content report-section" id="laporan">
        <div><p className="eyebrow">LAPORAN QURBAN</p><h2>Penyaluran yang dapat ditelusuri.</h2><p>Informasi pelaksanaan, jumlah hewan, dan distribusi akan disampaikan oleh panitia setelah kegiatan berlangsung.</p></div>
        <div className="report-actions"><Link className="report-stock-link" href="/panitia/stok">Kontrol stok panitia</Link><a className="button button-dark" href="mailto:kontak@masjidnuruliman.id?subject=Informasi%20Qurban">Hubungi panitia <span>→</span></a></div>
      </section>
      <footer className="program-page-footer"><span>© 2026 Masjid Nurul Iman</span><Link href="/#donasi">Dukung masjid →</Link></footer>
    </main>
  );
}
