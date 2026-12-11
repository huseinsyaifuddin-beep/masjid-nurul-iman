"use client";
import { useBackground } from "../../cms/background";
import { visualIndexOf } from "../../../lib/cms/visual-editing";
import { usePageCopy } from "../../cms/page-copy";
import { useContent } from "../../cms/provider";
import { DEFAULT_CONTENT } from "../../../lib/cms/content-defaults";
import AidPublicSummary from "../../cms/aid-public-summary";

import Link from "next/link";
import BrandMark from "../../brand-mark";





export default function QurbanPage() {
  const background=useBackground("qurban_hero");
  const visualCopy=usePageCopy("/program/qurban");
  const content=useContent("qurban",DEFAULT_CONTENT.qurban);
  const packages=content.packages;
  return (
    <main className="program-page">
      <header className="program-page-header"><BrandMark /><div className="program-header-actions"><Link className="program-back" href={visualCopy["href_program_qurban_1"]} data-cms-bindings={JSON.stringify([{path:("pageCopy./program/qurban"+".href_program_qurban_1"),kind:"href"},{path:(("content.qurban"+".texts")+".tautan_01"),kind:"text"}])}>{content.texts.tautan_01}</Link></div></header>
      <section className="program-hero qurban-hero" {...background}>
        <p className="eyebrow" data-cms-bindings={JSON.stringify([{path:(("content.qurban"+".texts")+".paragraf_02"),kind:"text"}])}>{content.texts.paragraf_02}</p>
        <h1 data-cms-bindings={JSON.stringify([{path:(("content.qurban"+".texts")+".judul_03"),kind:"text"}])}>{content.texts.judul_03}<br /><em data-cms-bindings={JSON.stringify([{path:(("content.qurban"+".texts")+".teks_04"),kind:"text"}])}>{content.texts.teks_04}</em></h1>
        <p data-cms-bindings={JSON.stringify([{path:(("content.qurban"+".texts")+".paragraf_05"),kind:"text"}])}>{content.texts.paragraf_05}</p>
        <div className="program-hero-actions">
          <a className="button button-dark" href={visualCopy["href_program_qurban_2"]} data-cms-bindings={JSON.stringify([{path:("pageCopy./program/qurban"+".href_program_qurban_2"),kind:"href"},{path:(("content.qurban"+".texts")+".tautan_06"),kind:"text"}])}>{content.texts.tautan_06}<span>↓</span></a>
          <Link className="button button-outline" href={visualCopy["href_program_qurban_3"]} data-cms-bindings={JSON.stringify([{path:("pageCopy./program/qurban"+".href_program_qurban_3"),kind:"href"},{path:(("content.qurban"+".texts")+".tautan_07"),kind:"text"}])}>{content.texts.tautan_07}</Link>
        </div>
      </section>
      <section className="program-content" id="paket">
        <div className="program-section-heading"><p className="eyebrow" data-cms-bindings={JSON.stringify([{path:(("content.qurban"+".texts")+".paragraf_08"),kind:"text"}])}>{content.texts.paragraf_08}</p><h2 data-cms-bindings={JSON.stringify([{path:(("content.qurban"+".texts")+".judul_09"),kind:"text"}])}>{content.texts.judul_09}</h2><p data-cms-bindings={JSON.stringify([{path:(("content.qurban"+".texts")+".paragraf_10"),kind:"text"}])}>{content.texts.paragraf_10}</p></div>
        <div className="qurban-packages">
          {packages.map((item) => <article className="qurban-package" id={item.id} key={item.id}><span data-cms-bindings={JSON.stringify([{path:((("content.qurban"+".packages")+"."+visualIndexOf(content.packages,item))+".number"),kind:"text"}])}>{item.number}</span><h3 data-cms-bindings={JSON.stringify([{path:((("content.qurban"+".packages")+"."+visualIndexOf(content.packages,item))+".title"),kind:"text"}])}>{item.title}</h3><p data-cms-bindings={JSON.stringify([{path:((("content.qurban"+".packages")+"."+visualIndexOf(content.packages,item))+".description"),kind:"text"}])}>{item.description}</p><a href={`mailto:kontak@masjidnuruliman.id?subject=Informasi%20${encodeURIComponent(item.title)}`} data-cms-bindings={JSON.stringify([{path:(("content.qurban"+".texts")+".tautan_11"),kind:"text"}])}>{content.texts.tautan_11}<b>→</b></a></article>)}
        </div>
      </section>
      <section className="program-content guide-section" id="alur">
        <div className="program-section-heading"><p className="eyebrow" data-cms-bindings={JSON.stringify([{path:(("content.qurban"+".texts")+".paragraf_12"),kind:"text"}])}>{content.texts.paragraf_12}</p><h2 data-cms-bindings={JSON.stringify([{path:(("content.qurban"+".texts")+".judul_13"),kind:"text"}])}>{content.texts.judul_13}</h2></div>
        <div className="guide-grid qurban-steps">
          <article><span>01</span><h3 data-cms-bindings={JSON.stringify([{path:(("content.qurban"+".texts")+".judul_14"),kind:"text"}])}>{content.texts.judul_14}</h3><p data-cms-bindings={JSON.stringify([{path:(("content.qurban"+".texts")+".paragraf_15"),kind:"text"}])}>{content.texts.paragraf_15}</p></article>
          <article><span>02</span><h3 data-cms-bindings={JSON.stringify([{path:(("content.qurban"+".texts")+".judul_16"),kind:"text"}])}>{content.texts.judul_16}</h3><p data-cms-bindings={JSON.stringify([{path:(("content.qurban"+".texts")+".paragraf_17"),kind:"text"}])}>{content.texts.paragraf_17}</p></article>
          <article><span>03</span><h3 data-cms-bindings={JSON.stringify([{path:(("content.qurban"+".texts")+".judul_18"),kind:"text"}])}>{content.texts.judul_18}</h3><p data-cms-bindings={JSON.stringify([{path:(("content.qurban"+".texts")+".paragraf_19"),kind:"text"}])}>{content.texts.paragraf_19}</p></article>
        </div>
      </section>
      <AidPublicSummary program="qurban" />
      <section className="program-content report-section" id="laporan">
        <div><p className="eyebrow" data-cms-bindings={JSON.stringify([{path:(("content.qurban"+".texts")+".paragraf_20"),kind:"text"}])}>{content.texts.paragraf_20}</p><h2 data-cms-bindings={JSON.stringify([{path:(("content.qurban"+".texts")+".judul_21"),kind:"text"}])}>{content.texts.judul_21}</h2><p data-cms-bindings={JSON.stringify([{path:(("content.qurban"+".texts")+".paragraf_22"),kind:"text"}])}>{content.texts.paragraf_22}</p></div>
        <div className="report-actions"><a className="button button-dark" href={visualCopy["href_program_qurban_4"]} data-cms-bindings={JSON.stringify([{path:("pageCopy./program/qurban"+".href_program_qurban_4"),kind:"href"},{path:(("content.qurban"+".texts")+".tautan_23"),kind:"text"}])}>{content.texts.tautan_23}<span>→</span></a></div>
      </section>
      <footer className="program-page-footer"><span data-cms-bindings={JSON.stringify([{path:(("content.qurban"+".texts")+".teks_24"),kind:"text"}])}>{content.texts.teks_24}</span><Link href={visualCopy["href_program_qurban_5"]} data-cms-bindings={JSON.stringify([{path:("pageCopy./program/qurban"+".href_program_qurban_5"),kind:"href"},{path:(("content.qurban"+".texts")+".tautan_25"),kind:"text"}])}>{content.texts.tautan_25}</Link></footer>
    </main>
  );
}
