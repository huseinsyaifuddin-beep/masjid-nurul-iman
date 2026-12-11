"use client";
import { useBackground } from "../cms/background";
import { usePageCopy } from "../cms/page-copy";

import Link from "next/link";
import BrandMark from "../brand-mark";
import GuideLibrary from "./guide-library";



export default function PrayerGuidePage() {
  const background=useBackground("guide_art");
  const visualCopy=usePageCopy("/panduan-ibadah");
  return (
    <main className="prayer-guide-page">
      <header className="program-page-header prayer-guide-header">
        <BrandMark />
        <Link className="program-back" href={visualCopy["href_panduan-ibadah_1"]} data-cms-bindings={JSON.stringify([{path:("pageCopy./panduan-ibadah"+".href_panduan-ibadah_1"),kind:"href"},{path:("pageCopy./panduan-ibadah"+".text_panduan-ibadah_2"),kind:"text"}])}>{visualCopy["text_panduan-ibadah_2"]}</Link>
      </header>
      <section className="prayer-guide-hero">
        <div className="prayer-guide-poster-brand"><span className="prayer-guide-brand-seal">✳</span><span data-cms-bindings={JSON.stringify([{path:("pageCopy./panduan-ibadah"+".text_panduan-ibadah_3"),kind:"text"}])}>{visualCopy["text_panduan-ibadah_3"]}<br /><strong data-cms-bindings={JSON.stringify([{path:("pageCopy./panduan-ibadah"+".text_panduan-ibadah_4"),kind:"text"}])}>{visualCopy["text_panduan-ibadah_4"]}</strong><small data-cms-bindings={JSON.stringify([{path:("pageCopy./panduan-ibadah"+".text_panduan-ibadah_5"),kind:"text"}])}>{visualCopy["text_panduan-ibadah_5"]}</small></span></div>
        <div className="prayer-guide-hero-copy">
          <p className="eyebrow" data-cms-bindings={JSON.stringify([{path:("pageCopy./panduan-ibadah"+".text_panduan-ibadah_6"),kind:"text"}])}>{visualCopy["text_panduan-ibadah_6"]}</p>
          <h1 data-cms-bindings={JSON.stringify([{path:("pageCopy./panduan-ibadah"+".text_panduan-ibadah_7"),kind:"text"}])}>{visualCopy["text_panduan-ibadah_7"]}<br /><em data-cms-bindings={JSON.stringify([{path:("pageCopy./panduan-ibadah"+".text_panduan-ibadah_8"),kind:"text"}])}>{visualCopy["text_panduan-ibadah_8"]}</em></h1>
          <p data-cms-bindings={JSON.stringify([{path:("pageCopy./panduan-ibadah"+".text_panduan-ibadah_9"),kind:"text"}])}>{visualCopy["text_panduan-ibadah_9"]}</p>
          <div className="prayer-guide-tags">
            <span data-cms-bindings={JSON.stringify([{path:("pageCopy./panduan-ibadah"+".text_panduan-ibadah_10"),kind:"text"}])}><i>01</i>{visualCopy["text_panduan-ibadah_10"]}</span>
            <span data-cms-bindings={JSON.stringify([{path:("pageCopy./panduan-ibadah"+".text_panduan-ibadah_11"),kind:"text"}])}><i>02</i>{visualCopy["text_panduan-ibadah_11"]}</span>
            <span data-cms-bindings={JSON.stringify([{path:("pageCopy./panduan-ibadah"+".text_panduan-ibadah_12"),kind:"text"}])}><i>03</i>{visualCopy["text_panduan-ibadah_12"]}</span>
            <span data-cms-bindings={JSON.stringify([{path:("pageCopy./panduan-ibadah"+".text_panduan-ibadah_13"),kind:"text"}])}><i>04</i>{visualCopy["text_panduan-ibadah_13"]}</span>
          </div>
          <Link className="button button-dark" href={visualCopy["href_panduan-ibadah_14"]} data-cms-bindings={JSON.stringify([{path:("pageCopy./panduan-ibadah"+".href_panduan-ibadah_14"),kind:"href"},{path:("pageCopy./panduan-ibadah"+".text_panduan-ibadah_15"),kind:"text"}])}>{visualCopy["text_panduan-ibadah_15"]}<span>↓</span></Link>
        </div>
        <div className="prayer-guide-hero-art" {...background} aria-label="Ilustrasi Al-Qur’an dan ruang ibadah" role="img">
          <div className="prayer-art-medallion">۞</div>
          <div className="prayer-art-caption"><span data-cms-bindings={JSON.stringify([{path:("pageCopy./panduan-ibadah"+".text_panduan-ibadah_16"),kind:"text"}])}>{visualCopy["text_panduan-ibadah_16"]}</span><strong data-cms-bindings={JSON.stringify([{path:("pageCopy./panduan-ibadah"+".text_panduan-ibadah_17"),kind:"text"},{path:("pageCopy./panduan-ibadah"+".text_panduan-ibadah_18"),kind:"text"}])}>{visualCopy["text_panduan-ibadah_17"]}<br />{visualCopy["text_panduan-ibadah_18"]}</strong></div>
          <div className="prayer-art-chip prayer-art-chip-one" data-cms-bindings={JSON.stringify([{path:("pageCopy./panduan-ibadah"+".text_panduan-ibadah_19"),kind:"text"}])}>{visualCopy["text_panduan-ibadah_19"]}</div>
          <div className="prayer-art-chip prayer-art-chip-two" data-cms-bindings={JSON.stringify([{path:("pageCopy./panduan-ibadah"+".text_panduan-ibadah_20"),kind:"text"}])}>{visualCopy["text_panduan-ibadah_20"]}</div>
          <div className="prayer-art-chip prayer-art-chip-three" data-cms-bindings={JSON.stringify([{path:("pageCopy./panduan-ibadah"+".text_panduan-ibadah_21"),kind:"text"}])}>{visualCopy["text_panduan-ibadah_21"]}</div>
        </div>
      </section>

      <section className="prayer-guide-content" id="materi-panduan">
        <div className="prayer-guide-heading"><p className="eyebrow" data-cms-bindings={JSON.stringify([{path:("pageCopy./panduan-ibadah"+".text_panduan-ibadah_22"),kind:"text"}])}>{visualCopy["text_panduan-ibadah_22"]}</p><h2 data-cms-bindings={JSON.stringify([{path:("pageCopy./panduan-ibadah"+".text_panduan-ibadah_23"),kind:"text"}])}>{visualCopy["text_panduan-ibadah_23"]}</h2><p data-cms-bindings={JSON.stringify([{path:("pageCopy./panduan-ibadah"+".text_panduan-ibadah_24"),kind:"text"}])}>{visualCopy["text_panduan-ibadah_24"]}</p></div>
        <GuideLibrary />
        <div className="prayer-guide-note"><span data-cms-bindings={JSON.stringify([{path:("pageCopy./panduan-ibadah"+".text_panduan-ibadah_25"),kind:"text"}])}>{visualCopy["text_panduan-ibadah_25"]}</span><p data-cms-bindings={JSON.stringify([{path:("pageCopy./panduan-ibadah"+".text_panduan-ibadah_26"),kind:"text"}])}>{visualCopy["text_panduan-ibadah_26"]}</p><Link href={visualCopy["href_panduan-ibadah_27"]} data-cms-bindings={JSON.stringify([{path:("pageCopy./panduan-ibadah"+".href_panduan-ibadah_27"),kind:"href"},{path:("pageCopy./panduan-ibadah"+".text_panduan-ibadah_28"),kind:"text"}])}>{visualCopy["text_panduan-ibadah_28"]}<b>→</b></Link></div>
      </section>
      <footer className="program-page-footer"><span data-cms-bindings={JSON.stringify([{path:("pageCopy./panduan-ibadah"+".text_panduan-ibadah_29"),kind:"text"}])}>{visualCopy["text_panduan-ibadah_29"]}</span><Link href={visualCopy["href_panduan-ibadah_30"]} data-cms-bindings={JSON.stringify([{path:("pageCopy./panduan-ibadah"+".href_panduan-ibadah_30"),kind:"href"},{path:("pageCopy./panduan-ibadah"+".text_panduan-ibadah_31"),kind:"text"}])}>{visualCopy["text_panduan-ibadah_31"]}</Link></footer>
    </main>
  );
}
