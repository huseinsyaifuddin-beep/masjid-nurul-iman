"use client";
import { useBackground } from "../../cms/background";
import { visualIndexOf } from "../../../lib/cms/visual-editing";
import { usePageCopy } from "../../cms/page-copy";
import { useContent } from "../../cms/provider";
import { DEFAULT_CONTENT } from "../../../lib/cms/content-defaults";

import Link from "next/link";
import BrandMark from "../../brand-mark";







function LineIcon({ name }: { name: string }) {
  const paths: Record<string, React.ReactNode> = {
    prayer: <><path d="M12 3v18M5 8h14M7 8l-3 5h6L7 8Zm10 0-3 5h6l-3-5ZM8 21h8" /></>,
    book: <><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v16H6.5A2.5 2.5 0 0 0 4 21.5v-16Z" /><path d="M4 17.5A2.5 2.5 0 0 1 6.5 15H20M8 7h8M8 10h7" /></>,
    heart: <><path d="M20.8 8.8c0 5.2-8.8 11-8.8 11s-8.8-5.8-8.8-11A4.8 4.8 0 0 1 12 6.1a4.8 4.8 0 0 1 8.8 2.7Z" /></>,
    people: <><circle cx="9" cy="8" r="3" /><path d="M3.5 20v-1.5a5.5 5.5 0 0 1 11 0V20M16 5.5a3 3 0 0 1 0 5.8M17 14a4.5 4.5 0 0 1 3.5 4.4V20" /></>,
  };

  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.55" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]}</svg>;
}

