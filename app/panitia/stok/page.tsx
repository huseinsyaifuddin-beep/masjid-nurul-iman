import type { Metadata } from "next";
import Link from "next/link";
import BrandMark from "../../brand-mark";
import StockAccessBoundary from "./access-boundary";

export const metadata: Metadata = {
  title: "Ruang Kerja Panitia | Masjid Nurul Iman",
  robots: { index: false, follow: false },
};

export default function InventoryHomePage() {
  return (
    <StockAccessBoundary><main className="inventory-page inventory-home-page">
      <div className="inventory-home-card">
        <header className="inventory-home-header"><BrandMark /><Link href="/#beranda">Kembali ke beranda ↗</Link></header>
        <section className="inventory-home-content">
          <p className="eyebrow">RUANG KERJA PANITIA</p>
          <h1>Pilih program yang ingin dikelola.</h1>
          <p className="inventory-home-intro">Buka ruang kerja sesuai program agar data penerimaan dan penyaluran tetap terpisah.</p>
          <div className="inventory-home-options">
            <Link href="/panitia/stok/zakat"><span>01 · PENERIMAAN & PENYALURAN</span><strong>Kontrol zakat</strong><small>Catat zakat fitrah, zakat mal, sisa kantong, dan penerima.</small><b>Buka kontrol zakat →</b></Link>
            <Link href="/panitia/stok/qurban"><span>02 · PENERIMAAN & PENYALURAN</span><strong>Kontrol qurban</strong><small>Catat kambing atau sapi, hasil kantong, stok daging, dan penerima.</small><b>Buka kontrol qurban →</b></Link>
          </div>
        </section>
      </div>
    </main></StockAccessBoundary>
  );
}
