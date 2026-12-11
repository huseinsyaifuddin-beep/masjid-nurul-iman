"use client";
import { useBackground } from "../../cms/background";
import { visualIndexOf } from "../../../lib/cms/visual-editing";
import { usePageCopy } from "../../cms/page-copy";
import Image from "next/image";
import { useContent } from "../../cms/provider";
import { DEFAULT_CONTENT } from "../../../lib/cms/content-defaults";


import Link from "next/link";
import BrandMark from "../../brand-mark";




export default function InfakWakafPage() {
  const background=useBackground("donation_poster");
  const visualCopy=usePageCopy("/program/infak-wakaf");
  const content=useContent("donation",DEFAULT_CONTENT.donation),accounts=content.accounts;
  return (
    <main className="program-page donation-page">
      <header className="program-page-header">
        <BrandMark />
        <Link className="program-back" href={visualCopy["href_program_infak-wakaf_1"]} data-cms-bindings={JSON.stringify([{path:("pageCopy./program/infak-wakaf"+".href_program_infak-wakaf_1"),kind:"href"},{path:("pageCopy./program/infak-wakaf"+".text_program_infak-wakaf_2"),kind:"text"}])}>{visualCopy["text_program_infak-wakaf_2"]}</Link>
      </header>

      <section className="donation-poster" {...background} aria-labelledby="donation-title">
        <div className="donation-poster-content">
          <p className="donation-poster-eyebrow" data-cms-bindings={JSON.stringify([{path:("pageCopy./program/infak-wakaf"+".text_program_infak-wakaf_3"),kind:"text"}])}>{visualCopy["text_program_infak-wakaf_3"]}</p>
          <h1 id="donation-title" data-cms-bindings={JSON.stringify([{path:("content.donation"+".title"),kind:"text"}])}>{content.title}</h1>
          <p className="donation-poster-ribbon" data-cms-bindings={JSON.stringify([{path:("content.donation"+".ribbon"),kind:"text"}])}>{content.ribbon}</p>
          <div className="donation-date-list"><span data-cms-bindings={JSON.stringify([{path:("pageCopy./program/infak-wakaf"+".text_program_infak-wakaf_4"),kind:"text"}])}><i />{visualCopy["text_program_infak-wakaf_4"]}</span><span data-cms-bindings={JSON.stringify([{path:("pageCopy./program/infak-wakaf"+".text_program_infak-wakaf_5"),kind:"text"}])}><i />{visualCopy["text_program_infak-wakaf_5"]}</span><span data-cms-bindings={JSON.stringify([{path:("pageCopy./program/infak-wakaf"+".text_program_infak-wakaf_6"),kind:"text"}])}><i />{visualCopy["text_program_infak-wakaf_6"]}</span></div>
          <p className="donation-poster-copy" data-cms-bindings={JSON.stringify([{path:("content.donation"+".description"),kind:"text"}])}>{content.description}</p>
        </div>
        <div style={content.photoUrl?{backgroundImage:`url(${JSON.stringify(content.photoUrl)})`}:undefined} className="donation-photo" role="img" aria-label="Ilustrasi kegiatan berbagi dan kepedulian warga" data-cms-bindings={JSON.stringify([{path:("content.donation"+".photoUrl"),kind:"image"}])}>
          <span data-cms-bindings={JSON.stringify([{path:("pageCopy./program/infak-wakaf"+".text_program_infak-wakaf_7"),kind:"text"}])}>{visualCopy["text_program_infak-wakaf_7"]}</span>
        </div>
      </section>

      <section className="donation-payment" id="infak">
        <div className="donation-qris-card">
          <div className="donation-qris-head"><b data-cms-bindings={JSON.stringify([{path:("pageCopy./program/infak-wakaf"+".text_program_infak-wakaf_8"),kind:"text"}])}>{visualCopy["text_program_infak-wakaf_8"]}</b><span data-cms-bindings={JSON.stringify([{path:("pageCopy./program/infak-wakaf"+".text_program_infak-wakaf_9"),kind:"text"}])}>{visualCopy["text_program_infak-wakaf_9"]}</span></div>
          {content.qrisUrl?<Image src={content.qrisUrl} width={700} height={700} unoptimized alt="QRIS resmi masjid" data-cms-bindings={JSON.stringify([{path:("content.donation"+".qrisUrl"),kind:"image"}])}/>:<div className="donation-qr-placeholder" data-cms-image-target="content.donation.qrisUrl" aria-label="Tempat untuk mengganti gambar QRIS resmi"><b data-cms-bindings={JSON.stringify([{path:("pageCopy./program/infak-wakaf"+".text_program_infak-wakaf_10"),kind:"text"},{path:("pageCopy./program/infak-wakaf"+".text_program_infak-wakaf_11"),kind:"text"}])}>{visualCopy["text_program_infak-wakaf_10"]}<br />{visualCopy["text_program_infak-wakaf_11"]}</b><small data-cms-bindings={JSON.stringify([{path:("pageCopy./program/infak-wakaf"+".text_program_infak-wakaf_12"),kind:"text"}])}>{visualCopy["text_program_infak-wakaf_12"]}</small></div>}
          <strong data-cms-bindings={JSON.stringify([{path:("pageCopy./program/infak-wakaf"+".text_program_infak-wakaf_13"),kind:"text"}])}>{visualCopy["text_program_infak-wakaf_13"]}</strong><small data-cms-bindings={JSON.stringify([{path:("pageCopy./program/infak-wakaf"+".text_program_infak-wakaf_14"),kind:"text"},{path:("content.donation"+".nmid"),kind:"text"}])}>{visualCopy["text_program_infak-wakaf_14"]}{content.nmid}</small>
        </div>
        <div className="donation-bank-panel">
          <h2 data-cms-bindings={JSON.stringify([{path:("pageCopy./program/infak-wakaf"+".text_program_infak-wakaf_15"),kind:"text"}])}>{visualCopy["text_program_infak-wakaf_15"]}</h2>
          <div className="donation-accounts">
            {accounts.map((account) => <article className="donation-account" key={account.bank}>
              <span data-cms-bindings={JSON.stringify([{path:("pageCopy./program/infak-wakaf"+".text_program_infak-wakaf_16"),kind:"text"},{path:((("content.donation"+".accounts")+"."+visualIndexOf(content.accounts,account))+".bank"),kind:"text"}])}>{visualCopy["text_program_infak-wakaf_16"]}{account.bank}</span><strong data-cms-bindings={JSON.stringify([{path:((("content.donation"+".accounts")+"."+visualIndexOf(content.accounts,account))+".number"),kind:"text"}])}>{account.number}</strong><small data-cms-bindings={JSON.stringify([{path:("pageCopy./program/infak-wakaf"+".text_program_infak-wakaf_17"),kind:"text"},{path:((("content.donation"+".accounts")+"."+visualIndexOf(content.accounts,account))+".holder"),kind:"text"}])}>{visualCopy["text_program_infak-wakaf_17"]}{account.holder}</small>
            </article>)}
          </div>
          <div className="donation-bank-meta"><span data-cms-bindings={JSON.stringify([{path:("pageCopy./program/infak-wakaf"+".text_program_infak-wakaf_18"),kind:"text"}])}>{visualCopy["text_program_infak-wakaf_18"]}<b data-cms-bindings={JSON.stringify([{path:("content.donation"+".code"),kind:"text"}])}>{content.code}</b></span><span data-cms-bindings={JSON.stringify([{path:("pageCopy./program/infak-wakaf"+".text_program_infak-wakaf_19"),kind:"text"}])}>{visualCopy["text_program_infak-wakaf_19"]}<b data-cms-bindings={JSON.stringify([{path:("content.donation"+".confirmationPhone"),kind:"text"}])}>{content.confirmationPhone}</b></span></div>
          <p className="donation-placeholder-note" data-cms-bindings={JSON.stringify([{path:("pageCopy./program/infak-wakaf"+".text_program_infak-wakaf_20"),kind:"text"}])}>{visualCopy["text_program_infak-wakaf_20"]}</p>
          <a className="button button-dark donation-confirm" href={content.confirmationHref} data-cms-bindings={JSON.stringify([{path:("content.donation"+".confirmationHref"),kind:"href"},{path:("pageCopy./program/infak-wakaf"+".text_program_infak-wakaf_21"),kind:"text"}])}>{visualCopy["text_program_infak-wakaf_21"]}<span>↗</span></a>
        </div>
      </section>

      <section className="donation-other-ways" aria-label="Pilihan kebaikan lainnya">
        <a id="sedekah" href={visualCopy["href_program_infak-wakaf_22"]} data-cms-bindings={JSON.stringify([{path:("pageCopy./program/infak-wakaf"+".href_program_infak-wakaf_22"),kind:"href"}])}><span>01</span><b data-cms-bindings={JSON.stringify([{path:("pageCopy./program/infak-wakaf"+".text_program_infak-wakaf_23"),kind:"text"}])}>{visualCopy["text_program_infak-wakaf_23"]}</b><small data-cms-bindings={JSON.stringify([{path:("pageCopy./program/infak-wakaf"+".text_program_infak-wakaf_24"),kind:"text"}])}>{visualCopy["text_program_infak-wakaf_24"]}</small></a>
        <a id="wakaf" href={visualCopy["href_program_infak-wakaf_25"]} data-cms-bindings={JSON.stringify([{path:("pageCopy./program/infak-wakaf"+".href_program_infak-wakaf_25"),kind:"href"}])}><span>02</span><b data-cms-bindings={JSON.stringify([{path:("pageCopy./program/infak-wakaf"+".text_program_infak-wakaf_26"),kind:"text"}])}>{visualCopy["text_program_infak-wakaf_26"]}</b><small data-cms-bindings={JSON.stringify([{path:("pageCopy./program/infak-wakaf"+".text_program_infak-wakaf_27"),kind:"text"}])}>{visualCopy["text_program_infak-wakaf_27"]}</small></a>
      </section>

      <footer className="donation-footer"><span data-cms-bindings={JSON.stringify([{path:("pageCopy./program/infak-wakaf"+".text_program_infak-wakaf_28"),kind:"text"}])}>{visualCopy["text_program_infak-wakaf_28"]}</span><Link href={visualCopy["href_program_infak-wakaf_29"]} data-cms-bindings={JSON.stringify([{path:("pageCopy./program/infak-wakaf"+".href_program_infak-wakaf_29"),kind:"href"},{path:("pageCopy./program/infak-wakaf"+".text_program_infak-wakaf_30"),kind:"text"}])}>{visualCopy["text_program_infak-wakaf_30"]}</Link></footer>
    </main>
  );
}
