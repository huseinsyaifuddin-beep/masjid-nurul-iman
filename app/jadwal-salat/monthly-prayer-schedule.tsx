"use client";
import { useBackground } from "../cms/background";
import { useContent } from "../cms/provider";
import { DEFAULT_CONTENT } from "../../lib/cms/content-defaults";

import { useEffect, useState } from "react";

const prayerColumns = ["Imsak", "Subuh", "Terbit", "Zuhur", "Asar", "Magrib", "Isya"] as const;
type PrayerColumn = (typeof prayerColumns)[number];
type PrayerRow = { day: number; times: Record<PrayerColumn, string> };
type DateParts = { year: number; month: number; day: number };

function jakartaDateParts() {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Jakarta",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());
  const get = (type: string) => Number(parts.find((part) => part.type === type)?.value ?? 0);
  return { year: get("year"), month: get("month"), day: get("day") };
}

export default function MonthlyPrayerSchedule() {
  const background=useBackground("prayer_poster");
  const iqamah=useContent("iqamah",DEFAULT_CONTENT.iqamah);
  const [selected, setSelected] = useState<DateParts | null>(null);
  const [current, setCurrent] = useState<DateParts | null>(null);
  const [rows, setRows] = useState<PrayerRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);
  const monthName = selected
    ? new Intl.DateTimeFormat("id-ID", { month: "long", year: "numeric" }).format(new Date(selected.year, selected.month - 1, 1))
    : "";

  useEffect(() => {
    const today = jakartaDateParts();
    void Promise.resolve().then(()=>{setCurrent(today);setSelected(today);});
  }, []);

  const selectedMonth=selected?.month, selectedYear=selected?.year;
  useEffect(() => {
    if (!selectedMonth || !selectedYear) return;
    const controller = new AbortController();
    void Promise.resolve().then(async()=>{
      if(controller.signal.aborted)return;
      setLoading(true);setError("");setRows([]);
      try {
        const response=await fetch('/api/prayer/month?month='+selectedMonth+'&year='+selectedYear,{signal:controller.signal,cache:"no-store"});
        const data=await response.json();
        if(!response.ok)throw new Error(data.error||"Jadwal salat belum dapat dimuat.");
        if(!controller.signal.aborted)setRows(data.rows);
      }catch(requestError){if(!controller.signal.aborted){setError(requestError instanceof Error?requestError.message:"Jadwal salat belum dapat dimuat.");setRows([]);}}
      finally{if(!controller.signal.aborted)setLoading(false);}
    });
    return()=>controller.abort();
  },[selectedMonth,selectedYear,refreshKey]);

  function shiftMonth(offset: number) {
    if (!selected) return;
    const next = new Date(selected.year, selected.month - 1 + offset, 1);
    setSelected({ ...selected, year: next.getFullYear(), month: next.getMonth() + 1 });
  }

  return (
    <section className="monthly-prayer-sheet" {...background} aria-labelledby="monthly-prayer-title">
      <header className="monthly-prayer-banner">
        <span className="monthly-prayer-lantern monthly-prayer-lantern-left" aria-hidden="true" />
        <span className="monthly-prayer-lantern monthly-prayer-lantern-right" aria-hidden="true" />
        <div className="monthly-prayer-plaque">
          <div className="monthly-prayer-brand" aria-label="Masjid Nurul Iman"><span>N</span><strong>MASJID<br />NURUL IMAN</strong></div>
          <div className="monthly-prayer-kicker"><span>JADWAL WAKTU SALAT</span><span>WILAYAH AMBULU · WIB</span></div>
          <h1 id="monthly-prayer-title">Jadwal Salat</h1>
          <p className="monthly-prayer-location">Dusun Tutul · Desa Tegalsari · Kecamatan Ambulu</p>
        </div>
      </header>

      <div className="monthly-prayer-content">
        <div className="monthly-prayer-toolbar">
          <div><span className="monthly-prayer-eyebrow">JADWAL SEBULAN</span><h2>{monthName || "Memuat jadwal"}</h2></div>
          <div className="monthly-prayer-controls" aria-label="Pilih bulan jadwal">
            <button type="button" onClick={() => shiftMonth(-1)} aria-label="Bulan sebelumnya">←</button>
            <button type="button" onClick={() => current && setSelected(current)} className="monthly-prayer-current" disabled={!current}>Bulan ini</button>
            <button type="button" onClick={() => shiftMonth(1)} aria-label="Bulan berikutnya">→</button>
          </div>
        </div>

        {error ? <div className="monthly-prayer-message is-error" role="alert"><strong>Jadwal belum bisa dimuat.</strong><p>{error}</p><button type="button" onClick={() => setRefreshKey((value) => value + 1)}>Coba lagi</button></div> : null}
        {loading && !rows.length ? <div className="monthly-prayer-message" role="status">Memuat jadwal salat{monthName ? ` untuk ${monthName}` : ""}…</div> : null}

        <div className="monthly-prayer-table-scroll" role="region" aria-label={`Jadwal salat ${monthName || "bulanan"}`} tabIndex={0}>
          <table className="monthly-prayer-table">
            <thead><tr><th scope="col">Hari</th><th scope="col">Tanggal</th>{prayerColumns.map((name) => <th scope="col" key={name}>{name}</th>)}</tr></thead>
            <tbody>
              {selected ? rows.map((row) => {
                const date = new Date(selected.year, selected.month - 1, row.day);
                const isToday = row.day === current?.day && selected.month === current?.month && selected.year === current?.year;
                return <tr className={isToday ? "is-today" : ""} key={row.day}>
                  <th scope="row">{new Intl.DateTimeFormat("id-ID", { weekday: "long" }).format(date)}</th>
                  <td><time dateTime={`${selected.year}-${String(selected.month).padStart(2, "0")}-${String(row.day).padStart(2, "0")}`}>{new Intl.DateTimeFormat("id-ID", { day: "2-digit", month: "long" }).format(date)}</time></td>
                  {prayerColumns.map((name) => <td key={name}>{row.times[name]}</td>)}
                </tr>;
              }) : null}
            </tbody>
          </table>
          {!loading && !rows.length && !error ? <div className="monthly-prayer-message">Belum ada data jadwal untuk bulan ini.</div> : null}
        </div>

        <div className="cms-iqamah"><strong>Jeda iqamah setelah azan</strong>{!iqamah.published?<p>Mengikuti pengumuman takmir masjid.</p>:<div>{Object.entries(iqamah.minutes).map(([name,minutes])=><span key={name}>{name[0].toUpperCase()+name.slice(1)} <b>{minutes} menit</b></span>)}</div>}</div>
        <footer className="monthly-prayer-source">
          <p>Metode perhitungan: Kemenag RI (metode 20), mazhab Syafi’i · Zona waktu Asia/Jakarta (WIB).</p>
          <p>Jadwal dihitung melalui AlAdhan API dengan metode Kemenag RI. Waktu setempat dapat mengikuti penyesuaian takmir.</p>
          <a href="https://sihat.kemenag.go.id/jadwal-salat" target="_blank" rel="noreferrer">Cek rujukan resmi SIHAT Kemenag <span>↗</span></a>
        </footer>
      </div>
    </section>
  );
}
