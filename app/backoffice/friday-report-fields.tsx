"use client";
import { useState } from "react";
import { fridayDateLabel, fridayLedger, fridayMoney, fridaySummary, type FridayCashReport, type FridayWeek } from "../../lib/cms/friday-reports";
import { Field, Toggle } from "./fields";
import MoneyField from "./money-field";
import "./friday-report-fields.css";

export default function FridayReportFields({ value, change }: { value: FridayCashReport; change: (value: FridayCashReport) => void }) {
  const [selected, setSelected] = useState(0), week = value.weeks[selected], ledger = fridayLedger(value, true), summary = fridaySummary(value, true);
  function update(fn: (week: FridayWeek) => FridayWeek) { change({ ...value, weeks: value.weeks.map((item, index) => index === selected ? fn(item) : item) }); }
  return <div className="bo-friday-fields"><p className="bo-friday-help">Isi kas bulan {value.period}, lalu pilih Jumat yang ingin dicatat. Saldo awal tiap Jumat mengikuti saldo akhir Jumat sebelumnya. Laporan ini terpisah dari total laporan program bulanan.</p>
    <MoneyField label="Saldo awal bulan" value={String(value.openingBalance)} onChange={amount => change({ ...value, openingBalance: Number(amount || 0) })} hint="Kas yang sudah tersedia sebelum Jumat pertama. Saldo dari laporan bulan sebelumnya disalin saat bulan baru dibuat; sesuaikan bila ada koreksi."/>
    <div className="bo-friday-tabs" role="group" aria-label="Jumat yang diedit">{value.weeks.map((item, index) => <button type="button" key={item.date} aria-pressed={index === selected} onClick={() => setSelected(index)}>Jumat {index + 1}<small>{Number(item.date.slice(-2))}</small></button>)}</div>
    {week && <section className="bo-friday-week"><header><h3>Jumat minggu {selected + 1}</h3><span>{fridayDateLabel(week.date)}</span></header><Toggle label="Tampilkan laporan Jumat ini" checked={week.published} onChange={published => update(item => ({ ...item, published }))}/>
      <p className="bo-friday-opening">Saldo sebelum Jumat ini <strong>{fridayMoney(ledger[selected].opening)}</strong></p>
      <MoneyField label="Infak Jumat diterima" value={String(week.infaq)} onChange={amount => update(item => ({ ...item, infaq: Number(amount || 0) }))}/>
      <MoneyField label="Pemasukan lain" value={String(week.otherIncome)} onChange={amount => update(item => ({ ...item, otherIncome: Number(amount || 0) }))} hint="Tambahan kas di luar infak Jumat, jika ada."/>
      <div className="bo-friday-expenses"><h4>Rincian pengeluaran</h4>{week.expenses.map((expense, index) => <div key={index}><Field label={`Keterangan pengeluaran ${index + 1}`} value={expense.label} onChange={label => update(item => ({ ...item, expenses: item.expenses.map((row, itemIndex) => itemIndex === index ? { ...row, label } : row) }))}/><MoneyField label={`Nominal pengeluaran ${index + 1}`} value={String(expense.amount)} onChange={amount => update(item => ({ ...item, expenses: item.expenses.map((row, itemIndex) => itemIndex === index ? { ...row, amount: Number(amount || 0) } : row) }))}/><button type="button" className="bo-text-button bo-danger" aria-label={`Hapus pengeluaran ${index + 1}`} onClick={() => update(item => ({ ...item, expenses: item.expenses.filter((_, itemIndex) => itemIndex !== index) }))}>Hapus pengeluaran</button></div>)}<button type="button" className="bo-button bo-secondary" disabled={week.expenses.length >= 100} onClick={() => update(item => ({ ...item, expenses: [...item.expenses, { label: "", amount: 0 }] }))}>+ Tambah pengeluaran</button></div>
      <Field label="Catatan Jumat (opsional)" value={week.note} onChange={note => update(item => ({ ...item, note }))} multiline/>
      <div className={`bo-friday-balance${ledger[selected].closing < 0 ? " is-negative" : ""}`}><span>Saldo akhir Jumat ini</span><strong>{fridayMoney(ledger[selected].closing)}</strong><small>Otomatis: saldo awal + infak + pemasukan lain − pengeluaran.</small></div>
    </section>}
    <p className="bo-friday-total">Saldo akhir semua catatan bulan ini: <strong>{fridayMoney(summary.closing)}</strong></p><small className="bo-friday-publish-help">Aktifkan “Tampilkan laporan Jumat ini”, terapkan ke halaman, lalu Terbitkan melalui bar atas. Catatan yang belum ditampilkan tidak masuk rekap pengunjung.</small>
  </div>;
}
