const prayers = [
  { name: "Subuh", time: "04.18", icon: "☼" },
  { name: "Zuhur", time: "11.48", icon: "☀" },
  { name: "Asar", time: "15.12", icon: "◉" },
  { name: "Magrib", time: "17.54", icon: "◔", active: true },
  { name: "Isya", time: "19.08", icon: "☾" },
];

const services = [
  {
    number: "01",
    icon: "۞",
    title: "Pendidikan Islam",
    description: "Belajar Al-Qur’an, tahsin, dan ilmu agama untuk anak-anak hingga dewasa.",
    image:
      "https://images.unsplash.com/photo-1609599006353-e629aaabfeae?auto=format&fit=crop&w=900&q=85",
  },
  {
    number: "02",
    icon: "♧",
    title: "Kajian & komunitas",
    description: "Ruang bertumbuh bersama lewat kajian rutin, diskusi, dan kegiatan warga.",
    image:
      "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?auto=format&fit=crop&w=900&q=85",
  },
  {
    number: "03",
    icon: "♡",
    title: "Peduli sesama",
    description: "Menyalurkan zakat, infak, dan bantuan bagi tetangga yang membutuhkan.",
    image:
      "https://images.unsplash.com/photo-1469571486292-0ba58a3f068b?auto=format&fit=crop&w=900&q=85",
  },
  {
    number: "04",
    icon: "⌂",
    title: "Layanan masjid",
    description: "Informasi akad nikah, pemulasaraan jenazah, dan layanan keagamaan lainnya.",
    image:
      "https://images.unsplash.com/photo-1564769625905-50e93615e769?auto=format&fit=crop&w=900&q=85",
  },
];

const values = [
  { icon: "♧", title: "Amanah & terbuka", text: "Laporan kegiatan dan penggunaan dana disampaikan secara berkala." },
  { icon: "⌂", title: "Tumbuh bersama", text: "Masjid yang nyaman untuk beribadah, belajar, dan saling menguatkan." },
  { icon: "♡", title: "Semua bisa terlibat", text: "Setiap kebaikan, sekecil apa pun, membawa manfaat bagi sekitar." },
  { icon: "✳", title: "Bermanfaat selamanya", text: "Ikhtiar hari ini menjadi kebaikan untuk generasi yang akan datang." },
];

function BrandMark() {
  return (
    <a className="brand" href="#beranda" aria-label="Masjid Nurul Iman, beranda">
      <span className="brand-symbol" aria-hidden="true">
        <svg viewBox="0 0 48 54" fill="none">
          <path d="M24 3v47M18 50h12M21 17h6M22 12h4M24 3l-4 8h8L24 3Z" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M6 48c2-11 8-17 18-17s16 6 18 17M11 48c2-7 6-11 13-11s11 4 13 11M20 29l4-8 4 8M8 48h32" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
          <path d="M17 31v-5m14 5v-5" stroke="currentColor" strokeWidth="1.4" />
        </svg>
      </span>
      <span className="brand-type"><strong>MASJID</strong><strong>NURUL IMAN</strong><small>MENYATUKAN DALAM KEBAIKAN</small></span>
    </a>
  );
}

