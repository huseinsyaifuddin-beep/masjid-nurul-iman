import type { Metadata } from "next";
import Link from "next/link";
import InventoryPanel from "./panel";
import BrandMark from "../../brand-mark";

export const metadata: Metadata = {
  title: "Kontrol Stok Panitia | Masjid Nurul Iman",
  robots: { index: false, follow: false },
};

export default function InventoryPage() {
  return (
    <main className="inventory-page">
      <div className="inventory-dashboard">
        <aside className="inventory-sidebar" aria-label="Navigasi panel panitia">
          <Link className="sidebar-home" href="/program/zakat" aria-label="Kembali ke program zakat">NI</Link>
          <a className="sidebar-active" href="#dashboard" aria-label="Dashboard">▦</a>
          <a href="#stok-form" aria-label="Persediaan">▤</a>
          <a href="#penyaluran" aria-label="Penyaluran">⇧</a>
          <a href="#riwayat" aria-label="Riwayat">▧</a>
          <span className="sidebar-spacer" />
          <Link href="/program/qurban" aria-label="Program qurban">⌂</Link>
          <Link href="/#beranda" aria-label="Keluar ke beranda">↗</Link>
        </aside>
        <div className="inventory-main">
          <header className="inventory-header">
            <BrandMark />
            <nav className="inventory-topnav" aria-label="Menu panel"><a className="is-current" href="#dashboard">Ringkasan</a><a href="#stok-form">Persediaan</a><a href="#penyaluran">Penyaluran</a><a href="#riwayat">Riwayat</a></nav>
            <div className="inventory-header-actions"><span className="inventory-user-avatar">DKM</span><Link href="/program/zakat">Kembali <span>↗</span></Link></div>
          </header>
          <section className="inventory-shell" id="dashboard">
            <div className="inventory-title"><div><p className="eyebrow">RUANG KERJA PANITIA</p><h1>Assalamu’alaikum, Panitia</h1><p>Ringkasan stok zakat, qurban, dan penyaluran.</p></div><span className="inventory-badge">DEMO LOKAL</span></div>
            <div className="inventory-local-note"><span>ⓘ</span><p>Data tersimpan di browser/perangkat ini saja dan belum tersinkron untuk panitia lain. Jangan masukkan alamat atau foto penerima di versi ini.</p></div>
            <InventoryPanel />
          </section>
        </div>
      </div>
    </main>
  );
}
