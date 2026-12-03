"use client";

import { useState } from "react";
import Link from "next/link";

type MenuLink = {
  label: string;
  href: string;
  children?: MenuLink[];
};

const menus: { title: string; links: MenuLink[] }[] = [
  {
    title: "Tentang",
    links: [
      { label: "Sejarah & profil masjid", href: "#tentang" },
      { label: "Visi, misi & nilai", href: "#nilai" },
      { label: "Struktur DKM / pengurus", href: "#pengurus" },
      { label: "Fasilitas & layanan", href: "#fasilitas" },
      { label: "Transparansi & laporan", href: "#transparansi" },
    ],
  },
  {
    title: "Jadwal salat",
    links: [
      { label: "Jadwal harian & iqamah", href: "#jadwal" },
      { label: "Jadwal khutbah Jumat", href: "#jadwal" },
      { label: "Kalender Hijriah & hari besar", href: "#jadwal" },
    ],
  },
  {
    title: "Program",
    links: [
      {
        label: "Zakat",
        href: "/program/zakat",
        children: [
          { label: "Halaman utama zakat", href: "/program/zakat" },
          { label: "Kalkulator zakat", href: "/program/zakat#kalkulator" },
          { label: "Panduan & ketentuan", href: "/program/zakat#panduan" },
          { label: "Penyaluran & laporan", href: "/program/zakat#laporan" },
        ],
      },
      {
        label: "Qurban",
        href: "/program/qurban",
        children: [
          { label: "Halaman utama qurban", href: "/program/qurban" },
          { label: "Paket sapi & kambing", href: "/program/qurban#paket" },
          { label: "Alur pendaftaran", href: "/program/qurban#alur" },
          { label: "Laporan distribusi", href: "/program/qurban#laporan" },
        ],
      },
      { label: "Infak, sedekah & wakaf", href: "#infaq" },
      { label: "Pendidikan & kajian rutin", href: "#pendidikan" },
      { label: "Santunan & sosial", href: "#sosial" },
    ],
  },
  {
    title: "Kegiatan",
    links: [
      { label: "Agenda & kegiatan", href: "#kegiatan" },
      { label: "Galeri dokumentasi", href: "#kegiatan" },
      { label: "Artikel & berita masjid", href: "#kegiatan" },
    ],
  },
  {
    title: "Kontak",
    links: [
      { label: "Alamat & peta lokasi", href: "#kontak" },
      { label: "Kontak pengurus", href: "#pengurus" },
      { label: "Pertanyaan & aspirasi", href: "#kontak" },
      { label: "Konsultasi & pinjam fasilitas", href: "#fasilitas" },
    ],
  },
];

function MenuItems({
  links,
  closeMenu,
  parent,
  openNested,
  setOpenNested,
}: {
  links: MenuLink[];
  closeMenu: () => void;
  parent: string;
  openNested: string | null;
  setOpenNested: (value: string | null) => void;
}) {
  return <>
    {links.map((link) => link.children ? (
      <details className="nav-nested" key={link.label} open={openNested === `${parent}:${link.label}`}>
        <summary onClick={(event) => {
          event.preventDefault();
          const key = `${parent}:${link.label}`;
          setOpenNested(openNested === key ? null : key);
        }}>{link.label}<span aria-hidden="true">›</span></summary>
        <div className="nested-menu">
          {link.children.map((child) => <Link href={child.href.startsWith("#") ? `/${child.href}` : child.href} key={child.label} onClick={closeMenu}>{child.label}<span aria-hidden="true">↗</span></Link>)}
        </div>
      </details>
    ) : <Link href={link.href.startsWith("#") ? `/${link.href}` : link.href} key={link.label} onClick={closeMenu}>{link.label}<span aria-hidden="true">↗</span></Link>)}
  </>;
}

export default function Navigation() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [openMenu, setOpenMenu] = useState<string | null>(null);
  const [openNested, setOpenNested] = useState<string | null>(null);
  const closeMenu = () => {
    setMobileOpen(false);
    setOpenMenu(null);
    setOpenNested(null);
  };

  return (
    <>
      <nav className={`main-nav${mobileOpen ? " is-open" : ""}`} aria-label="Navigasi utama">
        <Link className="nav-current" href="/#beranda" onClick={closeMenu}>Beranda</Link>
        {menus.map((menu) => (
          <details className="nav-dropdown" key={menu.title} open={openMenu === menu.title}>
            <summary onClick={(event) => {
              event.preventDefault();
              setOpenMenu(openMenu === menu.title ? null : menu.title);
              setOpenNested(null);
            }}>{menu.title}<span aria-hidden="true">⌄</span></summary>
            <div className="dropdown-menu"><MenuItems links={menu.links} closeMenu={closeMenu} parent={menu.title} openNested={openNested} setOpenNested={setOpenNested} /></div>
          </details>
        ))}
        <Link className="mobile-donate" href="/#donasi" onClick={closeMenu}>Dukung masjid <span>→</span></Link>
      </nav>
      <button
        className={`mobile-menu${mobileOpen ? " is-open" : ""}`}
        type="button"
        onClick={() => {
          if (mobileOpen) closeMenu();
          else setMobileOpen(true);
        }}
        aria-label={mobileOpen ? "Tutup menu" : "Buka menu"}
        aria-expanded={mobileOpen}
      >
        {mobileOpen ? "×" : "☰"}
      </button>
    </>
  );
}
