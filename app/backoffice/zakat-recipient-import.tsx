"use client";

import { useMemo, useRef, useState } from "react";
import { ASNAF, ASNAF_SOURCE, type Asnaf } from "../../lib/aid/asnaf";
import type { AidProgram, Recipient } from "../../lib/aid/model";
import { checkImportRows, parseRecipientSheet, recipientImportPayload, validateWorkbookArchive, type ImportRow } from "../../lib/aid/recipient-import";
import { importQurbanRecipients, importZakatRecipients } from "../../lib/aid/repository";
import "./zakat-recipient-import.css";
import ZakatImportSetup from "./zakat-import-setup";

type WorkbookSheet = { sheet: string; data: unknown[][] };
const pageSize = 20;
export default function ZakatRecipientImport({ program = "zakat", externalReady, recipients, disabled, onImported,periodId,money=false }: { money?:boolean;periodId:string;program?: AidProgram; externalReady?: boolean; recipients: Recipient[]; disabled: boolean; onImported: () => Promise<void> }) {
  const [sheets, setSheets] = useState<WorkbookSheet[]>([]), [sheetIndex, setSheetIndex] = useState(0);
  const [rows, setRows] = useState<ImportRow[]>([]), [fileName, setFileName] = useState("");
  const [reading, setReading] = useState(false), [saving, setSaving] = useState(false), [saved, setSaved] = useState(false);
  const [error, setError] = useState(""), [message, setMessage] = useState(""), [page, setPage] = useState(0);
  const [databaseReady, setDatabaseReady] = useState(false);
  const operation = useRef(false);
  const checked = useMemo(() => checkImportRows(rows, recipients, program), [rows, recipients, program]);
  const eligible = checked.filter(row => !row.duplicate && !row.errors.length);
  const invalid = checked.filter(row => !row.duplicate && row.errors.length);
  const duplicates = checked.filter(row => row.duplicate);
  const locked = disabled || reading || saving;
  const ready = externalReady ?? databaseReady;

  function selectSheet(index: number, workbook = sheets) {
    setSheetIndex(index); setPage(0); setError(""); setSaved(false); setRows([]);
    try { setRows(parseRecipientSheet(workbook[index].data, program).map(row=>money?{...row,planned_bags:""}:row)); }
    catch (e) { setError(e instanceof Error ? e.message : "Lembar tidak dapat dibaca."); }
  }
  async function readFile(file: File) {
    if (operation.current) return;
    setError(""); setMessage(""); setRows([]); setSheets([]); setSaved(false); setPage(0); setFileName("");
    if (!/\.xlsx$/i.test(file.name)) { setError("Gunakan file .xlsx. Untuk file .xls, simpan ulang sebagai Excel Workbook (.xlsx) terlebih dahulu."); return; }
    if (file.size > 5 * 1024 * 1024) { setError("File Excel maksimal 5 MB."); return; }
    operation.current = true; setReading(true);
    try {
      const buffer = await file.arrayBuffer(); validateWorkbookArchive(buffer);
      const { default: readXlsxFile } = await import("read-excel-file/browser");
      const workbook = await readXlsxFile(new Blob([buffer]));
      if (!workbook.length) throw new Error("File tidak berisi lembar kerja.");
      setSheets(workbook); setFileName(file.name);
      const first = workbook.findIndex(sheet => { try { parseRecipientSheet(sheet.data, program); return true; } catch { return false; } });
      selectSheet(first < 0 ? 0 : first, workbook);
    } catch (e) { setError(e instanceof Error && /File|Excel|Gunakan|Isi/.test(e.message) ? e.message : "File Excel tidak dapat dibaca. Pastikan file .xlsx tidak rusak atau dikunci kata sandi, lalu unggah ulang."); }
    finally { operation.current = false; setReading(false); }
  }
  async function saveImport() {
    if (operation.current || locked || !ready || saved || invalid.length || !eligible.length) return;
    operation.current = true; setSaving(true); setError(""); setMessage("");
    try {
      const payload = eligible.map(row => recipientImportPayload(row, program));
      const result = await (program === "zakat" ? importZakatRecipients(payload,periodId) : importQurbanRecipients(payload,periodId));
      setSaved(true);
      const skipped = duplicates.length + result.skipped;
      const success = `${result.inserted} penerima berhasil ditambahkan${skipped ? `; ${skipped} duplikat dilewati` : ""}.`;
      try { await onImported(); setMessage(`${success} Daftar penerima sudah diperbarui.`); }
      catch { setMessage(`${success} Daftar belum dapat dimuat ulang. Klik Muat ulang; data tidak perlu diimpor lagi.`); }
    } catch (e) { setError(e instanceof Error ? e.message : "Impor belum berhasil. Coba lagi."); }
    finally { operation.current = false; setSaving(false); }
  }
  return <section className="bo-panel zakat-import" data-import-program={program} aria-labelledby="zakat-import-heading" aria-busy={reading || saving}>
    <div className="zakat-import-heading"><div><p className="bo-eyebrow">IMPOR DARI EXCEL</p><h3 id="zakat-import-heading">Tambahkan banyak penerima sekaligus</h3><p className="bo-muted">Unggah daftar penerima, periksa hasilnya, lalu simpan. Data hanya masuk ke penerima {program}.</p></div><a href={`/templates/penerima-${program}.xlsx`} download className="bo-button bo-secondary">↓ Unduh template Excel</a></div>
    {externalReady === undefined && <ZakatImportSetup program={program} onReady={setDatabaseReady}/>}
    <div className="zakat-import-upload"><label className="bo-field"><span>File penerima {program} (.xlsx)</span><input type="file" accept=".xlsx,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" disabled={locked} onChange={e => { const file = e.target.files?.[0]; e.target.value = ""; if (file) void readFile(file); }}/><small>Maksimal 5 MB dan 1.000 penerima per impor. Urutan kolom boleh berbeda.</small></label><div className="zakat-import-format"><strong>Kolom wajib</strong><code>nama penerima | {program === "zakat" ? "status | " : ""}alamat</code><small>{money?"Opsional: catatan. Nominal rencana diatur pada daftar penerima setelah impor; kolom kantong diabaikan.":"Opsional: jumlah kantong dan catatan. Kolom no pada file lama boleh tetap ada dan akan diabaikan."}</small><small>Nama dan alamat yang sama akan dilewati, termasuk penerima nonaktif.</small></div></div>
    {program === "zakat" && <details className="zakat-import-asnaf"><summary>8 status penerima zakat (asnaf)</summary><dl>{ASNAF.map(item => <div key={item.value}><dt>{item.label}</dt><dd>{item.description}</dd></div>)}</dl><p>Rujukan: QS At-Taubah: 60 dan <a href={ASNAF_SOURCE} target="_blank" rel="noreferrer">BAZNAS ↗</a>. Penetapan kelayakan penerima tetap oleh panitia. Penulisan “muallaf” dan “fi sabilillah” dikenali otomatis.</p></details>}
    {reading && <p className="bo-feedback" role="status">Membaca file Excel…</p>}
    {error && <p className="bo-error" role="alert">{error}</p>}
    {message && <p className="bo-feedback" role="status">{message}</p>}
    {fileName && <div className="zakat-import-file"><strong>{fileName}</strong>{sheets.length > 1 && <label>Lembar kerja<select aria-label="Lembar kerja Excel" disabled={locked || saved} value={sheetIndex} onChange={e => { setMessage(""); selectSheet(Number(e.target.value)); }}>{sheets.map((sheet, index) => <option key={index} value={index}>{sheet.sheet}</option>)}</select></label>}</div>}
    {!!rows.length && !saved && <>
      <div className="zakat-import-counts" aria-live="polite"><span><b>{rows.length}</b> baris dibaca</span><span><b>{eligible.length}</b> siap diimpor</span><span><b>{duplicates.length}</b> duplikat dilewati</span><span className={invalid.length ? "has-errors" : ""}><b>{invalid.length}</b> perlu diperbaiki</span></div>
      <p className="bo-muted">Periksa data sebelum disimpan. Alamat, {program === "zakat" ? "status, " : ""}{money?"dan catatan dapat diedit di tabel. Nominal rencana ditentukan setelah impor.":"jumlah kantong, dan catatan dapat diedit langsung di tabel. Jumlah kantong boleh kosong jika belum ditentukan."}</p>
      <div className="bo-table-scroll" tabIndex={0} role="region" aria-label="Pratinjau penerima dari Excel"><table className="bo-data-table zakat-import-table"><thead><tr><th>Baris Excel</th><th>Nama penerima</th>{program === "zakat" && <th>Status penerima</th>}<th>Alamat lengkap</th>{!money&&<th>Akan diterima (kantong)</th>}<th>Catatan (opsional)</th><th>Pemeriksaan</th></tr></thead><tbody>{checked.slice(page * pageSize, (page + 1) * pageSize).map(row => <tr key={row.row} className={row.duplicate ? "is-skipped" : row.errors.length ? "is-invalid" : ""}><td>{row.row}</td><td>{row.name || "(kosong)"}</td>{program === "zakat" && <td><select aria-label={`Status penerima baris ${row.row}`} value={row.asnaf || ""} disabled={locked} onChange={e => { const asnaf = (e.target.value || null) as Asnaf | null; setRows(current => current.map(item => item.row === row.row ? { ...item, asnaf } : item)); }}><option value="">Pilih status</option>{ASNAF.map(item => <option key={item.value} value={item.value}>{item.label}</option>)}</select><small>Dari Excel: {row.originalStatus || "(kosong)"}</small></td>}<td><textarea aria-label={`Alamat penerima baris ${row.row}`} value={row.address} rows={3} maxLength={1000} disabled={locked} onChange={e => setRows(current => current.map(item => item.row === row.row ? { ...item, address: e.target.value } : item))}/></td>{!money&&<td><input aria-label={`Jumlah kantong baris ${row.row}`} type="number" min={1} max={1000000} step={1} placeholder="Belum ditentukan" value={row.planned_bags} disabled={locked} onChange={e => setRows(current => current.map(item => item.row === row.row ? { ...item, planned_bags: e.target.value } : item))}/></td>}<td><textarea aria-label={`Catatan penerima baris ${row.row}`} value={row.notes} rows={3} maxLength={2000} disabled={locked} onChange={e => setRows(current => current.map(item => item.row === row.row ? { ...item, notes: e.target.value } : item))}/></td><td>{row.duplicate ? <span className="zakat-import-status">{row.duplicate} · dilewati</span> : row.errors.length ? <ul>{row.errors.map(problem => <li key={problem}>{problem}</li>)}</ul> : <span className="zakat-import-status is-ready">Siap diimpor</span>}</td></tr>)}</tbody></table></div>
      {checked.length > pageSize && <div className="zakat-import-pagination"><button type="button" className="bo-button bo-secondary" disabled={locked || page === 0} onClick={() => setPage(p => p - 1)}>← Sebelumnya</button><span>{page + 1} / {Math.ceil(checked.length / pageSize)}</span><button type="button" className="bo-button bo-secondary" disabled={locked || (page + 1) * pageSize >= checked.length} onClick={() => setPage(p => p + 1)}>Berikutnya →</button></div>}
      <div className="zakat-import-confirm"><p>{!ready ? "Aktifkan database melalui petunjuk di atas, lalu klik Periksa lagi. Pratinjau dan koreksi Anda tetap tersedia." : money?"Perubahan alamat ikut disimpan. Atur nominal rencana pada daftar penerima setelah impor. Penerima lama tidak ditimpa.":"Perubahan alamat di sini ikut disimpan saat impor. Penerima lama tidak ditimpa. Jumlah kantong adalah rencana pembagian; stok baru berkurang setelah penyerahan dicatat."}</p><button type="button" className="bo-button bo-primary" disabled={locked || !ready || !!invalid.length || !eligible.length} onClick={() => void saveImport()}>{saving ? "Menyimpan…" : `Impor ${eligible.length} penerima`}</button></div>
    </>}
  </section>;
}
