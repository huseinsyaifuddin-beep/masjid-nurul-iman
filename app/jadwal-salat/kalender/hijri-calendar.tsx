"use client";
import { useBackground } from "../../cms/background";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import BrandMark from "../../brand-mark";
import CmsBlocks from "../../cms/blocks";
import { useContent, useSite } from "../../cms/provider";
import { DEFAULT_CONTENT } from "../../../lib/cms/content-defaults";
import { CALENDAR_SOURCES, FASTING_GUIDES, HIJRI_MONTHS, HIJRI_YEAR, civilDate, dateKey, dayMarks, formatCivilDate, monthDate, type CalendarMark } from "../../../lib/hijri-calendar";

const WEEKDAYS = ["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"];

function Rosette() {
  return <svg viewBox="0 0 40 40" fill="none" aria-hidden="true"><path d="m20 3 6 5 8 1 1 8 3 7-6 5-3 8-9-2-9 2-3-8-6-5 3-7 1-8 8-1Z" stroke="currentColor" strokeWidth="1.5" /><path d="m20 10 10 10-10 10L10 20Z" stroke="currentColor" strokeWidth="1.5" /><circle cx="20" cy="20" r="3" fill="currentColor" /></svg>;
}

function SourceLink({ source }: { source: keyof typeof CALENDAR_SOURCES }) {
  const item = CALENDAR_SOURCES[source];
  return <a className="hc-source" href={item.url} target="_blank" rel="noreferrer">{item.label}<span aria-hidden="true">↗</span></a>;
}

function primaryMark(marks: CalendarMark[]) {
  return marks.find(m => m.kind === "forbidden") ?? marks.find(m => m.kind === "holiday") ?? marks.find(m => m.kind === "bidh") ?? marks[0];
}

