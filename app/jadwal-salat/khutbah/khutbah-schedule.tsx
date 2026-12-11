"use client";
import { useBackground } from "../../cms/background";
import { usePageCopy } from "../../cms/page-copy";

import { useEffect, useState } from "react";
import Image from "next/image";
import { useSite, useContent } from "../../cms/provider";
import { DEFAULT_CONTENT } from "../../../lib/cms/content-defaults";

type FridayDate = { year: number; month: number; day: number };
const weekNames = ["I", "II", "III", "IV", "V", "VI"];

export default function KhutbahSchedule() {
  const background=useBackground("khutbah_poster");
  const visualCopy=usePageCopy("/jadwal-salat/khutbah");
  const site=useSite(), entries=useContent("khutbah",DEFAULT_CONTENT.khutbah);
  const [fridays, setFridays] = useState<FridayDate[]>([]);

  useEffect(() => {
    const parts = new Intl.DateTimeFormat("en-GB", {
      timeZone: "Asia/Jakarta",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).formatToParts(new Date());
    const part = (name: string) => Number(parts.find((value) => value.type === name)?.value ?? 0);
    const today = Date.UTC(part("year"), part("month") - 1, part("day"));
    const dates: FridayDate[] = [];

    for (let offset = 0; offset < 50 && dates.length < 6; offset += 1) {
      const date = new Date(today + offset * 86400000);
      if (date.getUTCDay() === 5) {
        dates.push({ year: date.getUTCFullYear(), month: date.getUTCMonth() + 1, day: date.getUTCDate() });
      }
    }

    void Promise.resolve().then(()=>setFridays(dates));
  }, []);

  return (
    <section className="khutbah-poster" {...background} aria-labelledby="khutbah-title">
      <header className="khutbah-masthead">
        <div className="khutbah-masthead-mark" aria-hidden="true"><Image src={site.identity.logoUrl} alt="" width={54} height={54} className="khutbah-masthead-logo" unoptimized data-cms-bindings={JSON.stringify([{path:("identity"+".logoUrl"),kind:"image"}])} /></div>
        <p className="khutbah-overline" data-cms-bindings={JSON.stringify([{path:("pageCopy./jadwal-salat/khutbah"+".text_khutbah_schedule_1"),kind:"text"}])}>{visualCopy["text_khutbah_schedule_1"]}</p>
        <h1 id="khutbah-title"><span data-cms-bindings={JSON.stringify([{path:("pageCopy./jadwal-salat/khutbah"+".text_khutbah_schedule_2"),kind:"text"}])}>{visualCopy["text_khutbah_schedule_2"]}</span><em data-cms-bindings={JSON.stringify([{path:("pageCopy./jadwal-salat/khutbah"+".text_khutbah_schedule_3"),kind:"text"}])}>{visualCopy["text_khutbah_schedule_3"]}</em></h1>
        <p className="khutbah-address" data-cms-bindings={JSON.stringify([{path:("pageCopy./jadwal-salat/khutbah"+".text_khutbah_schedule_4"),kind:"text"}])}>{visualCopy["text_khutbah_schedule_4"]}</p>
        <div className="khutbah-time-pill"><strong data-cms-bindings={JSON.stringify([{path:("pageCopy./jadwal-salat/khutbah"+".text_khutbah_schedule_5"),kind:"text"}])}>{visualCopy["text_khutbah_schedule_5"]}</strong><span data-cms-bindings={JSON.stringify([{path:("pageCopy./jadwal-salat/khutbah"+".text_khutbah_schedule_6"),kind:"text"}])}>{visualCopy["text_khutbah_schedule_6"]}</span></div>
      </header>

      <div className="khutbah-table-card">
        <div className="khutbah-table-heading">
          <span data-cms-bindings={JSON.stringify([{path:("pageCopy./jadwal-salat/khutbah"+".text_khutbah_schedule_7"),kind:"text"}])}>{visualCopy["text_khutbah_schedule_7"]}</span>
          <span data-cms-bindings={JSON.stringify([{path:("pageCopy./jadwal-salat/khutbah"+".text_khutbah_schedule_8"),kind:"text"}])}>{visualCopy["text_khutbah_schedule_8"]}</span>
        </div>
        <div className="khutbah-table-scroll" role="region" aria-label="Jadwal khutbah Jumat mendatang" tabIndex={0}>
          <table className="khutbah-table">
            <thead>
              <tr><th scope="col" data-cms-bindings={JSON.stringify([{path:("pageCopy./jadwal-salat/khutbah"+".text_khutbah_schedule_9"),kind:"text"}])}>{visualCopy["text_khutbah_schedule_9"]}</th><th scope="col" data-cms-bindings={JSON.stringify([{path:("pageCopy./jadwal-salat/khutbah"+".text_khutbah_schedule_10"),kind:"text"}])}>{visualCopy["text_khutbah_schedule_10"]}</th><th scope="col" data-cms-bindings={JSON.stringify([{path:("pageCopy./jadwal-salat/khutbah"+".text_khutbah_schedule_11"),kind:"text"}])}>{visualCopy["text_khutbah_schedule_11"]}</th></tr>
            </thead>
            <tbody>
              {fridays.length ? fridays.map((date, index) => {
                const dateValue = new Date(Date.UTC(date.year, date.month - 1, date.day));
                const weekday = new Intl.DateTimeFormat("id-ID", { weekday: "long", timeZone: "UTC" }).format(dateValue);
                const dateLabel = new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(dateValue);
                return (
                  <tr key={`${date.year}-${date.month}-${date.day}`}>
                    <th scope="row"><span className="khutbah-calendar-icon" aria-hidden="true"><svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4M17 3v4M3 10h18M8 14h2m4 0h2M8 17h2m4 0h2"/></svg></span><span><strong>{weekday}</strong><small>{dateLabel}</small></span></th>
                    <td><span className="khutbah-week">{weekNames[index]}</span></td>
                    <td><span className="khutbah-mic-icon" aria-hidden="true"><svg viewBox="0 0 24 24"><rect x="9" y="2" width="6" height="13" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v4m-4 0h8"/></svg></span><span><strong data-cms-bindings={JSON.stringify([{path:(("content.khutbah"+"."+(index))+".speaker"),kind:"text"}])}>{entries[index]?.speaker}</strong><small data-cms-bindings={JSON.stringify([{path:(("content.khutbah"+"."+(index))+".theme"),kind:"text"}])}>{entries[index]?.theme}</small></span></td>
                  </tr>
                );
              }) : <tr><td className="khutbah-loading" colSpan={3} data-cms-bindings={JSON.stringify([{path:("pageCopy./jadwal-salat/khutbah"+".text_khutbah_schedule_12"),kind:"text"}])}>{visualCopy["text_khutbah_schedule_12"]}</td></tr>}
            </tbody>
          </table>
        </div>
        <p className="khutbah-note" data-cms-bindings={JSON.stringify([{path:("pageCopy./jadwal-salat/khutbah"+".text_khutbah_schedule_13"),kind:"text"}])}>{visualCopy["text_khutbah_schedule_13"]}</p>
      </div>

      <aside className="khutbah-reminder">
        <div className="khutbah-reminder-title"><span data-cms-bindings={JSON.stringify([{path:("pageCopy./jadwal-salat/khutbah"+".text_khutbah_schedule_14"),kind:"text"}])}>{visualCopy["text_khutbah_schedule_14"]}</span><strong data-cms-bindings={JSON.stringify([{path:("pageCopy./jadwal-salat/khutbah"+".text_khutbah_schedule_15"),kind:"text"},{path:("pageCopy./jadwal-salat/khutbah"+".text_khutbah_schedule_16"),kind:"text"}])}>{visualCopy["text_khutbah_schedule_15"]}<br />{visualCopy["text_khutbah_schedule_16"]}</strong></div>
        <div className="khutbah-reminder-verse">
          <p lang="id" data-cms-bindings={JSON.stringify([{path:("pageCopy./jadwal-salat/khutbah"+".text_khutbah_schedule_17"),kind:"text"}])}>{visualCopy["text_khutbah_schedule_17"]}</p>
          <span data-cms-bindings={JSON.stringify([{path:("pageCopy./jadwal-salat/khutbah"+".text_khutbah_schedule_18"),kind:"text"}])}>{visualCopy["text_khutbah_schedule_18"]}</span>
        </div>
      </aside>
    </section>
  );
}
