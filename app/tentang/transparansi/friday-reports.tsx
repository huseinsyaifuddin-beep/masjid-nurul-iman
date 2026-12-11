"use client";
import { useState } from "react";
import { useContent } from "../../cms/provider";
import { useCmsPreview } from "../../cms/preview-context";
import { fridayDates, fridayDateLabel, fridayLedger, fridayMoney, fridaySummary } from "../../../lib/cms/friday-reports";
import "./friday-reports.css";
import { DEFAULT_CONTENT } from "../../../lib/cms/content-defaults";

export default function FridayReports({ period }: { period: string }) {
  const reports = useContent("fridayReports", DEFAULT_CONTENT.fridayReports), { preview, editable } = useCmsPreview();
  const [selected, setSelected] = useState(0);
  if (!period) return <p className="friday-empty" role="status">Memuat laporan infak Jumat…</p>;
  const dates = fridayDates(period), reportIndex = reports.findIndex(item => item.period === period), report = reports[reportIndex];
  const ledger = report ? fridayLedger(report, preview) : [], summary = report ? fridaySummary(report, preview) : null;
  const date = dates[Math.min(selected, dates.length - 1)], current = ledger.find(week => week.date === date), path = `content.fridayReports.${reportIndex}`;
  const binding = report ? JSON.stringify([{ path, kind: "context" }]) : undefined;
  return <section className="friday-reports" aria-labelledby="friday-heading">
    <div className="friday-heading"><div><p>KAS MINGGUAN MASJID</p><h2 id="friday-heading">Amanah infak setiap Jumat.</h2><span>Saldo awal, penerimaan, penggunaan dana, dan kas yang tersisa.</span></div>{editable && (report ? <button type="button" className="friday-edit-button" data-cms-bindings={binding}>Atur infak Jumat ↗</button> : <button type="button" className="friday-edit-button" data-cms-create-friday-report={period}>+ Buat laporan Jumat bulan ini</button>)}</div>
    <div className="friday-week-tabs" role="tablist" aria-label="Pilih Jumat dalam bulan ini" data-cms-interactive="true">{dates.map((item, index) => <button key={item} type="button" id={`friday-tab-${index}`} role="tab" aria-selected={selected === index} aria-controls="friday-week-panel" onClick={() => setSelected(index)}>Jumat minggu {index + 1}<span>{fridayDateLabel(item)}</span>{preview&&report&&!report.weeks[index].published&&<small>Draf</small>}</button>)}</div>
    <div className="friday-week-panel" id="friday-week-panel" role="tabpanel" aria-labelledby={`friday-tab-${selected}`}>
      <div className="friday-week-title"><div><span>JUMAT MINGGU {selected + 1}</span><h3>{fridayDateLabel(date)}</h3></div>{current&&<span className={`friday-status${current.published ? " is-published" : ""}`}>{current.published ? "Laporan tersedia" : "Draf laporan"}</span>}</div>
      {current ? <><div className="friday-balance-grid">{[
        ['Saldo awal / kas sebelumnya',current.opening,'opening'],['Infak Jumat diterima',current.infaq,'income'],['Pemasukan lain',current.otherIncome,'other'],['Total pengeluaran',current.expenseTotal,'expenses'],['Saldo akhir / kas tersedia',current.closing,'balance'],
      ].map(([label,amount,key]) => <article key={key} className={`friday-stat is-${key}`}><span>{label}</span><strong data-cms-bindings={editable?binding:undefined}>{fridayMoney(Number(amount))}</strong>{key==='balance'&&<small>Menjadi saldo awal Jumat berikutnya</small>}</article>)}</div>
      <div className="friday-expense-list"><h4>Penggunaan dana</h4>{current.expenses.length ? <div>{current.expenses.map((expense,index) => <div key={index}><span>{expense.label || "Pengeluaran"}</span><strong>{fridayMoney(expense.amount)}</strong></div>)}</div> : <p>Belum ada pengeluaran yang dicatat untuk Jumat ini.</p>}</div>{current.note&&<p className="friday-note" data-cms-bindings={editable?binding:undefined}>{current.note}</p>}</> : <div className="friday-empty"><span aria-hidden="true">◇</span><h4>Laporan Jumat ini belum tersedia.</h4><p>{preview ? "Buat laporan atau aktifkan catatan Jumat ini melalui pengaturan infak Jumat." : "Catatan penerimaan dan penggunaan dana akan ditampilkan setelah diterbitkan pengurus."}</p></div>}
    </div>
    {summary&&summary.count>0&&<section className="friday-month-summary" aria-labelledby="friday-recap-title"><div className="friday-recap-heading"><div><span>REKAP BULAN INI</span><h3 id="friday-recap-title">Kas infak Jumat</h3></div><small>{preview ? "Termasuk catatan draf" : `${summary.count} laporan Jumat tersedia`}</small></div><div className="friday-recap-amounts"><div><span>Total infak Jumat</span><strong>{fridayMoney(summary.infaq)}</strong></div><div><span>Pemasukan lain</span><strong>{fridayMoney(summary.otherIncome)}</strong></div><div><span>Pengeluaran</span><strong>{fridayMoney(summary.expenses)}</strong></div><div className="is-balance"><span>Saldo akhir</span><strong>{fridayMoney(summary.closing)}</strong></div></div>
    <div className="friday-recap-scroll"><table><caption>Ringkasan penerimaan dan pengeluaran setiap Jumat</caption><thead><tr><th>Jumat</th><th>Infak</th><th>Pengeluaran</th><th>Saldo akhir</th></tr></thead><tbody>{ledger.map(week => <tr key={week.date}><td>Jumat {dates.indexOf(week.date) + 1}<small>{fridayDateLabel(week.date)}</small></td><td>{fridayMoney(week.infaq)}</td><td>{fridayMoney(week.expenseTotal)}</td><td>{fridayMoney(week.closing)}</td></tr>)}</tbody></table></div><p>Saldo awal bulan {fridayMoney(summary.opening)} + infak + pemasukan lain − pengeluaran. {preview ? "Pengunjung hanya melihat catatan Jumat yang ditampilkan setelah publikasi." : "Rekap mengikuti laporan Jumat yang sudah diterbitkan."} Angka ini dicatat terpisah dari laporan program bulanan.</p></section>}
  </section>;
}