export default function HijriCalendar() {
 const background=useBackground("hijri_poster");
  const site = useSite();
  const holidays = useContent("calendar", DEFAULT_CONTENT.calendar);
  const pageIndex = site.pages.findIndex(p => p.path === "/jadwal-salat/kalender");
  const page = site.pages[pageIndex];
  const [selected, setSelected] = useState({ month: 6, day: 1 });
  const [today, setToday] = useState("");
  const detailRef = useRef<HTMLElement>(null);
  const holidayRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const current = () => {
      const key = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Jakarta", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
      setToday(key);
      const month = HIJRI_MONTHS.find(m => key >= m.start && key <= dateKey(monthDate(m.number, m.days)));
      return month ? { month: month.number, day: Math.round((civilDate(key).getTime() - civilDate(month.start).getTime()) / 86_400_000) + 1 } : null;
    };
    const frame = requestAnimationFrame(() => { const value = current(); if (value) setSelected(value); });
    const timer = window.setInterval(current, 60_000);
    return () => { cancelAnimationFrame(frame); clearInterval(timer); };
  }, []);

  const month = HIJRI_MONTHS[selected.month - 1];
  const marks = dayMarks(selected.month, selected.day);
  const selectedDate = monthDate(selected.month, selected.day);
  const monthEvents = Array.from({ length: month.days }, (_, i) => ({ day: i + 1, marks: dayMarks(selected.month, i + 1) })).filter(item => item.marks.length);
  const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" as const : "smooth" as const;
  const selectDay = (month: number, day: number, scroll = true) => {
    setSelected({ month, day });
    if (scroll) detailRef.current?.scrollIntoView({ behavior: reducedMotion(), block: "start" });
  };
  const jumpToMonth = (number: number) => {
    setSelected({ month: number, day: 1 });
    document.getElementById(`hijri-month-${number}`)?.scrollIntoView({ behavior: reducedMotion(), block: "start" });
  };
  const currentMonth = HIJRI_MONTHS.find(m => today >= m.start && today <= dateKey(monthDate(m.number, m.days)));

  return <main className="hc-page">
    <header className="program-page-header hc-nav"><BrandMark /><Link className="program-back" href="/">← Kembali ke beranda</Link></header>

    <div className="hc-shell">
      <section className="hc-poster" {...background} aria-labelledby="hc-title">
        <header className="hc-heading">
          <p className="hc-kicker">PENANGGALAN & PENGINGAT IBADAH</p>
          <div className="hc-arabic-title"><span className="hc-flourish" aria-hidden="true">✧</span><span lang="ar" dir="rtl">التقويم الهجري</span><span className="hc-flourish" aria-hidden="true">✧</span></div>
          <h1 id="hc-title" data-cms-bindings={JSON.stringify([{ path: `pages.${pageIndex}.title`, kind: "text" }])}>{page?.title || "Kalender Hijriah & hari besar"}</h1>
          <div className="hc-year"><span /><Rosette /><strong>{HIJRI_YEAR}<small> H</small></strong><Rosette /><span /></div>
          <p className="hc-subtitle">16 Juni 2026 – 5 Juni 2027 M<span> · </span>{site.identity.name}</p>
        </header>

        <div className="hc-toolbar">
          <div className="hc-legend" aria-label="Keterangan penanda kalender">
            <span><i className="hc-dot fast" />Puasa sunnah</span><span><i className="hc-dot bidh" />Ayyamul Bidh</span><span><i className="hc-dot holiday" />Hari besar</span><span><i className="hc-dot forbidden" />Tidak berpuasa</span><span><i className="hc-dot ramadan" />Ramadan</span>
          </div>
          <div className="hc-tools"><label><span className="hc-sr-only">Lihat bulan Hijriah</span><select aria-label="Lihat bulan Hijriah" value={selected.month} onChange={e => jumpToMonth(Number(e.target.value))}>{HIJRI_MONTHS.map(m => <option key={m.number} value={m.number}>{m.name}</option>)}</select></label><button type="button" disabled={!currentMonth} onClick={() => { if (currentMonth) { const day = Math.round((civilDate(today).getTime() - civilDate(currentMonth.start).getTime()) / 86_400_000) + 1; setSelected({ month: currentMonth.number, day }); document.getElementById(`hijri-month-${currentMonth.number}`)?.scrollIntoView({ behavior: reducedMotion(), block: "center" }); } }}>Hari ini</button></div>
        </div>

        <div className="hc-year-grid">
          {HIJRI_MONTHS.map(m => <article id={`hijri-month-${m.number}`} key={m.number} className={`hc-month${selected.month === m.number ? " is-selected-month" : ""}`} aria-labelledby={`month-title-${m.number}`}>
            <header className="hc-month-heading"><span className="hc-month-number">{String(m.number).padStart(2, "0")}</span><h2 id={`month-title-${m.number}`}>{m.name}</h2><span className="hc-month-arabic" lang="ar" dir="rtl">{m.arabic}</span></header>
            <div className="hc-weekdays">{WEEKDAYS.map(d => <span key={d} className={d === "Jum" ? "is-friday" : ""}>{d}</span>)}</div>
            <div className="hc-days">
              {Array.from({ length: 42 }, (_, i) => {
                const day = i - m.offset + 1;
                if (day < 1 || day > m.days) return <span className="hc-empty" key={`empty-${i}`} aria-hidden="true" />;
                const date = monthDate(m.number, day), key = dateKey(date), items = dayMarks(m.number, day), primary = primaryMark(items);
                const isSelected = selected.month === m.number && selected.day === day;
                return <button key={day} type="button" className={`hc-day${primary ? ` has-${primary.kind}` : ""}${key === today ? " is-today" : ""}${isSelected ? " is-selected" : ""}${date.getUTCDay() === 5 ? " is-friday" : ""}`} aria-pressed={isSelected} aria-current={key === today ? "date" : undefined} aria-label={`${day} ${m.name} ${HIJRI_YEAR} H, ${formatCivilDate(date)}${items.length ? `, ${items.map(item => item.title).join(", ")}` : ""}`} title={items.map(item => item.title).join(" · ") || `${day} ${m.name}`} onClick={() => selectDay(m.number, day)}><strong>{day}</strong><small>{date.getUTCDate()}{date.getUTCDate() === 1 && <span> {new Intl.DateTimeFormat("id-ID", { timeZone: "UTC", month: "short" }).format(date)}</span>}</small><span className="hc-day-dots" aria-hidden="true">{[...new Set(items.map(item => item.kind))].map(kind => <i key={kind} className={`hc-dot ${kind}`} />)}</span></button>;
              })}
            </div>
            <footer className="hc-month-footer"><span>{formatCivilDate(monthDate(m.number, 1), true)} – {formatCivilDate(monthDate(m.number, m.days), true)}</span><span>{m.days} hari</span></footer>
          </article>)}
        </div>
        <p className="hc-calendar-note">Angka besar: Hijriah · Angka kecil: Masehi. Pilih tanggal untuk melihat rincian di bawah. Pergantian hari Hijriah dimulai sejak Magrib.</p>
        <div className="hc-poster-signature"><span /><Rosette /><p>Menyusun hari, menghidupkan kebaikan.</p><Rosette /><span /></div>
      </section>

      <div className="hc-isbat-note"><span aria-hidden="true">ⓘ</span><p>Penanggalan mengacu pada Kalender Hijriah Indonesia Kemenag 2026–2027. Awal Ramadan, Syawal, dan Zulhijah tetap mengikuti keputusan sidang isbat pemerintah.</p></div>

      <section className="hc-detail-section" ref={detailRef} aria-labelledby="hc-detail-title">
        <div className="hc-date-detail" aria-live="polite" aria-atomic="true">
          <p className="hc-kicker">TANGGAL PILIHAN</p><h2 id="hc-detail-title">{selected.day} {month.name} <span>{HIJRI_YEAR} H</span></h2>
          <p className="hc-detail-civil">{new Intl.DateTimeFormat("id-ID", { timeZone: "UTC", weekday: "long" }).format(selectedDate)}, {formatCivilDate(selectedDate)}</p>
          {marks.length ? marks.map(item => <article className={`hc-event-detail ${item.kind}`} key={item.title}><h3><i className={`hc-dot ${item.kind}`} />{item.title}</h3><p>{item.detail}</p><SourceLink source={item.source} /></article>) : <p className="hc-no-event">Tidak ada penanda puasa sunnah khusus atau hari besar pada tanggal ini.</p>}
          <Link className="hc-guide-link" href="/panduan-ibadah">Baca panduan doa & salat <span aria-hidden="true">↗</span></Link>
        </div>
        <div className="hc-month-events"><div className="hc-section-heading"><div><p className="hc-kicker">PENGINGAT BULAN INI</p><h2>{month.name}</h2></div><span>{monthEvents.length} hari bertanda</span></div>
          <div className="hc-events-scroll" tabIndex={0} aria-label={`Daftar penanda bulan ${month.name}, gulir untuk melihat semua`}>
            {monthEvents.map(item => <button key={item.day} type="button" aria-pressed={selected.day === item.day} className={selected.day === item.day ? "is-active" : ""} onClick={() => selectDay(selected.month, item.day, false)}><span className="hc-event-day">{String(item.day).padStart(2, "0")}<small>{new Intl.DateTimeFormat("id-ID", { timeZone: "UTC", month: "short", day: "numeric" }).format(monthDate(selected.month, item.day))}</small></span><span>{item.marks.map(mark => <span className="hc-event-label" key={mark.title}><i className={`hc-dot ${mark.kind}`} />{mark.title}</span>)}</span><span aria-hidden="true">↗</span></button>)}
          </div>
        </div>
      </section>

      <section className="hc-fasting" aria-labelledby="hc-fasting-title"><div className="hc-section-heading"><div><p className="hc-kicker">MENGISI HARI DENGAN IBADAH</p><h2 id="hc-fasting-title">Mengenal puasa sunnah</h2></div><p>Waktu pelaksanaan dan catatan singkat,<br />dengan rujukan yang bisa dibaca kembali.</p></div><div className="hc-fasting-grid">{FASTING_GUIDES.map((guide, i) => <article key={guide.title}><div className="hc-guide-top"><span>{String(i + 1).padStart(2, "0")}</span><Rosette /></div><h3>{guide.title}</h3><span className="hc-guide-time">{guide.time}</span><p>{guide.text}</p><SourceLink source={guide.source} /></article>)}</div></section>

      <section className="hc-other-holidays" aria-labelledby="hc-holidays-title"><div className="hc-section-heading"><div><p className="hc-kicker">SALING MENGHORMATI, HIDUP BERDAMPINGAN</p><h2 id="hc-holidays-title">Hari besar lintas agama</h2></div><div className="hc-rail-controls"><button aria-label="Hari besar sebelumnya" onClick={() => holidayRef.current?.scrollBy({ left: -280, behavior: reducedMotion() })}>←</button><button aria-label="Hari besar berikutnya" onClick={() => holidayRef.current?.scrollBy({ left: 280, behavior: reducedMotion() })}>→</button></div></div><div className="hc-holiday-rail" ref={holidayRef} tabIndex={0} aria-label="Hari besar lintas agama, geser ke samping">{holidays.holidays.map((item, index) => <article key={`${item.event}-${index}`}><span>{item.date} · {item.year}</span><h3 data-cms-bindings={JSON.stringify([{ path: `content.calendar.holidays.${index}.event`, kind: "text" }])}>{item.event}</h3><p>{item.faith}</p></article>)}</div><a className="hc-source" href={holidays.sourceUrl} target="_blank" rel="noreferrer">Sumber hari libur nasional <span aria-hidden="true">↗</span></a></section>

      <section className="hc-references" aria-label="Sumber penanggalan"><p className="hc-kicker">RUJUKAN PENANGGALAN</p><SourceLink source="calendar2026" /><SourceLink source="calendar2027" /></section>
      {!!page?.blocks.length && <CmsBlocks blocks={page.blocks} />}
    </div>
    <footer className="hc-footer"><BrandMark /><p>{site.identity.address}</p><Link href="/jadwal-salat">Lihat jadwal salat lengkap ↗</Link></footer>
  </main>;
}
