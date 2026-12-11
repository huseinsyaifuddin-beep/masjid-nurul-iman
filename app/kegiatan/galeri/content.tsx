"use client";
import { useBackground } from "../../cms/background";
import { usePageCopy } from "../../cms/page-copy";

import Link from "next/link";
import BrandMark from "../../brand-mark";
import GalleryCarousel from "./gallery-carousel";



export default function GalleryPage() {
  const background=useBackground("gallery_header");
  const visualCopy=usePageCopy("/kegiatan/galeri");
  return (
    <main className="gallery-page">
      <header className="program-page-header gallery-header">
        <BrandMark />
        <Link className="program-back" href={visualCopy["href_kegiatan_galeri_1"]} data-cms-bindings={JSON.stringify([{path:("pageCopy./kegiatan/galeri"+".href_kegiatan_galeri_1"),kind:"href"},{path:("pageCopy./kegiatan/galeri"+".text_kegiatan_galeri_2"),kind:"text"}])}>{visualCopy["text_kegiatan_galeri_2"]}</Link>
      </header>
      <section className="gallery-showcase" aria-labelledby="gallery-title">
        <div className="gallery-poster-head" {...background}>
          <div className="gallery-poster-landscape" aria-hidden="true" />
          <p className="gallery-poster-kicker" data-cms-bindings={JSON.stringify([{path:("pageCopy./kegiatan/galeri"+".text_kegiatan_galeri_3"),kind:"text"}])}>{visualCopy["text_kegiatan_galeri_3"]}</p>
          <h1 id="gallery-title" data-cms-bindings={JSON.stringify([{path:("pageCopy./kegiatan/galeri"+".text_kegiatan_galeri_4"),kind:"text"}])}>{visualCopy["text_kegiatan_galeri_4"]}<em data-cms-bindings={JSON.stringify([{path:("pageCopy./kegiatan/galeri"+".text_kegiatan_galeri_5"),kind:"text"}])}>{visualCopy["text_kegiatan_galeri_5"]}</em></h1>
          <p className="gallery-poster-description" data-cms-bindings={JSON.stringify([{path:("pageCopy./kegiatan/galeri"+".text_kegiatan_galeri_6"),kind:"text"}])}>{visualCopy["text_kegiatan_galeri_6"]}</p>
        </div>
        <GalleryCarousel />
        <footer className="gallery-footer"><span data-cms-bindings={JSON.stringify([{path:("pageCopy./kegiatan/galeri"+".text_kegiatan_galeri_7"),kind:"text"}])}>{visualCopy["text_kegiatan_galeri_7"]}</span><span data-cms-bindings={JSON.stringify([{path:("pageCopy./kegiatan/galeri"+".text_kegiatan_galeri_8"),kind:"text"}])}>{visualCopy["text_kegiatan_galeri_8"]}<b>→</b></span></footer>
      </section>
    </main>
  );
}
