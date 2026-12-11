"use client";
import { useBackground } from "../../cms/background";
import { usePageCopy } from "../../cms/page-copy";
import { useContent } from "../../cms/provider";
import { DEFAULT_CONTENT } from "../../../lib/cms/content-defaults";
import AidPublicSummary from "../../cms/aid-public-summary";

import Link from "next/link";
import BrandMark from "../../brand-mark";
import ZakatCalculator from "./calculator";



export default function ZakatPage() {
  const background=useBackground("zakat_hero");
  const visualCopy=usePageCopy("/program/zakat");
  const content=useContent("zakat",DEFAULT_CONTENT.zakat);
  return (
    <main className="program-page">
      <header className="program-page-header"><BrandMark /><div className="program-header-actions"><Link className="program-back" href={visualCopy["href_program_zakat_1"]} data-cms-bindings={JSON.stringify([{path:("pageCopy./program/zakat"+".href_program_zakat_1"),kind:"href"},{path:(("content.zakat"+".texts")+".tautan_01"),kind:"text"}])}>{content.texts.tautan_01}</Link></div></header>
      <section className="program-hero" {...background}>
        <p className="eyebrow" data-cms-bindings={JSON.stringify([{path:(("content.zakat"+".texts")+".paragraf_02"),kind:"text"}])}>{content.texts.paragraf_02}</p>
        <h1 data-cms-bindings={JSON.stringify([{path:(("content.zakat"+".texts")+".judul_03"),kind:"text"}])}>{content.texts.judul_03}<br /><em data-cms-bindings={JSON.stringify([{path:(("content.zakat"+".texts")+".teks_04"),kind:"text"}])}>{content.texts.teks_04}</em></h1>
        <p data-cms-bindings={JSON.stringify([{path:(("content.zakat"+".texts")+".paragraf_05"),kind:"text"}])}>{content.texts.paragraf_05}</p>
        <div className="program-hero-actions">
          <a className="button button-dark" href={visualCopy["href_program_zakat_2"]} data-cms-bindings={JSON.stringify([{path:("pageCopy./program/zakat"+".href_program_zakat_2"),kind:"href"},{path:(("content.zakat"+".texts")+".tautan_06"),kind:"text"}])}>{content.texts.tautan_06}<span>↓</span></a>
          <Link className="button button-outline" href={visualCopy["href_program_zakat_3"]} data-cms-bindings={JSON.stringify([{path:("pageCopy./program/zakat"+".href_program_zakat_3"),kind:"href"},{path:(("content.zakat"+".texts")+".tautan_07"),kind:"text"}])}>{content.texts.tautan_07}</Link>
        </div>
      </section>
      <section className="zakat-section" id="kalkulator">
        <ZakatCalculator />
      </section>
      <section className="program-content guide-section" id="panduan">
        <div className="program-section-heading"><p className="eyebrow" data-cms-bindings={JSON.stringify([{path:(("content.zakat"+".texts")+".paragraf_08"),kind:"text"}])}>{content.texts.paragraf_08}</p><h2 data-cms-bindings={JSON.stringify([{path:(("content.zakat"+".texts")+".judul_09"),kind:"text"}])}>{content.texts.judul_09}</h2></div>
        <div className="guide-grid">
          <article><span>01</span><h3 data-cms-bindings={JSON.stringify([{path:(("content.zakat"+".texts")+".judul_10"),kind:"text"}])}>{content.texts.judul_10}</h3><p data-cms-bindings={JSON.stringify([{path:(("content.zakat"+".texts")+".paragraf_11"),kind:"text"}])}>{content.texts.paragraf_11}</p></article>
          <article><span>02</span><h3 data-cms-bindings={JSON.stringify([{path:(("content.zakat"+".texts")+".judul_12"),kind:"text"}])}>{content.texts.judul_12}</h3><p data-cms-bindings={JSON.stringify([{path:(("content.zakat"+".texts")+".paragraf_13"),kind:"text"}])}>{content.texts.paragraf_13}</p></article>
          <article><span>03</span><h3 data-cms-bindings={JSON.stringify([{path:(("content.zakat"+".texts")+".judul_14"),kind:"text"}])}>{content.texts.judul_14}</h3><p data-cms-bindings={JSON.stringify([{path:(("content.zakat"+".texts")+".paragraf_15"),kind:"text"}])}>{content.texts.paragraf_15}</p></article>
        </div>
      </section>
      <AidPublicSummary program="zakat" />
      <section className="program-content report-section" id="laporan">
        <div><p className="eyebrow" data-cms-bindings={JSON.stringify([{path:(("content.zakat"+".texts")+".paragraf_16"),kind:"text"}])}>{content.texts.paragraf_16}</p><h2 data-cms-bindings={JSON.stringify([{path:(("content.zakat"+".texts")+".judul_17"),kind:"text"}])}>{content.texts.judul_17}</h2><p data-cms-bindings={JSON.stringify([{path:(("content.zakat"+".texts")+".paragraf_18"),kind:"text"}])}>{content.texts.paragraf_18}</p></div>
        <div className="report-actions"><a className="button button-dark" href={visualCopy["href_program_zakat_4"]} data-cms-bindings={JSON.stringify([{path:("pageCopy./program/zakat"+".href_program_zakat_4"),kind:"href"},{path:(("content.zakat"+".texts")+".tautan_19"),kind:"text"}])}>{content.texts.tautan_19}<span>→</span></a></div>
      </section>
      <footer className="program-page-footer"><span data-cms-bindings={JSON.stringify([{path:(("content.zakat"+".texts")+".teks_20"),kind:"text"}])}>{content.texts.teks_20}</span><Link href={visualCopy["href_program_zakat_5"]} data-cms-bindings={JSON.stringify([{path:("pageCopy./program/zakat"+".href_program_zakat_5"),kind:"href"},{path:(("content.zakat"+".texts")+".tautan_21"),kind:"text"}])}>{content.texts.tautan_21}</Link></footer>
    </main>
  );
}
