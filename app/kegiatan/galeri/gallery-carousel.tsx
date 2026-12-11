"use client";
import { visualIndexOf } from "../../../lib/cms/visual-editing";
import { usePageCopy } from "../../cms/page-copy";

import { useEffect, useState } from "react";

import { galleries as defaultItems } from "../../../lib/cms/gallery-data";
import { useContent } from "../../cms/provider";
export default function GalleryCarousel() {
  const visualCopy=usePageCopy("/kegiatan/galeri");
  const galleries = useContent("galleries", defaultItems);
  const [active, setActive] = useState(0);
  const currentActive=Math.min(active,galleries.length-1);
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const selected=selectedIndex===null?null:galleries[Math.min(selectedIndex,galleries.length-1)];
  const [photoIndex, setPhotoIndex] = useState(0);

  useEffect(() => {
    if (!selected) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setSelectedIndex(null);
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [selected]);

  const move = (direction: -1 | 1) => {
    setActive((current) => (current + direction + galleries.length) % galleries.length);
  };

  return (
    <>
      <section className="gallery-carousel" aria-label="Jelajahi galeri kegiatan">
        <div className="gallery-stage">
          {galleries.map((item, index) => {
            const offset = ((index - currentActive + galleries.length + galleries.length / 2) % galleries.length) - galleries.length / 2;
            return (
              <button
                className={`gallery-slide${offset === 0 ? " is-current" : " is-side"}`}
                key={index}
                style={{ transform: `translate(calc(-50% + ${offset * 67}%), -50%) scale(${offset === 0 ? 1 : 0.78})`, opacity: Math.abs(offset) <= 1 ? (offset === 0 ? 1 : 0.74) : 0, zIndex: offset === 0 ? 3 : 1, pointerEvents: Math.abs(offset) <= 1 ? "auto" : "none" }}
                aria-hidden={Math.abs(offset) > 1}
                tabIndex={Math.abs(offset) > 1 ? -1 : 0}
                type="button"
                onClick={() => {
                  if (offset !== 0) setActive(index);
                  else {
                    setSelectedIndex(index);
                    setPhotoIndex(0);
                  }
                }}
                aria-label={offset === 0 ? `Buka detail ${item.title}` : `Lihat galeri ${item.title}`}
              >
                <span className="gallery-slide-photo" style={{ backgroundImage: `url(${JSON.stringify(item.cover)})` }} data-cms-bindings={JSON.stringify([{path:(("content.galleries"+"."+visualIndexOf(galleries,item))+".cover"),kind:"image"}])} />
                <span className="gallery-slide-shade" />
                <span className="gallery-slide-index">0{index + 1}</span>
              </button>
            );
          })}
          <button className="gallery-arrow gallery-arrow-prev" type="button" onClick={() => move(-1)} aria-label="Galeri sebelumnya">←</button>
          <button className="gallery-arrow gallery-arrow-next" type="button" onClick={() => move(1)} aria-label="Galeri berikutnya">→</button>
        </div>
        <div className="gallery-feature-caption">
          <div><span data-cms-bindings={JSON.stringify([{path:(("content.galleries"+"."+(currentActive))+".category"),kind:"text"}])}>{galleries[currentActive].category}</span><h2 data-cms-bindings={JSON.stringify([{path:(("content.galleries"+"."+(currentActive))+".title"),kind:"text"}])}>{galleries[currentActive].title}</h2><p data-cms-bindings={JSON.stringify([{path:(("content.galleries"+"."+(currentActive))+".description"),kind:"text"}])}>{galleries[currentActive].description}</p></div>
          <div className="gallery-feature-side"><span data-cms-bindings={JSON.stringify([{path:(("content.galleries"+"."+(currentActive))+".date"),kind:"text"}])}>{galleries[currentActive].date}</span><button type="button" onClick={() => { setSelectedIndex(currentActive); setPhotoIndex(0); }} data-cms-bindings={JSON.stringify([{path:("pageCopy./kegiatan/galeri"+".text_gallery_carousel_1"),kind:"text"}])}>{visualCopy["text_gallery_carousel_1"]}<b>↗</b></button></div>
        </div>
        <div className="gallery-carousel-footer">
          <div className="gallery-dots" aria-label={`Galeri ${active + 1} dari ${galleries.length}`}>
            {galleries.map((item, index) => <button key={item.title} type="button" className={index === currentActive ? "is-active" : ""} onClick={() => setActive(index)} aria-label={`Pilih galeri ${index + 1}`} />)}
          </div>
          <p data-cms-bindings={JSON.stringify([{path:("pageCopy./kegiatan/galeri"+".text_gallery_carousel_2"),kind:"text"}])}>{visualCopy["text_gallery_carousel_2"]}</p>
        </div>
      </section>

      {selected && (
        <div className="gallery-modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setSelectedIndex(null); }}>
          <section className="gallery-modal" role="dialog" aria-modal="true" aria-labelledby="gallery-modal-title">
            <button className="gallery-modal-close" type="button" onClick={() => setSelectedIndex(null)} aria-label="Tutup detail galeri">×</button>
            <div className="gallery-modal-media">
              {selected.videoUrl ? <video src={selected.videoUrl} poster={selected.photos[0]} controls data-cms-bindings={JSON.stringify([{path:(("content.galleries."+visualIndexOf(galleries,selected))+".videoUrl"),kind:"image"},{path:((("content.galleries."+visualIndexOf(galleries,selected))+".photos")+"."+(0)),kind:"image"}])} /> : <div className="gallery-modal-main-photo" data-cms-image-target={`content.galleries.${galleries.indexOf(selected)}.${selected.photos.length?"photos."+photoIndex:"cover"}`} style={{ backgroundImage: `url(${JSON.stringify(selected.photos[photoIndex]||selected.cover)})` }} role="img" aria-label={`Foto dokumentasi ${selected.title}`} data-cms-bindings={JSON.stringify([{path:(("content.galleries."+visualIndexOf(galleries,selected))+".cover"),kind:"image"}])} />}
              {!selected.videoUrl && <div className="gallery-modal-thumbnails">{selected.photos.map((photo, index) => <button key={index} type="button" className={photoIndex === index ? "is-active" : ""} onClick={() => setPhotoIndex(index)} style={{ backgroundImage: `url(${JSON.stringify(photo)})` }} aria-label={`Lihat foto ${index + 1}`} data-cms-image-target={`content.galleries.${galleries.indexOf(selected)}.photos.${index}`} />)}</div>}
            </div>
            <div className="gallery-modal-copy"><p className="eyebrow" data-cms-bindings={JSON.stringify([{path:(("content.galleries."+visualIndexOf(galleries,selected))+".category"),kind:"text"}])}>{selected.category}</p><h2 id="gallery-modal-title" data-cms-bindings={JSON.stringify([{path:(("content.galleries."+visualIndexOf(galleries,selected))+".title"),kind:"text"}])}>{selected.title}</h2><span className="gallery-modal-date" data-cms-bindings={JSON.stringify([{path:(("content.galleries."+visualIndexOf(galleries,selected))+".date"),kind:"text"},{path:("pageCopy./kegiatan/galeri"+".text_gallery_carousel_3"),kind:"text"}])}>{selected.date}{visualCopy["text_gallery_carousel_3"]}</span><p data-cms-bindings={JSON.stringify([{path:(("content.galleries."+visualIndexOf(galleries,selected))+".description"),kind:"text"}])}>{selected.description}</p><div className="gallery-modal-video-note">{selected.videoUrl ? "Video dokumentasi kegiatan" : "Video kegiatan dapat ditambahkan bersama dokumentasi foto."}</div><span className="gallery-modal-credit" data-cms-bindings={JSON.stringify([{path:("pageCopy./kegiatan/galeri"+".text_gallery_carousel_4"),kind:"text"}])}>{visualCopy["text_gallery_carousel_4"]}</span></div>
          </section>
        </div>
      )}
    </>
  );
}