export default function Home() {
  return (
    <main id="beranda">
      <div className="topline">
        <div className="topline-inner">
          <span><i>✦</i> Waktu salat yang menenangkan</span>
          <span><i>✦</i> Belajar dan bertumbuh bersama</span>
          <span><i>✦</i> Berbagi untuk sesama</span>
          <a href="#donasi">Mari berinfak <b>↗</b></a>
        </div>
      </div>

      <header className="site-header">
        <div className="header-inner">
          <BrandMark />
          <nav className="main-nav" aria-label="Navigasi utama">
            <a className="nav-current" href="#beranda">Beranda</a>
            <a href="#tentang">Tentang</a>
            <a href="#jadwal">Jadwal salat</a>
            <a href="#program">Program</a>
            <a href="#kegiatan">Kegiatan</a>
            <a href="#kontak">Kontak</a>
          </nav>
          <a className="button button-dark header-cta" href="#donasi"><span>♡</span> Dukung masjid</a>
          <a className="mobile-menu" href="#program" aria-label="Lihat program">☰</a>
        </div>
      </header>

      <section className="hero" id="tentang">
        <div className="hero-image" />
        <div className="hero-shade" />
        <div className="hero-inner">
          <div className="hero-copy">
            <p className="eyebrow"><span /> RUANG IBADAH, RUANG KEBERSAMAAN</p>
            <h1>Tempat hati<br />menemukan <em>teduh.</em></h1>
            <div className="ornament"><span /></div>
            <p className="hero-description">Selamat datang di Masjid Nurul Iman. Mari menjaga iman, menebar manfaat, dan tumbuh bersama dalam kebaikan.</p>
            <div className="hero-actions">
              <a href="#jadwal" className="button button-dark">◷ &nbsp; Lihat jadwal salat</a>
              <a href="#program" className="button button-outline">Kenali kegiatan kami <span>↗</span></a>
            </div>
          </div>
          <aside className="hero-note">
            <span className="note-icon">✳</span>
            <p className="note-kicker">KEBAIKAN YANG TERUS MENGALIR</p>
            <h2>Jadikan masjid<br />rumah kebaikan.</h2>
            <p>Setiap dukunganmu membantu menghadirkan ruang yang lebih nyaman untuk semua.</p>
            <a href="#donasi">Salurkan infak <span>→</span></a>
          </aside>
          <div className="hero-caption"><span>01 / 04</span><span className="caption-line" /><span>MASJID NURUL IMAN · JAKARTA</span></div>
        </div>
      </section>

      <section className="prayer-wrap" id="jadwal" aria-label="Jadwal salat">
        <div className="prayer-card">
          <div className="prayer-heading">
            <div className="prayer-title"><span className="prayer-mark">◷</span><div><h2>Jadwal salat</h2><p>Awali hari dengan mengingat-Nya</p></div></div>
            <div className="prayer-meta"><span>⌖ &nbsp; Jakarta Timur</span><span className="meta-divider" /><span>Rabu, 2 Desember 2026 &nbsp; ▦</span></div>
          </div>
          <div className="prayer-times">
            {prayers.map((prayer) => (
              <div className={`prayer-time${prayer.active ? " is-active" : ""}`} key={prayer.name}>
                <span className="prayer-glyph">{prayer.icon}</span><span className="prayer-name">{prayer.name}</span><strong>{prayer.time}</strong>
              </div>
            ))}
            <a className="all-times" href="#kontak">Jadwal lengkap <span>↗</span></a>
          </div>
          <p className="prayer-footnote">Jadwal perkiraan wilayah Jakarta Timur · Sesuaikan dengan pengumuman masjid.</p>
        </div>
      </section>

      <section className="services section-shell" id="program">
        <div className="section-heading">
          <p className="eyebrow eyebrow-center">DARI KAMI UNTUK KITA</p>
          <h2>Hadir untuk setiap langkah kebaikan.</h2>
          <p className="section-intro">Masjid bukan hanya tempat singgah untuk beribadah, tetapi tempat kita saling mengenal dan menguatkan.</p>
        </div>
        <div className="service-grid" id="kegiatan">
          {services.map((service) => (
            <article className="service-card" key={service.number}>
              <div className="service-photo" style={{ backgroundImage: `url('${service.image}')` }}><span className="service-number">{service.number}</span><span className="service-icon">{service.icon}</span></div>
              <div className="service-content"><h3>{service.title}</h3><p>{service.description}</p><a href="#kontak">Selengkapnya <span>→</span></a></div>
            </article>
          ))}
        </div>
      </section>

      <section className="giving" id="donasi">
        <div className="giving-photo" />
        <div className="giving-panel">
          <p className="eyebrow">IKHTIAR BERSAMA</p>
          <h2>Rawat rumah ibadah,<br /><em>luaskan manfaatnya.</em></h2>
          <p className="giving-copy">Dukungan jamaah membantu perawatan masjid, kegiatan belajar, dan program sosial untuk warga sekitar.</p>
          <a className="button button-gold" href="mailto:kontak@masjidnuruliman.id?subject=Informasi%20Infak">Dukung pembangunan <span>→</span></a>
          <span className="giving-watermark">✳</span>
        </div>
        <div className="values-grid">
          {values.map((value) => <article className="value-item" key={value.title}><span className="value-icon">{value.icon}</span><div><h3>{value.title}</h3><p>{value.text}</p></div></article>)}
        </div>
      </section>

      <section className="testimonials section-shell">
        <div className="section-heading">
          <p className="eyebrow eyebrow-center">CERITA DARI JAMAAH</p>
          <h2>Kebaikan terasa lebih dekat.</h2>
        </div>
        <div className="testimonial-grid">
          <article className="quote-card"><span className="quote-mark">“</span><p>Suasananya hangat. Anak-anak senang mengaji, kami pun punya banyak teman baru di sini.</p><div className="quote-person"><span className="avatar avatar-one">RA</span><span><strong>Rani A.</strong><small>Jamaah</small></span><span className="stars">★★★★★</span></div></article>
          <article className="quote-card quote-featured"><span className="quote-mark">“</span><p>Kajian yang rutin dan bersahaja membuat saya semakin semangat belajar agama.</p><div className="quote-person"><span className="avatar avatar-two">MF</span><span><strong>Farhan M.</strong><small>Jamaah</small></span><span className="stars">★★★★★</span></div></article>
          <article className="quote-card"><span className="quote-mark">“</span><p>Program berbagi masjid benar-benar terasa manfaatnya bagi keluarga di lingkungan kami.</p><div className="quote-person"><span className="avatar avatar-three">NH</span><span><strong>Nadia H.</strong><small>Warga sekitar</small></span><span className="stars">★★★★★</span></div></article>
        </div>
      </section>

      <section className="newsletter">
        <div className="newsletter-inner"><div><p className="eyebrow">KABAR BAIK DARI MASJID</p><h2>Tetap dekat dengan<br />kegiatan kami.</h2><p>Informasi kajian, program, dan kegiatan jamaah.</p></div><a className="button button-dark" href="mailto:kontak@masjidnuruliman.id?subject=Info%20Kegiatan%20Masjid">Hubungi pengurus <span>→</span></a></div>
      </section>

      <footer className="site-footer" id="kontak">
        <div className="footer-main">
          <div className="footer-about"><BrandMark /><p>Menjadi tempat ibadah dan bertumbuh bagi lingkungan yang rukun, berilmu, dan saling peduli.</p><div className="socials"><a href="#kontak" aria-label="Instagram">ig</a><a href="#kontak" aria-label="Facebook">f</a><a href="#kontak" aria-label="YouTube">▶</a></div></div>
          <div className="footer-column"><h3>Jelajahi</h3><a href="#tentang">Tentang kami</a><a href="#jadwal">Jadwal salat</a><a href="#program">Program</a><a href="#kegiatan">Kegiatan</a></div>
          <div className="footer-column"><h3>Informasi</h3><a href="#donasi">Infak & donasi</a><a href="#program">Pendidikan</a><a href="#kontak">Layanan masjid</a><a href="#kontak">Pengumuman</a></div>
          <div className="footer-column footer-contact"><h3>Kunjungi kami</h3><p>⌖ &nbsp; Jl. Kebaikan No. 12, Jakarta Timur</p><a href="tel:+622112345678">⌕ &nbsp; (021) 1234 5678</a><a href="mailto:kontak@masjidnuruliman.id">✉ &nbsp; kontak@masjidnuruliman.id</a><p>◷ &nbsp; Setiap hari, 04.00 – 21.00</p></div>
        </div>
        <div className="footer-bottom"><span>© 2026 Masjid Nurul Iman. Tumbuh dalam kebaikan.</span><div><a href="#kontak">Privasi</a><a href="#kontak">Hubungi kami</a></div><span>Dibuat dengan niat baik ♡</span></div>
      </footer>
    </main>
  );
}
