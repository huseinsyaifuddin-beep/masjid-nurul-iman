import type { Metadata } from "next";
import Link from "next/link";
import BrandMark from "../../brand-mark";
import ZakatCalculator from "./calculator";

export const metadata: Metadata = {
  title: "Layanan Zakat | Masjid Nurul Iman",
  description: "Panduan, simulasi perhitungan, dan informasi penyaluran zakat Masjid Nurul Iman.",
};

export default function ZakatPage() {
  return (
    <main className="program-page">
      <header className="program-page-header"><BrandMark /><div className="program-header-actions"><Link className="program-back" href="/#beranda">← Kembali ke beranda</Link></div></header>
      <section className="program-hero">
        <p className="eyebrow">IBADAH HARTA · AMANAH BERSAMA</p>
        <h1>Tunaikan zakat,<br /><em>luaskan manfaat.</em></h1>
        <p>Pelajari jenis zakat, buat simulasi awal, dan hubungi pengurus untuk informasi penyaluran yang lebih terperinci.</p>
        <a className="button button-dark" href="#kalkulator">Mulai hitung zakat <span>↓</span></a>
      </section>
      <section className="zakat-section" id="kalkulator">
        <ZakatCalculator />
      </section>
      <section className="program-content guide-section" id="panduan">
        <div className="program-section-heading"><p className="eyebrow">KENALI JENISNYA</p><h2>Panduan singkat</h2></div>
        <div className="guide-grid">
          <article><span>01</span><h3>Zakat fitrah</h3><p>Zakat yang ditunaikan pada bulan Ramadan sebelum salat Idulfitri. Besaran beras atau nilai uang mengikuti ketetapan lembaga/amil setempat.</p></article>
          <article><span>02</span><h3>Zakat maal</h3><p>Zakat atas harta tertentu yang telah memenuhi syarat, seperti nisab dan haul sesuai jenis hartanya. Simulasi di atas memakai acuan umum.</p></article>
          <article><span>03</span><h3>Zakat profesi</h3><p>Perhitungan zakat penghasilan memiliki panduan yang dapat berbeda. Gunakan simulasi sebagai perkiraan lalu konsultasikan kepada amil.</p></article>
        </div>
      </section>
      <section className="program-content report-section" id="laporan">
        <div><p className="eyebrow">PENYALURAN & LAPORAN</p><h2>Zakat dikelola dengan amanah.</h2><p>Untuk mengetahui penerimaan, program penyaluran, atau laporan terbaru, hubungi pengurus Masjid Nurul Iman.</p></div>
        <div className="report-actions"><Link className="report-stock-link" href="/panitia/stok">Kontrol stok panitia</Link><a className="button button-dark" href="mailto:kontak@masjidnuruliman.id?subject=Informasi%20Penyaluran%20Zakat">Tanya pengurus <span>→</span></a></div>
      </section>
      <footer className="program-page-footer"><span>© 2026 Masjid Nurul Iman</span><Link href="/#donasi">Dukung masjid →</Link></footer>
    </main>
  );
}
