"use client";
import { useBackground } from "../cms/background";
import { usePageCopy } from "../cms/page-copy";

import Link from "next/link";
import BrandMark from "../brand-mark";
import AgendaCalendar from "./agenda-calendar";



export default function KegiatanPage() {
  const background=useBackground("agenda_poster");
  const visualCopy=usePageCopy("/kegiatan");
  return (
    <main className="agenda-page">
      <header className="program-page-header agenda-header">
        <BrandMark />
        <Link className="program-back" href={visualCopy["href_kegiatan_1"]} data-cms-bindings={JSON.stringify([{path:("pageCopy./kegiatan"+".href_kegiatan_1"),kind:"href"},{path:("pageCopy./kegiatan"+".text_kegiatan_2"),kind:"text"}])}>{visualCopy["text_kegiatan_2"]}</Link>
      </header>
      <section className="agenda-poster" {...background}>
        <div className="agenda-top-ribbon"><span data-cms-bindings={JSON.stringify([{path:("pageCopy./kegiatan"+".text_kegiatan_3"),kind:"text"}])}>{visualCopy["text_kegiatan_3"]}</span><span data-cms-bindings={JSON.stringify([{path:("pageCopy./kegiatan"+".text_kegiatan_4"),kind:"text"}])}>{visualCopy["text_kegiatan_4"]}</span></div>
        <div className="agenda-heading">
          <p className="eyebrow" data-cms-bindings={JSON.stringify([{path:("pageCopy./kegiatan"+".text_kegiatan_5"),kind:"text"}])}>{visualCopy["text_kegiatan_5"]}</p>
          <h1 data-cms-bindings={JSON.stringify([{path:("pageCopy./kegiatan"+".text_kegiatan_6"),kind:"text"}])}>{visualCopy["text_kegiatan_6"]}<em data-cms-bindings={JSON.stringify([{path:("pageCopy./kegiatan"+".text_kegiatan_7"),kind:"text"}])}>{visualCopy["text_kegiatan_7"]}</em></h1>
          <p data-cms-bindings={JSON.stringify([{path:("pageCopy./kegiatan"+".text_kegiatan_8"),kind:"text"}])}>{visualCopy["text_kegiatan_8"]}</p>
        </div>
        <AgendaCalendar />
        <div className="agenda-note"><span className="agenda-note-mark">✳</span><p data-cms-bindings={JSON.stringify([{path:("pageCopy./kegiatan"+".text_kegiatan_9"),kind:"text"}])}>{visualCopy["text_kegiatan_9"]}</p><Link href={visualCopy["href_kegiatan_10"]} data-cms-bindings={JSON.stringify([{path:("pageCopy./kegiatan"+".href_kegiatan_10"),kind:"href"},{path:("pageCopy./kegiatan"+".text_kegiatan_11"),kind:"text"}])}>{visualCopy["text_kegiatan_11"]}<b>↗</b></Link></div>
        <footer className="agenda-page-footer"><span data-cms-bindings={JSON.stringify([{path:("pageCopy./kegiatan"+".text_kegiatan_12"),kind:"text"}])}>{visualCopy["text_kegiatan_12"]}</span><span data-cms-bindings={JSON.stringify([{path:("pageCopy./kegiatan"+".text_kegiatan_13"),kind:"text"}])}>{visualCopy["text_kegiatan_13"]}</span></footer>
      </section>
    </main>
  );
}
