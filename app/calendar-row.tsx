"use client";
import { useBackground } from "./cms/background";
import { usePageCopy } from "./cms/page-copy";
import { cmsBinding } from "./cms/home-bindings";

import { useEffect, useState } from "react";

import { DEFAULT_CONTENT } from "../lib/cms/content-defaults";
import { useContent } from "./cms/provider";


function part(formatter: Intl.DateTimeFormat, date: Date, type: string) {
  return formatter.formatToParts(date).find((item) => item.type === type)?.value ?? "";
}

function getHijriMonth() {
  const current = new Date();
  const jakartaDate = new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Jakarta",
    year: "numeric",
    month: "numeric",
    day: "numeric",
  });
  const year = Number(part(jakartaDate, current, "year"));
  const month = Number(part(jakartaDate, current, "month"));
  const day = Number(part(jakartaDate, current, "day"));
  const hijriDate = new Date(Date.UTC(year, month - 1, day, 12));
  const hijri = new Intl.DateTimeFormat("en-u-ca-islamic-umalqura", {
    timeZone: "UTC",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
  const hijriDay = Number(part(hijri, hijriDate, "day"));
  const hijriMonth = part(hijri, hijriDate, "month");
  const hijriYear = part(hijri, hijriDate, "year");
  const start = new Date(hijriDate.getTime() - (hijriDay - 1) * 86_400_000);
  let days = hijriDay;
  while (days < 30) {
    const next = new Date(start.getTime() + days * 86_400_000);
    if (part(hijri, next, "month") !== hijriMonth || part(hijri, next, "year") !== hijriYear) break;
    days += 1;
  }
  const arabicMonth = new Intl.DateTimeFormat("ar-SA-u-ca-islamic-umalqura", {
    timeZone: "UTC",
    month: "long",
  }).format(hijriDate);
  return { hijriDay, hijriMonth, hijriYear: hijriYear.replace(/\D/g, ""), arabicMonth, startDay: start.getUTCDay(), days };
}

export default function CalendarRow() {
  const background=useBackground("home_calendar");
  const visualCopy=usePageCopy("/jadwal-salat/kalender");
  const content=useContent("calendar",DEFAULT_CONTENT.calendar);
  const [month, setMonth] = useState<ReturnType<typeof getHijriMonth> | null>(null);
  useEffect(() => {
    const frame = window.requestAnimationFrame(() => setMonth(getHijriMonth()));
    return () => window.cancelAnimationFrame(frame);
  }, []);

  const dates = month ? [...Array(month.startDay).fill(null), ...Array.from({ length: month.days }, (_, index) => index + 1)] : [];
  const digits = (value: number) => new Intl.NumberFormat("ar", { useGrouping: false }).format(value);

  return (
    <section className="calendar-shelf" aria-labelledby="calendar-shelf-title">
      <div className="calendar-shelf-inner">
        <div className="calendar-shelf-heading">
          <div><p className="eyebrow" data-cms-bindings={JSON.stringify([{path:("pageCopy./jadwal-salat/kalender"+".text_calendar_row_1"),kind:"text"}])}>{visualCopy["text_calendar_row_1"]}</p><h2 id="calendar-shelf-title" data-cms-bindings={JSON.stringify([{path:("pageCopy./jadwal-salat/kalender"+".text_calendar_row_2"),kind:"text"}])}>{visualCopy["text_calendar_row_2"]}</h2></div>
          <span className="calendar-scroll-hint" data-cms-bindings={JSON.stringify([{path:("pageCopy./jadwal-salat/kalender"+".text_calendar_row_3"),kind:"text"}])}>{visualCopy["text_calendar_row_3"]}<b>→</b></span>
        </div>
        <div className="calendar-row">
          <article className="hijri-calendar-card">
            <div className="calendar-coils" aria-hidden="true">{Array.from({ length: 13 }, (_, index) => <span key={index} />)}</div>
            <div className="desk-calendar-page">
              <div className="desk-calendar-cover">
                <div className="desk-calendar-quote"><small data-cms-bindings={JSON.stringify([{path:("pageCopy./jadwal-salat/kalender"+".text_calendar_row_4"),kind:"text"}])}>{visualCopy["text_calendar_row_4"]}</small><p data-cms-bindings={JSON.stringify([{path:("pageCopy./jadwal-salat/kalender"+".text_calendar_row_5"),kind:"text"}])}>{visualCopy["text_calendar_row_5"]}</p></div>
                <div className="desk-calendar-landscape" {...background}>
                  <small data-cms-bindings={JSON.stringify([{path:("pageCopy./jadwal-salat/kalender"+".text_calendar_row_6"),kind:"text"}])}>{visualCopy["text_calendar_row_6"]}</small>
                  <div lang="ar" dir="rtl">{month?.arabicMonth ?? "التقويم الإسلامي"}</div>
                  <b>{month ? `${month.hijriYear} هـ` : "1448 هـ"}</b>
                </div>
              </div>
              <div className="desk-calendar-grid">
                <div className="desk-weekdays" dir="rtl">{["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"].map((day) => <span key={day}>{day}</span>)}</div>
                <div className="desk-days" dir="rtl">{dates.map((day, index) => day === null ? <span className="is-empty" key={`empty-${index}`} /> : <span className={day === month?.hijriDay ? "is-current" : ""} key={day}>{digits(day)}</span>)}</div>
              </div>
            </div>
          </article>
          <div className="holiday-rail" tabIndex={0} aria-label="Daftar hari besar 2027, geser mendatar">
          {content.holidays.map(({date,event,faith,year},index) => (
            <article className="holiday-card" key={event}>
              <span className="holiday-card-date" data-cms-bindings={cmsBinding(`content.calendar.holidays.${index}.date`)}>{date}</span>
              <h3 data-cms-bindings={cmsBinding(`content.calendar.holidays.${index}.event`)}>{event}</h3>
              <p data-cms-bindings={cmsBinding(`content.calendar.holidays.${index}.faith`)}>{faith}</p>
              <span className="holiday-card-year" data-cms-bindings={JSON.stringify([{path:`content.calendar.holidays.${index}.year`,kind:'number'}])}>{year}</span>
            </article>
          ))}
          </div>
        </div>
        <p className="calendar-shelf-note" data-cms-bindings={JSON.stringify([{path:("pageCopy./jadwal-salat/kalender"+".text_calendar_row_7"),kind:"text"}])}>{visualCopy["text_calendar_row_7"]}<a href={content.sourceUrl} target="_blank" rel="noreferrer" data-cms-bindings={JSON.stringify([{path:("content.calendar"+".sourceUrl"),kind:"href"},{path:("pageCopy./jadwal-salat/kalender"+".text_calendar_row_8"),kind:"text"}])}>{visualCopy["text_calendar_row_8"]}</a></p>
      </div>
    </section>
  );
}
