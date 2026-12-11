"use client";
import { useBackground } from "../../cms/background";
import { usePageCopy } from "../../cms/page-copy";
import { useCmsPreview } from "../../cms/preview-context";

import { useEffect, useState } from "react";
import Image from "next/image";
import { useContent } from "../../cms/provider";
import { DEFAULT_CONTENT } from "../../../lib/cms/content-defaults";
import "./editing.css";
import FridayReports from "./friday-reports";

const months = [
  "Januari", "Februari", "Maret", "April", "Mei", "Juni",
  "Juli", "Agustus", "September", "Oktober", "November", "Desember",
];

const reportCategories = [
  { icon: "⌂", title: "Operasional masjid", detail: "Perawatan dan kebutuhan ibadah" },
  { icon: "۞", title: "Pendidikan & kajian", detail: "Belajar, kajian, dan pembinaan" },
  { icon: "♡", title: "Sosial & kepedulian", detail: "Bantuan jamaah dan warga" },
  { icon: "✳", title: "Zakat, infak & qurban", detail: "Dana program dan penyaluran" },
];

const documentationSlots = ["Kegiatan masjid", "Penyaluran bantuan", "Program jamaah"];

export default function TransparencyReports() {
  const background=useBackground("reports_poster");
  const visualCopy=usePageCopy("/tentang/transparansi");
  const reports=useContent("reports",DEFAULT_CONTENT.reports);
  const { preview, editable } = useCmsPreview();
  const [period, setPeriod] = useState<{ year: number; month: number } | null>(null);
  const [view, setView] = useState<"monthly"|"friday">("monthly");

  useEffect(() => {
    const parts = new Intl.DateTimeFormat("en-US", {
      timeZone: "Asia/Jakarta",
      year: "numeric",
      month: "2-digit",
    }).formatToParts(new Date());
    const value = (type: string) => Number(parts.find((part) => part.type === type)?.value ?? 0);
    void Promise.resolve().then(()=>setPeriod({ year: value("year"), month: value("month") - 1 }));
  }, []);

  useEffect(()=>{
    if(!preview)return;
    const listener=(event:MessageEvent)=>{if(event.origin!==location.origin||event.source!==window.parent||event.data?.type!=="cms-report-period"||typeof event.data.period!=="string"||!/^(19|20|21)\d{2}-(0[1-9]|1[0-2])$/.test(event.data.period))return;const [year,month]=event.data.period.split("-").map(Number);setPeriod({year,month:month-1});setView(event.data.view==="friday"?"friday":"monthly");};
    window.addEventListener("message",listener);return()=>window.removeEventListener("message",listener);
  },[preview]);

  const periodKey = period ? `${period.year}-${String(period.month + 1).padStart(2,"0")}` : "";
  const reportIndex = reports.findIndex(r => r.period === periodKey);
  const savedReport = reports[reportIndex];
  const report = savedReport && (preview || savedReport.published) ? savedReport : undefined;
  const reportPath = `content.reports.${reportIndex}`;
  const binding = (field: string, kind: "text" | "number" | "image" | "context" = "text") => report ? JSON.stringify([{path:`${reportPath}${field ? `.${field}` : ""}`,kind}]) : undefined;
  const copyBinding = (key: string) => JSON.stringify([{path:`pageCopy./tentang/transparansi.${key}`,kind:"text"}]);
  const money=(n:number)=>new Intl.NumberFormat("id-ID",{style:"currency",currency:"IDR",maximumFractionDigits:0}).format(n);
  function shiftYear(offset: number) {
    setPeriod((current) => current&&current.year+offset>=1900&&current.year+offset<=2199 ? { ...current, year: current.year + offset } : current);
  }

  return (
    <section className="transparency-report" aria-labelledby="transparency-title">
      {view==="monthly"&&preview && period && <div className="transparency-editor-status" role="status"><div><strong>{months[period.month]} {period.year}</strong><span>{!savedReport ? "Belum ada laporan untuk bulan ini." : savedReport.published ? "Akan tampil di website setelah draf diterbitkan." : "Draf laporan · belum ditampilkan kepada pengunjung."}</span></div>{editable && (report ? <button type="button" data-cms-bindings={binding("", "context")}>Atur laporan bulan ini ↗</button> : <button type="button" data-cms-create-report={periodKey}>＋ Buat laporan bulan ini</button>)}</div>}
      <div className={`transparency-poster${view==="friday"?" is-friday":""}`} {...background}>
        <header className="transparency-poster-header">
          <div className="transparency-poster-brand">
            <span className="transparency-logo-tile"><Image src={visualCopy["image_transparency_reports_1"]} alt="" width={58} height={58} unoptimized data-cms-bindings={JSON.stringify([{path:("pageCopy./tentang/transparansi"+".image_transparency_reports_1"),kind:"image"}])} /></span>
            <strong data-cms-bindings={JSON.stringify([{path:("pageCopy./tentang/transparansi"+".text_transparency_reports_2"),kind:"text"},{path:("pageCopy./tentang/transparansi"+".text_transparency_reports_3"),kind:"text"}])}>{visualCopy["text_transparency_reports_2"]}<br />{visualCopy["text_transparency_reports_3"]}</strong>
          </div>
          <div className="transparency-year-controls" aria-label="Pilih tahun laporan" data-cms-interactive="true">
            <button type="button" onClick={() => shiftYear(-1)} disabled={!period||period.year<=1900} aria-label="Tahun sebelumnya">←</button>
            <span>{period?.year ?? "----"}</span>
            <button type="button" onClick={() => shiftYear(1)} disabled={!period||period.year>=2199} aria-label="Tahun berikutnya">→</button>
          </div>
        </header>

        <header className="transparency-hero">
          <p className="transparency-eyebrow" data-cms-bindings={JSON.stringify([{path:("pageCopy./tentang/transparansi"+".text_transparency_reports_4"),kind:"text"}])}>{visualCopy["text_transparency_reports_4"]}</p>
          <h1 id="transparency-title">{view==="friday"?<><span>Laporan</span><em>Infak Jumat</em></>:<><span data-cms-bindings={JSON.stringify([{path:("pageCopy./tentang/transparansi"+".text_transparency_reports_5"),kind:"text"}])}>{visualCopy["text_transparency_reports_5"]}</span><em data-cms-bindings={JSON.stringify([{path:("pageCopy./tentang/transparansi"+".text_transparency_reports_6"),kind:"text"}])}>{visualCopy["text_transparency_reports_6"]}</em></>}</h1>
          <div className="transparency-period-chip"><span data-cms-bindings={JSON.stringify([{path:("pageCopy./tentang/transparansi"+".text_transparency_reports_7"),kind:"text"}])}>{visualCopy["text_transparency_reports_7"]}</span><strong data-cms-bindings={view==="monthly"?binding("", "context"):undefined}>{period ? `${months[period.month]} ${period.year}` : "Memuat…"}</strong></div>
        </header>

        <div className="transparency-report-modes" role="group" aria-label="Jenis laporan" data-cms-interactive="true"><button type="button" aria-pressed={view==="monthly"} onClick={()=>setView("monthly")}>Program bulanan</button><button type="button" aria-pressed={view==="friday"} onClick={()=>setView("friday")}>Infak Jumat mingguan</button></div>

        <div className="transparency-month-tabs" role="tablist" aria-label="Bulan laporan" data-cms-interactive="true">
          {months.map((month, index) => (
            <button
              type="button"
              role="tab"
              id={`report-tab-${index}`}
              aria-selected={period?.month === index}
              aria-controls="report-panel"
              key={month}
              disabled={!period}
              onClick={() => setPeriod((current) => current ? { ...current, month: index } : current)}
            >{month}</button>
          ))}
        </div>

        <div id="report-panel" className="transparency-panel" role="tabpanel" aria-labelledby={period ? `report-tab-${period.month}` : undefined}>
          {view==="friday"?<FridayReports key={periodKey} period={periodKey}/>:<>
          <div className="transparency-category-grid">
            {(report?.categories||reportCategories).map((category,index) => (
              <article className="transparency-program-row" key={index}>
                <span className="transparency-program-name"><span className="transparency-program-icon" aria-hidden="true" data-cms-bindings={binding(`categories.${index}.icon`)}>{category.icon}</span><span><strong data-cms-bindings={binding(`categories.${index}.title`)}>{category.title}</strong><small data-cms-bindings={binding(`categories.${index}.detail`)}>{category.detail}</small></span></span>
                <strong className="transparency-program-amount" data-cms-bindings={binding(`categories.${index}.amount`, "number")}>{report?money(report.categories[index].amount):"Belum tersedia"}</strong>
              </article>
            ))}
          </div>

          <div className="transparency-total">
            <span data-cms-bindings={JSON.stringify([{path:("pageCopy./tentang/transparansi"+".text_transparency_reports_8"),kind:"text"}])}>{visualCopy["text_transparency_reports_8"]}</span>
            <strong data-cms-bindings={binding("categories", "context")} title={editable ? "Total dihitung otomatis. Klik untuk mengubah rincian kategori." : undefined}>{report?money(report.categories.reduce((s,c)=>s+c.amount,0)):"Belum tersedia"}</strong>
          </div>

          <div className="transparency-thanks">
            <strong data-cms-bindings={JSON.stringify([{path:("pageCopy./tentang/transparansi"+".text_transparency_reports_9"),kind:"text"}])}>{visualCopy["text_transparency_reports_9"]}</strong>
            <p><span data-cms-bindings={copyBinding("text_transparency_reports_10")}>{visualCopy["text_transparency_reports_10"]}</span>{" "}{period ? `${months[period.month]} ${period.year}` : "bulanan"}{" "}<span data-cms-bindings={copyBinding(savedReport?.published ? "text_report_published" : "text_report_unpublished")}>{visualCopy[savedReport?.published ? "text_report_published" : "text_report_unpublished"]}</span></p>
          </div>

          <section className="transparency-documentation" aria-label="Dokumentasi kegiatan laporan">
            {Array.from({length: Math.max(3, report?.photos.length || 0)}, (_, index) => {
              const slot = report?.photoCaptions[index] || documentationSlots[index] || `Dokumentasi ${index + 1}`;
              return <div className={`transparency-documentation-slot documentation-slot-${index + 1}${report?.photos[index] ? " has-photo" : ""}`} key={index}>
                <div className="transparency-photo-target" data-cms-image-target={report ? `${reportPath}.photos.${index}` : undefined} aria-label={`Ubah foto ${slot}`}>
                  {report?.photos[index] ? <Image src={report.photos[index]} width={700} height={500} unoptimized alt={slot} data-cms-bindings={binding(`photos.${index}`, "image")}/> : <><span aria-hidden="true">▧</span><small>{visualCopy["text_transparency_reports_11"]}</small></>}
                </div>
                <strong className="transparency-photo-caption" data-cms-bindings={binding(`photoCaptions.${index}`)}>{slot}</strong>
              </div>;
            })}
          </section>
          </>}
        </div>
        <footer className="transparency-poster-footer"><span data-cms-bindings={JSON.stringify([{path:("pageCopy./tentang/transparansi"+".text_transparency_reports_12"),kind:"text"}])}>{visualCopy["text_transparency_reports_12"]}</span><span data-cms-bindings={JSON.stringify([{path:("pageCopy./tentang/transparansi"+".text_transparency_reports_13"),kind:"text"}])}>{visualCopy["text_transparency_reports_13"]}</span></footer>
      </div>
    </section>
  );
}
