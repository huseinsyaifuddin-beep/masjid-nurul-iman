import PrayerCountdown from "./countdown";
import HeroSlider from "./hero-slider";
import Navigation from "./navigation";
import BrandMark from "./brand-mark";
import CalendarRow from "./calendar-row";
import PrayerSchedule from "./prayer-schedule";
import GivingPhotoSlider from "./giving-photo-slider";

const services = [
  {
    number: "01",
    id: "pendidikan",
    icon: "۞",
    title: "Pendidikan Islam",
    description: "Belajar Al-Qur’an, tahsin, dan ilmu agama untuk anak-anak hingga dewasa.",
    image:
      "https://images.unsplash.com/photo-1609599006353-e629aaabfeae?auto=format&fit=crop&w=900&q=85",
  },
  {
    number: "02",
    id: "kajian",
    icon: "♧",
    title: "Kajian & komunitas",
    description: "Ruang bertumbuh bersama lewat kajian rutin, diskusi, dan kegiatan warga.",
    image:
      "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?auto=format&fit=crop&w=900&q=85",
  },
  {
    number: "03",
    id: "sosial",
    icon: "♡",
    title: "Peduli sesama",
    description: "Menyalurkan zakat, infak, dan bantuan bagi tetangga yang membutuhkan.",
    image:
      "https://images.unsplash.com/photo-1469571486292-0ba58a3f068b?auto=format&fit=crop&w=900&q=85",
  },
  {
    number: "04",
    id: "fasilitas",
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

export default function Home() {
  return (
    <main id="beranda">
      <div className="topline">
        <div className="topline-inner">
          <div className="ticker-window" aria-label="Kutipan Al-Qur’an dan hadis">
            <div className="ticker-track">
              <div className="ticker-group">
                <span>“... dan berbuat baiklah. Sesungguhnya Allah menyukai orang-orang yang berbuat baik.” <i>— QS. Al-Baqarah: 195</i></span>
                <span>“Senyummu kepada saudaramu adalah sedekah.” <i>— HR. Tirmidzi no. 1956</i></span>
                <span>“Maka, ingatlah kepada-Ku, Aku pun akan ingat kepadamu.” <i>— QS. Al-Baqarah: 152</i></span>
              </div>
              <div className="ticker-group" aria-hidden="true">
                <span>“... dan berbuat baiklah. Sesungguhnya Allah menyukai orang-orang yang berbuat baik.” <i>— QS. Al-Baqarah: 195</i></span>
                <span>“Senyummu kepada saudaramu adalah sedekah.” <i>— HR. Tirmidzi no. 1956</i></span>
                <span>“Maka, ingatlah kepada-Ku, Aku pun akan ingat kepadamu.” <i>— QS. Al-Baqarah: 152</i></span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <header className="site-header">
        <div className="header-inner">
          <BrandMark />
          <Navigation />
          <a className="button button-dark header-cta" href="#donasi"><span>♡</span> Dukung masjid</a>
        </div>
      </header>

      <section className="hero" id="tentang">
        <HeroSlider />
        <div className="hero-overlay">
          <div className="hero-inner"><PrayerCountdown /></div>
        </div>
      </section>

      <section className="prayer-wrap" id="jadwal" aria-label="Jadwal salat">
        <PrayerSchedule />
      </section>

      <section className="services section-shell" id="program">
        <div className="section-heading">
          <p className="eyebrow eyebrow-center">DARI KAMI UNTUK KITA</p>
          <h2>Hadir untuk setiap langkah kebaikan.</h2>
          <p className="section-intro">Masjid bukan hanya tempat singgah untuk beribadah, tetapi tempat kita saling mengenal dan menguatkan.</p>
        </div>
        <div className="service-grid" id="kegiatan">
          {services.map((service) => (
            <article className="service-card" id={service.id} key={service.number}>
              <div className="service-photo" style={{ backgroundImage: `url('${service.image}')` }}><span className="service-number">{service.number}</span><span className="service-icon">{service.icon}</span></div>
              <div className="service-content"><h3>{service.title}</h3><p>{service.description}</p><a href="#kontak">Selengkapnya <span>→</span></a></div>
            </article>
          ))}
        </div>
      </section>

      <CalendarRow />

      <section className="giving" id="donasi">
        <GivingPhotoSlider />
        <div className="giving-panel">
          <p className="eyebrow">IKHTIAR BERSAMA</p>
          <h2>Rawat rumah ibadah,<br /><em>luaskan manfaatnya.</em></h2>
          <p className="giving-copy">Dukungan jamaah membantu perawatan masjid, kegiatan belajar, dan program sosial untuk warga sekitar.</p>
          <a className="button button-gold" href="mailto:kontak@masjidnuruliman.id?subject=Informasi%20Infak">Dukung pembangunan <span>→</span></a>
          <div className="giving-quicklinks" id="transparansi">
            <a id="zakat" href="mailto:kontak@masjidnuruliman.id?subject=Informasi%20Zakat">Salurkan zakat <span>↗</span></a>
            <a id="qurban" href="mailto:kontak@masjidnuruliman.id?subject=Informasi%20Qurban">Program qurban <span>↗</span></a>
            <a id="infaq" href="mailto:kontak@masjidnuruliman.id?subject=Infak%20dan%20Wakaf">Infak & wakaf <span>↗</span></a>
          </div>
          <span className="giving-watermark">✳</span>
        </div>
        <div className="values-grid" id="nilai">
          {values.map((value) => <article className="value-item" key={value.title}><span className="value-icon">{value.icon}</span><div><h3>{value.title}</h3><p>{value.text}</p></div></article>)}
        </div>
      </section>

      <section className="updates section-shell" aria-labelledby="updates-title">
        <div className="updates-heading"><div><p className="eyebrow">CERITA DARI MASJID</p><h2 id="updates-title">Kabar & dokumentasi kegiatan</h2><p>Potret kegiatan belajar, berbagi, dan kebersamaan jamaah.</p></div><a href="#program">Lihat program <span>→</span></a></div>
        <div className="updates-grid">
          <article className="update-card"><div className="update-photo update-photo-study" /><div className="update-copy"><span>PENDIDIKAN</span><h3>Ruang belajar dan tumbuh bersama</h3><a href="#pendidikan">Lihat program <b>↗</b></a></div></article>
          <article className="update-card"><div className="update-photo update-photo-social" /><div className="update-copy"><span>KEPEDULIAN</span><h3>Berbagi manfaat untuk lingkungan</h3><a href="#sosial">Lihat program <b>↗</b></a></div></article>
          <article className="update-card"><div className="update-photo update-photo-community" /><div className="update-copy"><span>KEBERSAMAAN</span><h3>Masjid sebagai rumah untuk semua</h3><a href="#kegiatan">Lihat kegiatan <b>↗</b></a></div></article>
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
          <div className="footer-column footer-contact" id="pengurus"><h3>Kunjungi kami</h3><p>⌖ &nbsp; Dusun Tutul, Desa Tegalsari, Kecamatan Ambulu</p><a href="tel:+622112345678">⌕ &nbsp; (021) 1234 5678</a><a href="mailto:kontak@masjidnuruliman.id">✉ &nbsp; kontak@masjidnuruliman.id</a><p>◷ &nbsp; Setiap hari, 04.00 – 21.00</p></div>
        </div>
        <div className="footer-bottom"><span>© 2026 Masjid Nurul Iman. Tumbuh dalam kebaikan.</span><div><a href="#kontak">Privasi</a><a href="#kontak">Hubungi kami</a></div><span>Dibuat dengan niat baik ♡</span></div>
      </footer>
    </main>
  );
}
