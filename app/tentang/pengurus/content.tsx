"use client";
import { useBackground } from "../../cms/background";
import { usePageCopy } from "../../cms/page-copy";

import Link from "next/link";
import BrandMark from "../../brand-mark";
import OrganizationBoard from "./organization-board";
import "./organization.css";



export default function PengurusPage() {
  const background=useBackground("organization_poster");
  const visualCopy=usePageCopy("/tentang/pengurus");
  return (
    <main className="org-page">
      <header className="program-page-header org-header">
        <BrandMark />
        <Link className="program-back" href={visualCopy["href_tentang_pengurus_1"]} data-cms-bindings={JSON.stringify([{path:("pageCopy./tentang/pengurus"+".href_tentang_pengurus_1"),kind:"href"},{path:("pageCopy./tentang/pengurus"+".text_tentang_pengurus_2"),kind:"text"}])}>{visualCopy["text_tentang_pengurus_2"]}</Link>
      </header>

      <section className="org-poster org-roster" {...background} aria-labelledby="organization-title">
        <div className="org-topline">
          <span data-cms-bindings={JSON.stringify([{path:("pageCopy./tentang/pengurus"+".text_tentang_pengurus_3"),kind:"text"}])}><i />{visualCopy["text_tentang_pengurus_3"]}</span>
          <span data-cms-bindings={JSON.stringify([{path:("pageCopy./tentang/pengurus"+".text_tentang_pengurus_4"),kind:"text"}])}>{visualCopy["text_tentang_pengurus_4"]}</span>
        </div>
        <div className="org-title">
          <p className="eyebrow" data-cms-bindings={JSON.stringify([{path:("pageCopy./tentang/pengurus"+".text_tentang_pengurus_5"),kind:"text"}])}>{visualCopy["text_tentang_pengurus_5"]}</p>
          <h1 id="organization-title" data-cms-bindings={JSON.stringify([{path:("pageCopy./tentang/pengurus"+".text_tentang_pengurus_6"),kind:"text"}])}>{visualCopy["text_tentang_pengurus_6"]}<em data-cms-bindings={JSON.stringify([{path:("pageCopy./tentang/pengurus"+".text_tentang_pengurus_7"),kind:"text"}])}>{visualCopy["text_tentang_pengurus_7"]}</em></h1>
          <p data-cms-bindings={JSON.stringify([{path:("pageCopy./tentang/pengurus"+".text_tentang_pengurus_8"),kind:"text"}])}>{visualCopy["text_tentang_pengurus_8"]}</p>
          <address data-cms-bindings={JSON.stringify([{path:("pageCopy./tentang/pengurus"+".text_tentang_pengurus_9"),kind:"text"}])}>{visualCopy["text_tentang_pengurus_9"]}</address>
        </div>

        <OrganizationBoard />
        <div className="org-footer-note">
          <span data-cms-bindings={JSON.stringify([{path:("pageCopy./tentang/pengurus"+".text_tentang_pengurus_10"),kind:"text"}])}>{visualCopy["text_tentang_pengurus_10"]}</span>
          <p data-cms-bindings={JSON.stringify([{path:("pageCopy./tentang/pengurus"+".text_tentang_pengurus_11"),kind:"text"}])}>{visualCopy["text_tentang_pengurus_11"]}</p>
          <Link href={visualCopy["href_tentang_pengurus_12"]} data-cms-bindings={JSON.stringify([{path:("pageCopy./tentang/pengurus"+".href_tentang_pengurus_12"),kind:"href"},{path:("pageCopy./tentang/pengurus"+".text_tentang_pengurus_13"),kind:"text"}])}>{visualCopy["text_tentang_pengurus_13"]}<b>↗</b></Link>
        </div>
      </section>
    </main>
  );
}
