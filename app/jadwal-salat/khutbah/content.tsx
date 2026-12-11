"use client";
import { usePageCopy } from "../../cms/page-copy";

import Link from "next/link";
import BrandMark from "../../brand-mark";
import KhutbahSchedule from "./khutbah-schedule";



export default function FridayKhutbahPage() {
  const visualCopy=usePageCopy("/jadwal-salat/khutbah");
  return (
    <main className="program-page khutbah-page">
      <header className="program-page-header khutbah-nav">
        <BrandMark />
        <Link className="program-back" href={visualCopy["href_jadwal-salat_khutbah_1"]} data-cms-bindings={JSON.stringify([{path:("pageCopy./jadwal-salat/khutbah"+".href_jadwal-salat_khutbah_1"),kind:"href"},{path:("pageCopy./jadwal-salat/khutbah"+".text_jadwal-salat_khutbah_2"),kind:"text"}])}>{visualCopy["text_jadwal-salat_khutbah_2"]}</Link>
      </header>
      <KhutbahSchedule />
      <footer className="program-page-footer">
        <span data-cms-bindings={JSON.stringify([{path:("pageCopy./jadwal-salat/khutbah"+".text_jadwal-salat_khutbah_3"),kind:"text"}])}>{visualCopy["text_jadwal-salat_khutbah_3"]}</span>
        <Link href={visualCopy["href_jadwal-salat_khutbah_4"]} data-cms-bindings={JSON.stringify([{path:("pageCopy./jadwal-salat/khutbah"+".href_jadwal-salat_khutbah_4"),kind:"href"},{path:("pageCopy./jadwal-salat/khutbah"+".text_jadwal-salat_khutbah_5"),kind:"text"}])}>{visualCopy["text_jadwal-salat_khutbah_5"]}</Link>
      </footer>
    </main>
  );
}
