"use client";

import { useEffect, useState } from "react";

const holidays = [
  ["05 JAN", "Isra Mikraj", "Islam"],
  ["06 FEB", "Tahun Baru Imlek", "Konghucu"],
  ["08 MAR", "Hari Suci Nyepi", "Hindu"],
  ["10–11 MAR", "Idulfitri", "Islam"],
  ["26 MAR", "Wafat Yesus Kristus", "Kristen & Katolik"],
  ["28 MAR", "Paskah", "Kristen & Katolik"],
  ["06 MEI", "Kenaikan Yesus Kristus", "Kristen & Katolik"],
  ["17 MEI", "Iduladha", "Islam"],
  ["20 MEI", "Hari Raya Waisak", "Buddha"],
  ["06 JUN", "Tahun Baru Islam", "Islam"],
  ["15 AGU", "Maulid Nabi", "Islam"],
  ["25 DES", "Kelahiran Yesus Kristus", "Kristen & Katolik"],
];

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
          <div><p className="eyebrow">KALENDER & HARI BESAR</p><h2 id="calendar-shelf-title">Kalender Islam dan lintas agama</h2></div>
          <span className="calendar-scroll-hint">Geser untuk melihat agenda <b>→</b></span>
        </div>
        <div className="calendar-row">
          <article className="hijri-calendar-card">
            <div className="calendar-coils" aria-hidden="true">{Array.from({ length: 13 }, (_, index) => <span key={index} />)}</div>
            <div className="desk-calendar-page">
              <div className="desk-calendar-cover">
                <div className="desk-calendar-quote"><small>QS. AL-BAQARAH · 152</small><p>“Maka, ingatlah kepada-Ku, Aku pun akan ingat kepadamu.”</p></div>
                <div className="desk-calendar-landscape">
                  <small>التقويم الهجري</small>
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
          {holidays.map(([date, event, faith]) => (
            <article className="holiday-card" key={event}>
              <span className="holiday-card-date">{date}</span>
              <h3>{event}</h3>
              <p>{faith}</p>
              <span className="holiday-card-year">2027</span>
            </article>
          ))}
          </div>
        </div>
        <p className="calendar-shelf-note">Tanggal hari besar Islam mengikuti ketetapan Kementerian Agama. <a href="https://kemnaker.go.id/news/detail/pemerintah-tetapkan-18-hari-libur-nasional-dan-8-hari-cuti-bersama-tahun-2027" target="_blank" rel="noreferrer">Sumber hari libur 2027 ↗</a></p>
      </div>
    </section>
  );
}
