"use client";
import { usePageCopy } from "../cms/page-copy";

import Link from "next/link";
import BrandMark from "../brand-mark";
import MonthlyPrayerSchedule from "./monthly-prayer-schedule";



export default function MonthlyPrayerPage() {
  const visualCopy=usePageCopy("/jadwal-salat");
  return (
    <main className="monthly-prayer-page">
      <header className="program-page-header monthly-prayer-nav">
        <BrandMark />
        <Link className="program-back" href={visualCopy["href_jadwal-salat_1"]} data-cms-bindings={JSON.stringify([{path:("pageCopy./jadwal-salat"+".href_jadwal-salat_1"),kind:"href"},{path:("pageCopy./jadwal-salat"+".text_jadwal-salat_2"),kind:"text"}])}>{visualCopy["text_jadwal-salat_2"]}</Link>
      </header>
      <MonthlyPrayerSchedule />
    </main>
  );
}
