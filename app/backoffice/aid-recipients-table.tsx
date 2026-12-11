"use client";

import { Fragment, useRef, useState } from "react";
import { ASNAF, asnafLabel, parseAsnaf } from "../../lib/aid/asnaf";
import { recipientDeliveryProgress, type AidProgram, type Delivery, type Recipient } from "../../lib/aid/model";
import MoneyField from "./money-field";
import { parseRupiah, rupiah } from "../../lib/aid/cash";
import { parsePlannedBags } from "../../lib/aid/recipient-import";
import { deleteAidRecipient, saveAidRecord } from "../../lib/aid/repository";
import "./aid-recipients-table.css";

type Draft = { id: string; name: string; address: string; asnaf: string; notes: string; bags: string };
const number = (value: number) => new Intl.NumberFormat("id-ID").format(value);
export default function AidRecipientsTable({ program = "zakat", recipients, deliveries, busy, onChange,periodId,money=false }: { money?:boolean;periodId:string;program?: AidProgram; recipients: Recipient[]; deliveries: Delivery[]; busy: boolean; onChange: () => Promise<void> }) {
  const [draft, setDraft] = useState<Draft | null>(null), [deleting, setDeleting] = useState<string | null>(null);
  const [working, setWorking] = useState(false), [feedback, setFeedback] = useState(""), [rowError, setRowError] = useState<{ id: string; message: string } | null>(null);
  const inFlight = useRef(false);
  const display=(value:number)=>money?rupiah(value):`${number(value)} kantong`;
  const locked = busy || working;
  function edit(recipient: Recipient) {
    setDeleting(null); setRowError(null); setFeedback("");
    setDraft({ id: recipient.id, name: recipient.name, address: recipient.address, asnaf: recipient.asnaf || "", notes: recipient.notes, bags: (money?recipient.planned_amount:recipient.planned_bags) == null ? "" : String(money?recipient.planned_amount:recipient.planned_bags) });
  }
  async function change(id: string, work: () => Promise<unknown>, success: string) {
    if (locked || inFlight.current) return;
    inFlight.current = true; setWorking(true); setRowError(null); setFeedback("");
    try {
      await work(); setDraft(null); setDeleting(null);
      try { await onChange(); setFeedback(success); }
      catch { setFeedback(`${success} Daftar belum dapat dimuat ulang; klik Muat ulang.`); }
    } catch (e) { setRowError({ id, message: e instanceof Error ? e.message : "Perubahan belum tersimpan." }); }
    finally { inFlight.current = false; setWorking(false); }
  }
  function save() {
    if (!draft) return;
    void change(draft.id, async () => {
      const asnaf = parseAsnaf(draft.asnaf);
      if (!draft.name.trim() || !draft.address.trim() || (program === "zakat" && !asnaf)) throw new Error(program === "zakat" ? "Isi nama, status penerima, dan alamat lengkap." : "Isi nama dan alamat lengkap.");
      await saveAidRecord("recipients", { name: draft.name.trim(), address: draft.address.trim(), asnaf: program === "zakat" ? asnaf : null, notes: draft.notes.trim(), [money?"planned_amount":"planned_bags"]: money?(draft.bags?parseRupiah(draft.bags):null):parsePlannedBags(draft.bags) }, draft.id,periodId);
    }, "Perubahan penerima tersimpan.");
  }
  return <section className="bo-panel aid-recipients-panel" aria-labelledby="aid-recipients-heading">
    <h3 id="aid-recipients-heading">Daftar penerima · {recipients.length}</h3>
    <p className="bo-muted aid-recipients-sync">Jumlah diterima mengikuti catatan penyerahan anggota. Pembaruan otomatis setiap 10 detik.</p>
    {feedback && <p className="bo-feedback" role="status">{feedback}</p>}
    {draft && !recipients.some(r => r.id === draft.id) && <p className="bo-feedback" role="status">Penerima yang sedang diedit sudah tidak ada di daftar.<button type="button" onClick={() => { setDraft(null); setRowError(null); }}>Tutup</button></p>}
    <div className="bo-table-scroll" role="region" aria-label={`Daftar penerima ${program}`} tabIndex={0}><table className="bo-data-table aid-recipients-table" data-program={program}><thead><tr><th>Nama & alamat</th>{program === "zakat" && <th>Status penerima</th>}<th>Catatan</th><th>Akan diterima</th><th>Sudah diterima</th><th>Kelola</th></tr></thead><tbody>{recipients.map(recipient => {
      const progress = recipientDeliveryProgress(money?{...recipient,planned_bags:recipient.planned_amount??null}:recipient, deliveries), editing = draft?.id === recipient.id;
      return <Fragment key={recipient.id}><tr data-recipient-id={recipient.id} className={editing ? "is-editing" : progress.complete ? "is-delivered" : ""}>
        <td>{editing ? <><label><span>Nama penerima</span><input autoFocus aria-label={`Nama penerima ${recipient.name}`} value={draft.name} maxLength={150} disabled={locked} onChange={e => setDraft({ ...draft, name: e.target.value })}/></label><label><span>Alamat lengkap</span><textarea aria-label={`Alamat penerima ${recipient.name}`} value={draft.address} maxLength={1000} rows={3} disabled={locked} onChange={e => setDraft({ ...draft, address: e.target.value })}/></label></> : <><strong className="aid-recipient-name">{recipient.name}</strong><small>{recipient.address}</small>{!recipient.active && <span className="aid-recipient-inactive">Nonaktif</span>}</>}</td>
        {program === "zakat" && <td>{editing ? <label><span>Status penerima</span><select aria-label={`Status penerima ${recipient.name}`} value={draft.asnaf} disabled={locked} onChange={e => setDraft({ ...draft, asnaf: e.target.value })}><option value="">Pilih status</option>{ASNAF.map(item => <option key={item.value} value={item.value}>{item.label}</option>)}</select></label> : asnafLabel(recipient.asnaf)}</td>}
        <td>{editing ? <label><span>Catatan (opsional)</span><textarea aria-label={`Catatan penerima ${recipient.name}`} value={draft.notes} maxLength={2000} rows={3} disabled={locked} onChange={e => setDraft({ ...draft, notes: e.target.value })}/></label> : <small>{recipient.notes || "Tanpa catatan"}</small>}</td>
        <td>{editing ? money ? <MoneyField label={`Rencana nominal ${recipient.name}`} value={draft.bags} disabled={locked} onChange={bags=>setDraft({...draft,bags})}/> : <label><span>Kantong (opsional)</span><input aria-label={`Rencana kantong ${recipient.name}`} type="number" min={1} max={1000000} step={1} value={draft.bags} placeholder="Belum ditentukan" disabled={locked} onChange={e => setDraft({ ...draft, bags: e.target.value })}/></label> : progress.target === null ? "Belum ditentukan" : display(progress.target)}</td>
        <td><div className={`aid-recipient-delivery${progress.complete ? " is-success" : progress.partial ? " is-partial" : ""}`}><strong>{display(progress.received)}</strong><span>{progress.complete ? progress.target === null ? "✓ Sudah diterima" : "✓ Terkirim lengkap" : progress.partial ? "Terkirim sebagian" : "Belum diterima"}</span>{progress.partial && <small>Sisa {display(progress.target! - progress.received)}</small>}</div></td>
        <td>{editing ? <div className="aid-recipient-actions"><button type="button" className="bo-button bo-primary" disabled={locked || !draft.name.trim() || !draft.address.trim() || (program === "zakat" && !draft.asnaf)} onClick={save}>Simpan</button><button type="button" className="bo-button bo-secondary" disabled={locked} onClick={() => { setDraft(null); setRowError(null); }}>Batal</button></div> : deleting === recipient.id ? <div className="aid-recipient-delete-confirm"><span>Hapus {recipient.name}?</span><button type="button" className="bo-button aid-recipient-delete" disabled={locked} onClick={() => void change(recipient.id, () => deleteAidRecipient(recipient.id, program,periodId), "Penerima berhasil dihapus.")}>Ya, hapus</button><button type="button" className="bo-button bo-secondary" disabled={locked} onClick={() => { setDeleting(null); setRowError(null); }}>Batal</button></div> : <div className="aid-recipient-actions aid-recipient-icon-actions"><button type="button" className="aid-recipient-icon" aria-label={`Edit penerima ${recipient.name}`} title="Edit penerima" disabled={locked || !!draft} onClick={() => edit(recipient)}><RecipientActionIcon name="edit"/></button><button type="button" className={`aid-recipient-icon${recipient.active ? " is-active" : ""}`} aria-label={`${recipient.active ? "Nonaktifkan" : "Aktifkan"} ${recipient.name}`} title={recipient.active ? "Nonaktifkan penerima" : "Aktifkan penerima"} aria-pressed={recipient.active} disabled={locked || !!draft} onClick={() => void change(recipient.id, () => saveAidRecord("recipients", { active: !recipient.active }, recipient.id,periodId), recipient.active ? "Penerima dinonaktifkan." : "Penerima diaktifkan.")}><RecipientActionIcon name="power"/></button><button type="button" className="aid-recipient-icon is-danger" aria-label={`Hapus penerima ${recipient.name}`} title="Hapus penerima" disabled={locked || !!draft} onClick={() => { setDeleting(recipient.id); setRowError(null); setFeedback(""); }}><RecipientActionIcon name="delete"/></button></div>}</td>
      </tr>{rowError?.id === recipient.id && <tr className="aid-recipient-error"><td colSpan={program === "zakat" ? 6 : 5}><p className="bo-error" role="alert">{rowError.message}</p></td></tr>}</Fragment>;
    })}</tbody></table></div>
    {!recipients.length && <p className="bo-muted">Belum ada penerima {program}.</p>}
  </section>;
}

function RecipientActionIcon({ name }: { name: "edit" | "power" | "delete" }) {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">{name === "edit" ? <><path d="m15 5 4 4M4 20l4.5-1L20 7.5a2.8 2.8 0 0 0-4-4L4.5 15Z"/><path d="M13 20h7"/></> : name === "power" ? <><path d="M12 3v9M6.2 5.8a8 8 0 1 0 11.6 0"/></> : <><path d="M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7M14 10v7"/></>}</svg>;
}
