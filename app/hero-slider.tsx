"use client";

import { useEffect, useState } from "react";

const slides = [
  {
    eyebrow: "RUANG IBADAH, RUANG KEBERSAMAAN",
    first: "Tempat hati",
    second: "menemukan",
    highlight: "teduh.",
    description: "Selamat datang di Masjid Nurul Iman. Mari menjaga iman, menebar manfaat, dan tumbuh bersama dalam kebaikan.",
    image: "/Gemini_Generated_Image_y6lwnsy6lwnsy6lw.jpg",
    caption: "MASJID NURUL IMAN Â· JAKARTA",
  },
  {
    eyebrow: "BELAJAR, BERBAGI, SALING MENGUATKAN",
    first: "Ibadah tumbuh",
    second: "dalam ukhuwah",
    highlight: "dan peduli.",
    description: "Temukan ruang belajar dan persaudaraan. Bersama jamaah, kita hadirkan manfaat bagi lingkungan sekitar.",
    image: "https://images.unsplash.com/photo-1512632578888-169bbbc64f33?auto=format&fit=crop&w=2200&q=90",
    caption: "RUANG UNTUK TUMBUH BERSAMA",
  },
  {
    eyebrow: "MENJAGA IMAN DI SETIAP GENERASI",
    first: "Belajar Qurâ€™an",
    second: "bersama, menuju",
    highlight: "hidup berkah.",
    description: "Dari kelas mengaji hingga kajian rutin, mari menuntut ilmu dan menjaga nilai-nilai kebaikan bersama.",
    image: "https://images.unsplash.com/photo-1609599006353-e629aaabfeae?auto=format&fit=crop&w=2200&q=90",
    caption: "ILMU YANG MENUNTUN LANGKAH",
  },
  {
    eyebrow: "KEBAIKAN KECIL, DAMPAK YANG BESAR",
    first: "Satu kepedulian",
    second: "menguatkan",
    highlight: "banyak hati.",
    description: "Salurkan zakat, infak, dan sedekah melalui program yang amanah untuk membantu warga yang membutuhkan.",
    image: "https://images.unsplash.com/photo-1469571486292-0ba58a3f068b?auto=format&fit=crop&w=2200&q=90",
    caption: "BERSAMA MENEBAR MANFAAT",
  },
  {
    eyebrow: "MASJID YANG MENYAMBUT SEMUA",
    first: "Satu ruang",
    second: "untuk berbagi",
    highlight: "kebaikan.",
    description: "Dari ibadah hingga pelayanan umat, Masjid Nurul Iman hadir untuk jamaah dan warga sekitar.",
    image: "https://images.unsplash.com/photo-1519817650390-64a93db51149?auto=format&fit=crop&w=2200&q=90",
    caption: "TERBUKA UNTUK WARGA",
  },
  {
    eyebrow: "MARI MERAWAT RUMAH IBADAH",
    first: "Bersama kita",
    second: "jaga dan",
    highlight: "tumbuhkan.",
    description: "Dukungan jamaah menguatkan kegiatan masjid, pendidikan, serta kepedulian kepada sesama.",
    image: "https://images.unsplash.com/photo-1542810634-71277d95dcbb?auto=format&fit=crop&w=2200&q=90",
    caption: "IKHTIAR BERSAMA",
  },
];

export default function HeroSlider() {
  const [activeSlide, setActiveSlide] = useState(0);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const interval = window.setInterval(() => {
      setActiveSlide((current) => (current + 1) % slides.length);
    }, 7000);
    return () => window.clearInterval(interval);
  }, []);

  const slide = slides[activeSlide];

  return (
    <div className="hero-carousel" aria-roledescription="carousel" aria-label="Sorotan Masjid Nurul Iman">
      <div className="hero-slides" aria-hidden="true">
        {slides.map((item, index) => (
          <div
            className={`hero-slide${index === activeSlide ? " is-visible" : ""}`}
            key={item.eyebrow}
            style={{ backgroundImage: `url('${item.image}')` }}
          />
        ))}
      </div>
      {activeSlide !== 0 && <div className="hero-shade" />}
      <div className="hero-inner">
        {activeSlide !== 0 && <>
          <div className="hero-copy" key={activeSlide} aria-live="polite">
            <p className="eyebrow"><span /> {slide.eyebrow}</p>
            <h1>{slide.first}<br />{slide.second}<br /><em>{slide.highlight}</em></h1>
            <div className="ornament"><span /></div>
            <p className="hero-description">{slide.description}</p>
          </div>
          <div className="hero-caption"><span>{String(activeSlide + 1).padStart(2, "0")} / {String(slides.length).padStart(2, "0")}</span><span className="caption-line" /><span>{slide.caption}</span></div>
          <div className="hero-actions hero-actions-fixed">
            <a href="#jadwal" className="button button-dark"><svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="6.2" /><path d="M8 4.4v3.9l2.7 1.6" /></svg>Lihat jadwal salat</a>
            <a href="#program" className="button button-outline">Kenali kegiatan kami <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 12 12 4M5 4h7v7" /></svg></a>
          </div>
        </>}
        <div className="hero-pagination" aria-label="Pilih slide sorotan">
          {slides.map((item, index) => (
            <button
              type="button"
              key={item.eyebrow}
              className={index === activeSlide ? "is-active" : ""}
              onClick={() => setActiveSlide(index)}
              aria-label={`Slide ${index + 1}: ${item.eyebrow}`}
              aria-current={index === activeSlide ? "true" : undefined}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

