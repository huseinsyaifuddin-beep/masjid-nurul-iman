"use client";
import { useBackground } from "../../cms/background";
import { usePageCopy } from "../../cms/page-copy";
import { useContent } from "../../cms/provider";
import { DEFAULT_CONTENT } from "../../../lib/cms/content-defaults";

import Link from "next/link";
import BrandMark from "../../brand-mark";



// Ganti URL foto contoh di bawah dengan path foto lokal milik masjid bila sudah tersedia.



export default function HistoryPage() {
  const background=useBackground("history_poster");
  const visualCopy=usePageCopy("/tentang/sejarah");
  const content=useContent("history",DEFAULT_CONTENT.history);
  return (
    <main className="history-page" {...background}>
      <header className="program-page-header history-header">
        <BrandMark />
        <Link className="program-back" href={visualCopy["href_tentang_sejarah_1"]} data-cms-bindings={JSON.stringify([{path:("pageCopy./tentang/sejarah"+".href_tentang_sejarah_1"),kind:"href"},{path:(("content.history"+".texts")+".tautan_01"),kind:"text"}])}>{content.texts.tautan_01}</Link>
      </header>

      <article className="history-sheet">
        <div className="history-masthead"><span data-cms-bindings={JSON.stringify([{path:(("content.history"+".texts")+".teks_02"),kind:"text"},{path:(("content.history"+".texts")+".teks_03"),kind:"text"}])}>{content.texts.teks_02}<b>·</b>{content.texts.teks_03}</span><span data-cms-bindings={JSON.stringify([{path:(("content.history"+".texts")+".teks_04"),kind:"text"}])}>{content.texts.teks_04}<b>·</b> 01</span></div>

        <section className="history-opening" aria-labelledby="history-title">
          <div className="history-story">
            <p className="history-label" data-cms-bindings={JSON.stringify([{path:(("content.history"+".texts")+".paragraf_05"),kind:"text"}])}>{content.texts.paragraf_05}</p>
            <h1 id="history-title" data-cms-bindings={JSON.stringify([{path:(("content.history"+".texts")+".judul_06"),kind:"text"}])}>{content.texts.judul_06}<br /><em data-cms-bindings={JSON.stringify([{path:(("content.history"+".texts")+".teks_07"),kind:"text"}])}>{content.texts.teks_07}</em></h1>
            <p data-cms-bindings={JSON.stringify([{path:(("content.history"+".texts")+".paragraf_08"),kind:"text"}])}>{content.texts.paragraf_08}</p>
            <div className="history-fact"><span>01</span><div><strong data-cms-bindings={JSON.stringify([{path:(("content.history"+".texts")+".teks_09"),kind:"text"}])}>{content.texts.teks_09}</strong><p data-cms-bindings={JSON.stringify([{path:(("content.history"+".texts")+".paragraf_10"),kind:"text"}])}>{content.texts.paragraf_10}</p></div></div>
            <div className="history-fact"><span>02</span><div><strong data-cms-bindings={JSON.stringify([{path:(("content.history"+".texts")+".teks_11"),kind:"text"}])}>{content.texts.teks_11}</strong><p data-cms-bindings={JSON.stringify([{path:(("content.history"+".texts")+".paragraf_12"),kind:"text"}])}>{content.texts.paragraf_12}</p></div></div>
          </div>

          <div className="history-wordmark" aria-hidden="true"><span data-cms-bindings={JSON.stringify([{path:(("content.history"+".texts")+".teks_13"),kind:"text"}])}>{content.texts.teks_13}</span><strong data-cms-bindings={JSON.stringify([{path:(("content.history"+".texts")+".teks_14"),kind:"text"}])}>{content.texts.teks_14}</strong><strong data-cms-bindings={JSON.stringify([{path:(("content.history"+".texts")+".teks_15"),kind:"text"}])}>{content.texts.teks_15}</strong><strong data-cms-bindings={JSON.stringify([{path:(("content.history"+".texts")+".teks_16"),kind:"text"}])}>{content.texts.teks_16}</strong><i data-cms-bindings={JSON.stringify([{path:(("content.history"+".texts")+".teks_17"),kind:"text"}])}>{content.texts.teks_17}</i></div>

          <figure className="history-photo history-photo-main" style={{ backgroundImage: `url("${content.mainPhotoUrl}")` }} role="img" aria-label="Foto contoh masjid, ganti dengan foto Masjid Nurul Iman" data-cms-bindings={JSON.stringify([{path:("content.history"+".mainPhotoUrl"),kind:"image"}])}><figcaption data-cms-bindings={JSON.stringify([{path:(("content.history"+".texts")+".teks_18"),kind:"text"}])}>{content.texts.teks_18}<span data-cms-bindings={JSON.stringify([{path:(("content.history"+".texts")+".teks_19"),kind:"text"}])}>{content.texts.teks_19}</span></figcaption></figure>
        </section>

        <section className="history-profile" aria-labelledby="profile-title">
          <div className="history-profile-photo" style={{ backgroundImage: `url("${content.communityPhotoUrl}")` }} role="img" aria-label="Foto contoh kegiatan dan lingkungan masjid" data-cms-bindings={JSON.stringify([{path:("content.history"+".communityPhotoUrl"),kind:"image"}])}>
            <span data-cms-bindings={JSON.stringify([{path:(("content.history"+".texts")+".teks_20"),kind:"text"}])}>{content.texts.teks_20}</span>
            <strong data-cms-bindings={JSON.stringify([{path:(("content.history"+".texts")+".teks_21"),kind:"text"},{path:(("content.history"+".texts")+".teks_22"),kind:"text"}])}>{content.texts.teks_21}<br />{content.texts.teks_22}</strong>
          </div>
          <div className="history-profile-copy">
            <p className="history-label" data-cms-bindings={JSON.stringify([{path:(("content.history"+".texts")+".paragraf_23"),kind:"text"}])}>{content.texts.paragraf_23}</p>
            <h2 id="profile-title" data-cms-bindings={JSON.stringify([{path:(("content.history"+".texts")+".judul_24"),kind:"text"}])}>{content.texts.judul_24}</h2>
            <p data-cms-bindings={JSON.stringify([{path:(("content.history"+".texts")+".paragraf_25"),kind:"text"}])}>{content.texts.paragraf_25}</p>
            <div className="history-details">
              <div><span data-cms-bindings={JSON.stringify([{path:(("content.history"+".texts")+".teks_26"),kind:"text"}])}>{content.texts.teks_26}</span><strong data-cms-bindings={JSON.stringify([{path:(("content.history"+".texts")+".teks_27"),kind:"text"},{path:(("content.history"+".texts")+".teks_28"),kind:"text"}])}>{content.texts.teks_27}<br />{content.texts.teks_28}</strong></div>
              <div><span data-cms-bindings={JSON.stringify([{path:(("content.history"+".texts")+".teks_29"),kind:"text"}])}>{content.texts.teks_29}</span><strong data-cms-bindings={JSON.stringify([{path:(("content.history"+".texts")+".teks_30"),kind:"text"}])}>{content.texts.teks_30}</strong></div>
              <div><span data-cms-bindings={JSON.stringify([{path:(("content.history"+".texts")+".teks_31"),kind:"text"}])}>{content.texts.teks_31}</span><strong data-cms-bindings={JSON.stringify([{path:(("content.history"+".texts")+".teks_32"),kind:"text"}])}>{content.texts.teks_32}</strong></div>
              <div><span data-cms-bindings={JSON.stringify([{path:(("content.history"+".texts")+".teks_33"),kind:"text"}])}>{content.texts.teks_33}</span><strong data-cms-bindings={JSON.stringify([{path:(("content.history"+".texts")+".teks_34"),kind:"text"}])}>{content.texts.teks_34}</strong></div>
            </div>
            <Link className="history-contact-link" href={visualCopy["href_tentang_sejarah_2"]} data-cms-bindings={JSON.stringify([{path:("pageCopy./tentang/sejarah"+".href_tentang_sejarah_2"),kind:"href"},{path:(("content.history"+".texts")+".tautan_35"),kind:"text"}])}>{content.texts.tautan_35}<b>↗</b></Link>
          </div>
        </section>

        <section className="history-timeline" aria-label="Contoh susunan cerita sejarah">
          <div><span data-cms-bindings={JSON.stringify([{path:(("content.history"+".texts")+".teks_36"),kind:"text"}])}>{content.texts.teks_36}</span><p data-cms-bindings={JSON.stringify([{path:(("content.history"+".texts")+".paragraf_37"),kind:"text"}])}>{content.texts.paragraf_37}</p></div>
          <div><span data-cms-bindings={JSON.stringify([{path:(("content.history"+".texts")+".teks_38"),kind:"text"}])}>{content.texts.teks_38}</span><p data-cms-bindings={JSON.stringify([{path:(("content.history"+".texts")+".paragraf_39"),kind:"text"}])}>{content.texts.paragraf_39}</p></div>
          <div><span data-cms-bindings={JSON.stringify([{path:(("content.history"+".texts")+".teks_40"),kind:"text"}])}>{content.texts.teks_40}</span><p data-cms-bindings={JSON.stringify([{path:(("content.history"+".texts")+".paragraf_41"),kind:"text"}])}>{content.texts.paragraf_41}</p></div>
        </section>

        <footer className="history-footer"><span data-cms-bindings={JSON.stringify([{path:(("content.history"+".texts")+".teks_42"),kind:"text"}])}>{content.texts.teks_42}</span><strong data-cms-bindings={JSON.stringify([{path:(("content.history"+".texts")+".teks_43"),kind:"text"}])}>{content.texts.teks_43}</strong><Link href={visualCopy["href_tentang_sejarah_3"]} data-cms-bindings={JSON.stringify([{path:("pageCopy./tentang/sejarah"+".href_tentang_sejarah_3"),kind:"href"},{path:(("content.history"+".texts")+".tautan_44"),kind:"text"}])}>{content.texts.tautan_44}<b>↗</b></Link></footer>
      </article>
    </main>
  );
}
