"use client";
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import type { AidData, Delivery } from "../../lib/aid/model";
import type { AidPeriod } from "../../lib/aid/periods";
import { periodsMissing } from "../../lib/aid/periods";
import { cashAllocationRemaining, cashReceiptRemaining, cashRpc, emptyCash, loadCash, parseRupiah, rupiah, summarizeCash, type CashData } from "../../lib/aid/cash";
import { saveAidRecord } from "../../lib/aid/repository";
import { ASNAF } from "../../lib/aid/asnaf";
import { Field, SelectField } from "./fields";
import MoneyField from "./money-field";
import AidRecipientsTable from "./aid-recipients-table";
import ZakatRecipientImport from "./zakat-recipient-import";
import { PeriodActivation } from "./aid-period-manager";
import "./zakat-cash.css";

const tabs = [{ id: "stock", label: "Penerimaan & saldo" }, { id: "recipients", label: "Data penerima" }, { id: "teams", label: "Tim & pengantar" }, { id: "deliveries", label: "Penyaluran" }, { id: "history", label: "Riwayat" }];
const date = (value: string) => new Intl.DateTimeFormat("id-ID", { dateStyle: "medium", timeZone: "Asia/Jakarta" }).format(new Date(value));
const errorText = (e: unknown) => e instanceof Error ? e.message : "Perubahan belum dapat disimpan.";
export default function ZakatCashWorkspace({ period, shared, refreshRecipients, teamEditor }: { period: AidPeriod; shared: AidData; refreshRecipients: () => Promise<void>; teamEditor: ReactNode }) {
  const [data, setData] = useState<CashData>(emptyCash), [tab, setTab] = useState("stock"), [loaded, setLoaded] = useState(false), [needsSetup, setNeedsSetup] = useState(false);
  const [busy, setBusy] = useState(false), [error, setError] = useState(""), [message, setMessage] = useState("");
  const [label, setLabel] = useState(""), [donor, setDonor] = useState(""), [amount, setAmount] = useState("");
  const [receipt, setReceipt] = useState(""), [team, setTeam] = useState(""), [courier, setCourier] = useState(""), [allocated, setAllocated] = useState("");
  const [allocation, setAllocation] = useState(""), [recipient, setRecipient] = useState(""), [delivered, setDelivered] = useState(""), [notes, setNotes] = useState("");
  const [person, setPerson] = useState({ name: "", address: "", asnaf: "", notes: "", amount: "" });
  const mounted=useRef(true), sequence = useRef(0), inFlight = useRef(false), attempt = useRef<{ signature: string; id: string } | null>(null);
  const refresh = useCallback(async () => { const request = ++sequence.current; const result = await loadCash(period.id); if (mounted.current && request === sequence.current) { setData(result); setLoaded(true); setNeedsSetup(false); setError(""); } }, [period.id]);
  useEffect(() => { mounted.current=true; let live = true; const update = () => { void refresh().catch(e => { if (live) { setNeedsSetup(periodsMissing(e) || (e as { code?: string }).code === "PGRST205"); setError(errorText(e)); } }); }; update(); const timer = setInterval(() => { if (document.visibilityState === "visible") update(); }, 10000); window.addEventListener("focus", update); return () => { live = false; mounted.current=false; clearInterval(timer); window.removeEventListener("focus", update); }; }, [refresh]);
  async function perform(work: () => Promise<unknown>, done?: () => void) {
    if (inFlight.current || !period.active) return;
    inFlight.current = true; setBusy(true); setError(""); setMessage("");
    try { await work(); done?.(); try { await refresh(); setMessage("Data zakat mal tersimpan. Saldo rupiah diperbarui."); } catch { setMessage("Data tersimpan. Muat ulang untuk memeriksa saldo terbaru."); } }
    catch (e) { setError(errorText(e)); } finally { inFlight.current = false; setBusy(false); }
  }
  const summary = summarizeCash(data), recipients = shared.recipients.filter(r => r.program === "zakat");
  const choices = (rows: { id: string; name: string }[]) => [{ value: "", label: "Pilih…" }, ...rows.map(r => ({ value: r.id, label: r.name }))];
  const rows = data.deliveries.map(d => ({ ...d, quantity: d.amount })) as Delivery[];
  const selected = data.allocations.find(a => a.id === allocation);
  function submitDelivery() {
    const value = parseRupiah(delivered), signature = JSON.stringify([period.id, allocation, recipient, value, notes.trim()]);
    if (attempt.current?.signature !== signature) attempt.current = { signature, id: crypto.randomUUID() };
    return cashRpc("deliver", period.id, { p_allocation: allocation, p_recipient: recipient, p_amount: value, p_notes: notes.trim(), p_request: attempt.current.id });
  }
  if (needsSetup) return <PeriodActivation title="Aktifkan zakat mal dalam rupiah" description="Pembaruan ini memisahkan saldo uang dari kantong fitrah. Catatan lama tetap disimpan." onReady={() => { void refresh().catch(e => setError(errorText(e))); }}/>;
  return <div className="zakat-cash-workspace">
    {error && <p className="bo-error" role="alert">{error}</p>}{message && <p className="bo-feedback" role="status">{message}</p>}
    <div className="bo-stats cash-stats">{[{ label: "Saldo di masjid", value: summary.available }, { label: "Dana dibawa tim", value: summary.inTransit }, { label: "Sudah diterima warga", value: summary.delivered }, { label: "Total penerimaan", value: summary.received }].map(s => <article key={s.label}><span>{s.label}</span><strong>{loaded ? rupiah(s.value) : "—"}</strong><small>Zakat mal · Rupiah</small></article>)}</div>
    <nav className="aid-tabs" aria-label="Menu pengelolaan zakat mal">{tabs.map(t => <button type="button" key={t.id} aria-pressed={tab === t.id} onClick={() => setTab(t.id)}>{t.label}</button>)}</nav>
    <fieldset className="aid-period-readonly" disabled={!period.active || busy || !loaded}>
      {tab === "stock" && <><div className="bo-two"><section className="bo-panel"><h3>Catat penerimaan zakat mal</h3><form onSubmit={e => { e.preventDefault(); void perform(() => cashRpc("receive", period.id, { p_label: label.trim(), p_donor: donor.trim(), p_amount: parseRupiah(amount) }), () => { setLabel(""); setDonor(""); setAmount(""); }); }}>
        <Field label="Keterangan penerimaan" value={label} onChange={setLabel}/><Field label="Nama pemberi (opsional)" value={donor} onChange={setDonor}/><MoneyField label="Nominal diterima" value={amount} onChange={setAmount} hint="Masukkan jumlah uang yang benar-benar diterima."/>
        <button className="bo-button bo-primary" disabled={busy || !label.trim() || !amount || Number(amount) <= 0}>Simpan penerimaan</button>
      </form></section><section className="bo-panel cash-balance"><p className="bo-eyebrow">RINCIAN DANA</p><h3>Saldo zakat mal</h3><dl><div><dt>Total uang diterima</dt><dd>{rupiah(summary.received)}</dd></div><div><dt>Dana masih di masjid</dt><dd>{rupiah(summary.available)}</dd></div><div><dt>Belum disalurkan tim</dt><dd>{rupiah(summary.inTransit)}</dd></div><div><dt>Sudah diterima warga</dt><dd>{rupiah(summary.delivered)}</dd></div></dl><p className="bo-muted">Saldo berkurang ketika dana diserahkan ke tim. Penyaluran selesai setelah penerima dikonfirmasi.</p></section></div>
        <section className="bo-panel"><h3>Penerimaan zakat mal</h3><CashTable headers={["Tanggal", "Penerimaan", "Pemberi", "Nominal masuk", "Sisa di masjid"]} rows={data.receipts.map(r => [date(r.created_at), r.label, r.donor || "—", rupiah(r.amount), rupiah(cashReceiptRemaining(data, r))])}/></section>
        {!!shared.receipts.filter(r => r.kind === "mal").length && <section className="bo-panel"><details><summary>Catatan mal lama dalam kantong</summary><p className="bo-muted">Catatan ini disimpan sebagai riwayat lama dan tidak dihitung sebagai uang. Tidak ada konversi otomatis ke rupiah.</p><CashTable headers={["Penerimaan lama", "Kantong tercatat", "Kantong tersalurkan"]} rows={shared.receipts.filter(r => r.kind === "mal").map(r => { const ids = new Set(shared.allocations.filter(a => a.receipt_id === r.id).map(a => a.id)); return [r.label, r.prepared_bags, shared.deliveries.filter(d => ids.has(d.allocation_id)).reduce((n, d) => n + d.quantity, 0)]; })}/></details></section>}
      </>}
      {tab === "recipients" && <>
        <ZakatRecipientImport money periodId={period.id} program="zakat" externalReady recipients={recipients} disabled={busy || !loaded} onImported={refreshRecipients}/>
        <section className="bo-panel"><h3>Tambah penerima zakat mal</h3><form onSubmit={e => { e.preventDefault(); void perform(async () => { await saveAidRecord("recipients", { program: "zakat", name: person.name.trim(), address: person.address.trim(), asnaf: person.asnaf, notes: person.notes.trim(), planned_amount: person.amount ? parseRupiah(person.amount) : null, active: true }, undefined, period.id); await refreshRecipients(); }, () => setPerson({ name: "", address: "", asnaf: "", notes: "", amount: "" })); }}>
          <div className="bo-two"><Field label="Nama penerima" value={person.name} onChange={name => setPerson(p => ({ ...p, name }))}/><SelectField label="Status penerima zakat (asnaf)" value={person.asnaf} onChange={asnaf => setPerson(p => ({ ...p, asnaf }))} options={[{ value: "", label: "Pilih golongan penerima" }, ...ASNAF]}/></div>
          <Field label="Alamat lengkap" multiline value={person.address} onChange={address => setPerson(p => ({ ...p, address }))}/><MoneyField label="Nominal yang akan diterima (opsional)" value={person.amount} onChange={amount => setPerson(p => ({ ...p, amount }))}/><Field label="Catatan (opsional)" value={person.notes} onChange={notes => setPerson(p => ({ ...p, notes }))}/><button className="bo-button bo-primary" disabled={!person.name.trim() || !person.asnaf || !person.address.trim()}>Simpan penerima</button>
        </form></section>
        <AidRecipientsTable money periodId={period.id} program="zakat" recipients={recipients} deliveries={rows} busy={busy} onChange={async () => { await refreshRecipients(); await refresh(); }}/>
      </>}
      {tab === "teams" && teamEditor}
      {tab === "deliveries" && <><div className="bo-two"><section className="bo-panel"><h3>1. Serahkan dana kepada tim</h3><form onSubmit={e => { e.preventDefault(); void perform(() => cashRpc("allocate", period.id, { p_receipt: receipt, p_team: team, p_courier: courier, p_amount: parseRupiah(allocated) }), () => setAllocated("")); }}>
        <SelectField label="Sumber dana" value={receipt} onChange={setReceipt} options={choices(data.receipts.filter(r => cashReceiptRemaining(data, r) > 0).map(r => ({ id: r.id, name: `${r.label} · ${rupiah(cashReceiptRemaining(data, r))}` })))}/>
        <SelectField label="Tim pengantar" value={team} onChange={value => { setTeam(value); setCourier(""); }} options={choices(shared.teams.filter(t => t.active))}/><SelectField label="Petugas penanggung jawab" value={courier} onChange={setCourier} options={choices(shared.couriers.filter(c => c.active && c.team_id === team))}/>
        <MoneyField label="Nominal dibawa tim" value={allocated} onChange={setAllocated}/><button className="bo-button bo-primary" disabled={!receipt || !team || !courier || !allocated || Number(allocated) <= 0}>Catat alokasi dana</button>
      </form></section><section className="bo-panel"><h3>2. Konfirmasi diterima warga</h3><form onSubmit={e => { e.preventDefault(); void perform(submitDelivery, () => { setDelivered(""); setNotes(""); attempt.current = null; }); }}>
        <SelectField label="Alokasi / tim" value={allocation} onChange={setAllocation} options={choices(data.allocations.filter(a => !a.closed && cashAllocationRemaining(data, a) > 0).map(a => ({ id: a.id, name: `${shared.teams.find(t => t.id === a.team_id)?.name || "Tim"} · ${rupiah(cashAllocationRemaining(data, a))}` })))}/>
        <SelectField label="Penerima zakat mal" value={recipient} onChange={setRecipient} options={choices(recipients.filter(r => r.active))}/><MoneyField label="Nominal diterima warga" value={delivered} onChange={setDelivered} hint={selected ? `Sisa alokasi: ${rupiah(cashAllocationRemaining(data, selected))}` : undefined}/><Field label="Catatan penyerahan (opsional)" value={notes} onChange={setNotes}/><button className="bo-button bo-primary" disabled={!allocation || !recipient || !delivered || Number(delivered) <= 0 || !selected || Number(delivered) > cashAllocationRemaining(data, selected)}>Simpan penyerahan</button>
      </form></section></div><section className="bo-panel"><h3>Dana per tim</h3><div className="bo-table-scroll"><table className="bo-data-table"><thead><tr><th>Tim / petugas</th><th>Dana dibawa</th><th>Sisa dana</th><th>Status</th></tr></thead><tbody>{data.allocations.map(a => <tr key={a.id}><td>{shared.teams.find(t => t.id === a.team_id)?.name}<small>{shared.couriers.find(c => c.id === a.courier_id)?.name}</small></td><td>{rupiah(a.amount)}</td><td>{rupiah(cashAllocationRemaining(data, a))}</td><td>{a.closed ? `Selesai · kembali ${rupiah(a.returned_amount)}` : <button type="button" className="bo-text-button" onClick={() => { if (window.confirm(`Kembalikan sisa ${rupiah(cashAllocationRemaining(data, a))} ke saldo masjid dan tutup alokasi?`)) void perform(() => cashRpc("close_allocation", period.id, { p_allocation: a.id })); }}>Tutup / kembalikan sisa dana</button>}</td></tr>)}</tbody></table></div></section></>}
      {tab === "history" && <section className="bo-panel"><h3>Riwayat penyaluran zakat mal</h3><CashTable headers={["Tanggal", "Penerima", "Tim / pengantar", "Nominal diterima", "Catatan"]} rows={data.deliveries.map(d => { const a = data.allocations.find(a => a.id === d.allocation_id); return [date(d.created_at), recipients.find(r => r.id === d.recipient_id)?.name || "—", `${shared.teams.find(t => t.id === a?.team_id)?.name || "—"} / ${shared.couriers.find(c => c.id === a?.courier_id)?.name || "—"}`, rupiah(d.amount), d.notes]; })}/></section>}
    </fieldset>
  </div>;
}
function CashTable({ headers, rows }: { headers: string[]; rows: (string | number)[][] }) { return <><div className="bo-table-scroll"><table className="bo-data-table"><thead><tr>{headers.map(h => <th key={h}>{h}</th>)}</tr></thead><tbody>{rows.map((row, index) => <tr key={index}>{row.map((value, i) => <td key={i}>{value}</td>)}</tr>)}</tbody></table></div>{!rows.length && <p className="bo-muted">Belum ada catatan.</p>}</>; }