export default function FacilitiesPage() {
  const background=useBackground("facilities_poster");
  const visualCopy=usePageCopy("/tentang/fasilitas");
  const content=useContent("facilities",DEFAULT_CONTENT.facilities);
  const services=content.services;
  const highlights=content.highlights;
  return (
    <main className="facility-page">
      <header className="program-page-header facility-header">
        <BrandMark />
        <Link className="program-back" href={visualCopy["href_tentang_fasilitas_1"]} data-cms-bindings={JSON.stringify([{path:("pageCopy./tentang/fasilitas"+".href_tentang_fasilitas_1"),kind:"href"},{path:(("content.facilities"+".texts")+".tautan_01"),kind:"text"}])}>{content.texts.tautan_01}</Link>
      </header>

      <section className="facility-poster" {...background}>
        <div className="facility-kicker"><span data-cms-bindings={JSON.stringify([{path:(("content.facilities"+".texts")+".teks_02"),kind:"text"}])}>{content.texts.teks_02}</span><span data-cms-bindings={JSON.stringify([{path:(("content.facilities"+".texts")+".teks_03"),kind:"text"}])}>{content.texts.teks_03}</span></div>
        <div className="facility-intro">
          <p className="eyebrow" data-cms-bindings={JSON.stringify([{path:(("content.facilities"+".texts")+".paragraf_04"),kind:"text"}])}>{content.texts.paragraf_04}</p>
          <h1 data-cms-bindings={JSON.stringify([{path:(("content.facilities"+".texts")+".judul_05"),kind:"text"}])}>{content.texts.judul_05}<br /><em data-cms-bindings={JSON.stringify([{path:(("content.facilities"+".texts")+".teks_06"),kind:"text"}])}>{content.texts.teks_06}</em></h1>
          <p data-cms-bindings={JSON.stringify([{path:(("content.facilities"+".texts")+".paragraf_07"),kind:"text"}])}>{content.texts.paragraf_07}</p>
        </div>

        <div className="facility-highlight-grid">
          {highlights.map((item) => (
            <article className="facility-highlight" key={item.no}>
              <span className="facility-highlight-no" data-cms-bindings={JSON.stringify([{path:((("content.facilities"+".highlights")+"."+visualIndexOf(content.highlights,item))+".no"),kind:"text"}])}>{item.no}</span>
              <div><h2 data-cms-bindings={JSON.stringify([{path:((("content.facilities"+".highlights")+"."+visualIndexOf(content.highlights,item))+".title"),kind:"text"}])}>{item.title}</h2><p data-cms-bindings={JSON.stringify([{path:((("content.facilities"+".highlights")+"."+visualIndexOf(content.highlights,item))+".text"),kind:"text"}])}>{item.text}</p></div>
              <span className="facility-highlight-arrow" aria-hidden="true">↗</span>
            </article>
          ))}
        </div>

        <section className="facility-feature" aria-labelledby="facility-feature-title">
          <div style={{backgroundImage:`url(${JSON.stringify(content.photoUrl)})`}} className="facility-feature-photo" role="img" aria-label="Suasana arsitektur masjid" data-cms-bindings={JSON.stringify([{path:("content.facilities"+".photoUrl"),kind:"image"}])} />
          <div className="facility-feature-copy">
            <span className="facility-label" data-cms-bindings={JSON.stringify([{path:(("content.facilities"+".texts")+".teks_08"),kind:"text"}])}>{content.texts.teks_08}</span>
            <h2 id="facility-feature-title" data-cms-bindings={JSON.stringify([{path:(("content.facilities"+".texts")+".judul_09"),kind:"text"}])}>{content.texts.judul_09}</h2>
            <p data-cms-bindings={JSON.stringify([{path:(("content.facilities"+".texts")+".paragraf_10"),kind:"text"}])}>{content.texts.paragraf_10}</p>
            <div className="facility-feature-actions">
              <Link className="button button-dark" href={visualCopy["href_tentang_fasilitas_2"]} data-cms-bindings={JSON.stringify([{path:("pageCopy./tentang/fasilitas"+".href_tentang_fasilitas_2"),kind:"href"},{path:(("content.facilities"+".texts")+".tautan_11"),kind:"text"}])}>{content.texts.tautan_11}<span>→</span></Link>
              <Link href={visualCopy["href_tentang_fasilitas_3"]} data-cms-bindings={JSON.stringify([{path:("pageCopy./tentang/fasilitas"+".href_tentang_fasilitas_3"),kind:"href"},{path:(("content.facilities"+".texts")+".tautan_12"),kind:"text"}])}>{content.texts.tautan_12}<span>↗</span></Link>
            </div>
          </div>
        </section>

        <div className="facility-benefits" aria-label="Layanan masjid">
          <div><span className="facility-benefit-icon">◷</span><strong data-cms-bindings={JSON.stringify([{path:(("content.facilities"+".texts")+".teks_13"),kind:"text"}])}>{content.texts.teks_13}</strong><small data-cms-bindings={JSON.stringify([{path:(("content.facilities"+".texts")+".teks_14"),kind:"text"}])}>{content.texts.teks_14}</small></div>
          <div><span className="facility-benefit-icon">⌂</span><strong data-cms-bindings={JSON.stringify([{path:(("content.facilities"+".texts")+".teks_15"),kind:"text"}])}>{content.texts.teks_15}</strong><small data-cms-bindings={JSON.stringify([{path:(("content.facilities"+".texts")+".teks_16"),kind:"text"}])}>{content.texts.teks_16}</small></div>
          <div><span className="facility-benefit-icon">♡</span><strong data-cms-bindings={JSON.stringify([{path:(("content.facilities"+".texts")+".teks_17"),kind:"text"}])}>{content.texts.teks_17}</strong><small data-cms-bindings={JSON.stringify([{path:(("content.facilities"+".texts")+".teks_18"),kind:"text"}])}>{content.texts.teks_18}</small></div>
          <div><span className="facility-benefit-icon">✳</span><strong data-cms-bindings={JSON.stringify([{path:(("content.facilities"+".texts")+".teks_19"),kind:"text"}])}>{content.texts.teks_19}</strong><small data-cms-bindings={JSON.stringify([{path:(("content.facilities"+".texts")+".teks_20"),kind:"text"}])}>{content.texts.teks_20}</small></div>
        </div>

        <section className="facility-services" aria-labelledby="facility-services-title">
          <div className="facility-services-heading">
            <div><p className="eyebrow" data-cms-bindings={JSON.stringify([{path:(("content.facilities"+".texts")+".paragraf_21"),kind:"text"}])}>{content.texts.paragraf_21}</p><h2 id="facility-services-title" data-cms-bindings={JSON.stringify([{path:(("content.facilities"+".texts")+".judul_22"),kind:"text"}])}>{content.texts.judul_22}</h2></div>
            <p data-cms-bindings={JSON.stringify([{path:(("content.facilities"+".texts")+".paragraf_23"),kind:"text"}])}>{content.texts.paragraf_23}</p>
          </div>
          <div className="facility-service-grid">
            {services.map((item) => (
              <article className="facility-service-card" key={item.no}>
                <div className="facility-service-card-top"><span className="facility-service-icon"><LineIcon name={item.icon} /></span><span data-cms-bindings={JSON.stringify([{path:((("content.facilities"+".services")+"."+visualIndexOf(content.services,item))+".no"),kind:"text"}])}>{item.no}</span></div>
                <h3 data-cms-bindings={JSON.stringify([{path:((("content.facilities"+".services")+"."+visualIndexOf(content.services,item))+".title"),kind:"text"}])}>{item.title}</h3>
                <p data-cms-bindings={JSON.stringify([{path:((("content.facilities"+".services")+"."+visualIndexOf(content.services,item))+".text"),kind:"text"}])}>{item.text}</p>
                <Link href={item.href} data-cms-bindings={JSON.stringify([{path:((("content.facilities"+".services")+"."+visualIndexOf(content.services,item))+".href"),kind:"href"},{path:((("content.facilities"+".services")+"."+visualIndexOf(content.services,item))+".action"),kind:"text"}])}>{item.action}<span aria-hidden="true">↗</span></Link>
              </article>
            ))}
          </div>
        </section>

        <div className="facility-cta">
          <div><span data-cms-bindings={JSON.stringify([{path:(("content.facilities"+".texts")+".teks_24"),kind:"text"}])}>{content.texts.teks_24}</span><h2 data-cms-bindings={JSON.stringify([{path:(("content.facilities"+".texts")+".judul_25"),kind:"text"}])}>{content.texts.judul_25}</h2><p data-cms-bindings={JSON.stringify([{path:(("content.facilities"+".texts")+".paragraf_26"),kind:"text"}])}>{content.texts.paragraf_26}</p></div>
          <Link className="button button-gold" href={visualCopy["href_tentang_fasilitas_4"]} data-cms-bindings={JSON.stringify([{path:("pageCopy./tentang/fasilitas"+".href_tentang_fasilitas_4"),kind:"href"},{path:(("content.facilities"+".texts")+".tautan_27"),kind:"text"}])}>{content.texts.tautan_27}<span>→</span></Link>
        </div>
      </section>
    </main>
  );
}
