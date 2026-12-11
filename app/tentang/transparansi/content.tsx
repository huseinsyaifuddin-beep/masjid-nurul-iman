"use client";
import { usePageCopy } from "../../cms/page-copy";

import Link from "next/link";
import BrandMark from "../../brand-mark";
import TransparencyReports from "./transparency-reports";



export default function TransparencyPage() {
  const visualCopy=usePageCopy("/tentang/transparansi");
  return (
    <main className="program-page transparency-page">
      <header className="program-page-header transparency-nav">
        <BrandMark />
        <Link className="program-back" href={visualCopy["href_tentang_transparansi_1"]} data-cms-bindings={JSON.stringify([{path:("pageCopy./tentang/transparansi"+".href_tentang_transparansi_1"),kind:"href"},{path:("pageCopy./tentang/transparansi"+".text_tentang_transparansi_2"),kind:"text"}])}>{visualCopy["text_tentang_transparansi_2"]}</Link>
      </header>
      <TransparencyReports />
      <footer className="program-page-footer">
        <span data-cms-bindings={JSON.stringify([{path:("pageCopy./tentang/transparansi"+".text_tentang_transparansi_3"),kind:"text"}])}>{visualCopy["text_tentang_transparansi_3"]}</span>
        <Link href={visualCopy["href_tentang_transparansi_4"]} data-cms-bindings={JSON.stringify([{path:("pageCopy./tentang/transparansi"+".href_tentang_transparansi_4"),kind:"href"},{path:("pageCopy./tentang/transparansi"+".text_tentang_transparansi_5"),kind:"text"}])}>{visualCopy["text_tentang_transparansi_5"]}</Link>
      </footer>
    </main>
  );
}
