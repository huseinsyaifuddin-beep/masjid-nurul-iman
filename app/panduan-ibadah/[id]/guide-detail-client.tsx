"use client";
import { useBackground } from "../../cms/background";
import { visualIndexOf } from "../../../lib/cms/visual-editing";
import { usePageCopy } from "../../cms/page-copy";

import Link from "next/link";
import { useParams } from "next/navigation";
import BrandMark from "../../brand-mark";
import { guides as defaultGuides } from "../../../lib/cms/guide-data";
import { useContent } from "../../cms/provider";
import { useCmsPreview } from "../../cms/preview-context";
import { hasGuideReading } from "../../../lib/cms/guide-editing";
import "../guide-editor.css";

export default function PrayerGuideDetailPage({guideId}:{guideId?:string} = {}) {
  const background=useBackground("guide_detail");
  const visualCopy=usePageCopy("/panduan-ibadah");
  const guides=useContent("guides",defaultGuides);
  const { editable }=useCmsPreview();
  const { id: routeId } = useParams<{ id: string }>();
  const id=guideId||routeId;
  const guide = guides.find((item) => item.number === id);
  const guidePath=`content.guides.${guide ? visualIndexOf(guides,guide) : -1}`;
  const steps=(guide?.steps||[]).map((text,index)=>({text,index})).filter(item=>editable||item.text.trim());
  const readings=(guide?.readings||[]).map((reading,index)=>({reading,index})).filter(item=>editable||hasGuideReading(item.reading));
  const binding=(path:string)=>JSON.stringify([{path,kind:"text"}]);

  if (!guide) {
    return (
      <main className="guide-detail-page">
        <header className="program-page-header prayer-guide-header"><BrandMark /><Link className="program-back" href={visualCopy["href_guide_detail_client_1"]} data-cms-bindings={JSON.stringify([{path:("pageCopy./panduan-ibadah"+".href_guide_detail_client_1"),kind:"href"},{path:("pageCopy./panduan-ibadah"+".text_guide_detail_client_2"),kind:"text"}])}>{visualCopy["text_guide_detail_client_2"]}</Link></header>
        <section className="guide-detail-missing"><p className="eyebrow" data-cms-bindings={JSON.stringify([{path:("pageCopy./panduan-ibadah"+".text_guide_detail_client_3"),kind:"text"}])}>{visualCopy["text_guide_detail_client_3"]}</p><h1 data-cms-bindings={JSON.stringify([{path:("pageCopy./panduan-ibadah"+".text_guide_detail_client_4"),kind:"text"}])}>{visualCopy["text_guide_detail_client_4"]}</h1><Link className="button button-dark" href={visualCopy["href_guide_detail_client_5"]} data-cms-bindings={JSON.stringify([{path:("pageCopy./panduan-ibadah"+".href_guide_detail_client_5"),kind:"href"},{path:("pageCopy./panduan-ibadah"+".text_guide_detail_client_6"),kind:"text"}])}>{visualCopy["text_guide_detail_client_6"]}</Link></section>
      </main>
    );
  }

  return (
    <main className="guide-detail-page">
      <header className="program-page-header prayer-guide-header">
        <BrandMark />
        <Link className="program-back" href={visualCopy["href_guide_detail_client_7"]} data-cms-bindings={JSON.stringify([{path:("pageCopy./panduan-ibadah"+".href_guide_detail_client_7"),kind:"href"},{path:("pageCopy./panduan-ibadah"+".text_guide_detail_client_8"),kind:"text"}])}>{visualCopy["text_guide_detail_client_8"]}</Link>
      </header>

      <article className="guide-detail-poster" {...background}>
        <div className="guide-detail-poster-head">
          <span className="guide-detail-seal" aria-hidden="true">☾</span>
          <span data-cms-bindings={JSON.stringify([{path:("pageCopy./panduan-ibadah"+".text_guide_detail_client_9"),kind:"text"}])}>{visualCopy["text_guide_detail_client_9"]}<small data-cms-bindings={JSON.stringify([{path:("pageCopy./panduan-ibadah"+".text_guide_detail_client_10"),kind:"text"}])}>{visualCopy["text_guide_detail_client_10"]}</small></span>
          <span className="guide-detail-number">{guide.number}</span>
        </div>

        <header className="guide-detail-title-block">
          <p className="eyebrow" data-cms-bindings={JSON.stringify([{path:(("content.guides"+"."+visualIndexOf(guides,guide))+".category"),kind:"text"},{path:(("content.guides"+"."+visualIndexOf(guides,guide))+".tag"),kind:"text"}])}>{guide.category} · {guide.tag}</p>
          <h1 data-cms-bindings={JSON.stringify([{path:(("content.guides"+"."+visualIndexOf(guides,guide))+".title"),kind:"text"}])}>{guide.title}</h1>
          {(guide.description||editable)&&<p data-guide-empty={!guide.description.trim()} data-cms-bindings={binding(guidePath+".description")}>{guide.description||(editable?"Klik untuk menambahkan pengantar singkat panduan":"")}</p>}
          <span className="guide-detail-rule" aria-hidden="true"><i /></span>
        </header>

        {editable&&<div className="guide-detail-editor-tools"><p>Klik bagian poster untuk mengisi. Pisahkan langkah, bacaan Arab, latin, dan arti.</p><div><button type="button" data-cms-guide-action="edit" data-guide-number={guide.number}>Susun panduan</button><button type="button" data-cms-guide-action="step" data-guide-number={guide.number}>+ Tambah langkah</button><button type="button" data-cms-guide-action="reading" data-guide-number={guide.number}>+ Tambah bacaan</button></div></div>}

        {steps.length>0 && (
          <section className="guide-detail-section">
            <h2 data-cms-bindings={JSON.stringify([{path:("pageCopy./panduan-ibadah"+".text_guide_detail_client_11"),kind:"text"}])}><span>1</span>{visualCopy["text_guide_detail_client_11"]}</h2>
            <ol className="guide-detail-steps">{steps.map(({text,index},position) => <li key={index}><span>{String(position + 1).padStart(2, "0")}</span><p data-guide-empty={!text.trim()} data-cms-bindings={binding(`${guidePath}.steps.${index}`)}>{text||(editable?"Klik untuk mengisi langkah atau penjelasan singkat. Bacaan doa ditulis pada kotak bacaan di bawah.":"")}</p></li>)}</ol>
          </section>
        )}

        {readings.map(({reading,index},position) => (
          <section className="guide-detail-section guide-detail-reading" key={index}>
            <h2 data-guide-empty={!reading.title.trim()} data-cms-bindings={binding(`${guidePath}.readings.${index}.title`)}><span>{(steps.length?2:1)+position}</span> {reading.title||(editable?"Klik untuk mengisi judul bacaan":"Bacaan")}</h2>
            {(reading.arabic||editable)&&<p className="guide-detail-arabic" lang={reading.arabic?"ar":undefined} dir={reading.arabic?"rtl":undefined} data-guide-empty={!reading.arabic.trim()} data-cms-bindings={binding(`${guidePath}.readings.${index}.arabic`)}>{reading.arabic||(editable?"Klik untuk menulis bacaan Arab di sini":"")}</p>}
            {(reading.latin||editable)&&<p className="guide-reading-latin" data-guide-empty={!reading.latin.trim()} data-cms-bindings={binding(`${guidePath}.readings.${index}.latin`)}>{reading.latin||(editable?"Klik untuk mengisi bacaan latin":"")}</p>}
            {(reading.meaning||editable)&&<p className="guide-reading-meaning" data-guide-empty={!reading.meaning.trim()} data-cms-bindings={binding(`${guidePath}.readings.${index}.meaning`)}>{reading.meaning||(editable?"Klik untuk mengisi arti / terjemahan":"")}</p>}
            {(reading.note||editable)&&<p className="guide-reading-note" data-guide-empty={!reading.note?.trim()} data-cms-bindings={binding(`${guidePath}.readings.${index}.note`)}>{reading.note||(editable?"Catatan bacaan (opsional)":"")}</p>}
          </section>
        ))}

        {(guide.note||editable)&&<aside className="guide-detail-note"><strong data-cms-bindings={JSON.stringify([{path:("pageCopy./panduan-ibadah"+".text_guide_detail_client_12"),kind:"text"}])}>{visualCopy["text_guide_detail_client_12"]}</strong><p data-guide-empty={!guide.note?.trim()} data-cms-bindings={binding(guidePath+".note")}>{guide.note||(editable?"Klik untuk menambahkan catatan panduan (opsional)":"")}</p></aside>}

        <footer className="guide-detail-source"><span data-cms-bindings={JSON.stringify([{path:("pageCopy./panduan-ibadah"+".text_guide_detail_client_13"),kind:"text"}])}>{visualCopy["text_guide_detail_client_13"]}</span><p data-guide-empty={!guide.source.trim()} data-cms-bindings={binding(guidePath+".source")}>{guide.source||(editable?"Klik untuk mencantumkan sumber rujukan, judul artikel, dan tautannya.":"")}</p><small data-cms-bindings={JSON.stringify([{path:("pageCopy./panduan-ibadah"+".text_guide_detail_client_14"),kind:"text"}])}>{visualCopy["text_guide_detail_client_14"]}</small></footer>
      </article>

      <nav className="guide-detail-bottom-nav" aria-label="Navigasi panduan">
        <Link href={visualCopy["href_guide_detail_client_15"]} data-cms-bindings={JSON.stringify([{path:("pageCopy./panduan-ibadah"+".href_guide_detail_client_15"),kind:"href"},{path:("pageCopy./panduan-ibadah"+".text_guide_detail_client_16"),kind:"text"}])}>{visualCopy["text_guide_detail_client_16"]}</Link>
        <Link href={visualCopy["href_guide_detail_client_17"]} data-cms-bindings={JSON.stringify([{path:("pageCopy./panduan-ibadah"+".href_guide_detail_client_17"),kind:"href"},{path:("pageCopy./panduan-ibadah"+".text_guide_detail_client_18"),kind:"text"}])}>{visualCopy["text_guide_detail_client_18"]}<span>↗</span></Link>
      </nav>
    </main>
  );
}
