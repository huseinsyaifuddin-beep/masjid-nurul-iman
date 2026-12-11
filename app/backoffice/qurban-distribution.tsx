"use client";
import { useState } from "react";
import { qurbanAllocationGroups, qurbanDeliveryGroups, summarizeAid, type AidData } from "../../lib/aid/model";
import { aidRpc as runAidRpc } from "../../lib/aid/repository";
import { Field, SelectField } from "./fields";

const number = (value: number) => new Intl.NumberFormat("id-ID").format(value);
const quantity = (value: string) => { const n = Number(value); if (!Number.isInteger(n) || n < 1 || n > 1000000) throw new Error("Jumlah harus bilangan bulat 1–1.000.000 kantong."); return n; };
type Props = { periodId:string; data: AidData; busy: boolean; history?: boolean; perform: (work: () => Promise<unknown>, done?: () => void) => Promise<void> };
export default function QurbanDistribution({ data, busy, history = false, perform,periodId }: Props) {
  const aidRpc=(name:Parameters<typeof runAidRpc>[0],args:Record<string,unknown>)=>runAidRpc(name,args,periodId);
  const [team, setTeam] = useState(""), [courier, setCourier] = useState(""), [bags, setBags] = useState("");
  const [group, setGroup] = useState(""), [recipient, setRecipient] = useState(""), [received, setReceived] = useState(""), [notes, setNotes] = useState("");
  const groups = qurbanAllocationGroups(data), summary = summarizeAid(data, "qurban");
  const choices = (items: { id: string; name: string }[]) => [{ value: "", label: "Pilih…" }, ...items.map(i => ({ value: i.id, label: i.name }))];
  if (history) return <section className="bo-panel"><h3>Riwayat penyaluran qurban</h3><p className="bo-muted">Kantong daging gabungan sapi dan kambing.</p><div className="bo-table-scroll"><table className="bo-data-table"><thead><tr><th>Tanggal</th><th>Penerima</th><th>Alamat</th><th>Tim / pengantar</th><th>Diterima</th><th>Catatan</th></tr></thead><tbody>{qurbanDeliveryGroups(data).map(d => {
    const r = data.recipients.find(r => r.id === d.recipient_id), a = data.allocations.find(a => a.id === d.allocation_id);
    return <tr key={`${d.group_id || d.id}:${d.recipient_id}`}><td>{new Intl.DateTimeFormat("id-ID", { dateStyle: "medium", timeZone: "Asia/Jakarta" }).format(new Date(d.created_at))}</td><td>{r?.name || "—"}</td><td>{r?.address || "—"}</td><td>{data.teams.find(t => t.id === a?.team_id)?.name || "—"}<small>{data.couriers.find(c => c.id === a?.courier_id)?.name || "—"}</small></td><td>{number(d.quantity)} kantong</td><td>{d.notes}</td></tr>;
  })}</tbody></table></div>{!qurbanDeliveryGroups(data).length && <p className="bo-muted">Belum ada catatan penyaluran qurban.</p>}</section>;
  return <>
    <div className="bo-two"><section className="bo-panel"><h3>1. Serahkan kantong gabungan kepada tim</h3><p className="bo-local-notice">Stok global tersedia: <strong>{number(summary.available)} kantong</strong></p><p className="bo-muted">Daging sapi dan kambing dihitung sebagai satu persediaan kantong.</p><form onSubmit={e => { e.preventDefault(); void perform(() => aidRpc("allocate_qurban_global", { p_team: team, p_courier: courier, p_quantity: quantity(bags) }), () => setBags("")); }}>
      <SelectField label="Tim pengantar" value={team} onChange={value => { setTeam(value); setCourier(""); }} options={choices(data.teams.filter(t => t.active))}/>
      <SelectField label="Petugas penanggung jawab" value={courier} onChange={setCourier} options={choices(data.couriers.filter(c => c.active && c.team_id === team))}/>
      <Field label="Kantong dibawa tim" type="number" value={bags} onChange={setBags}/><button className="bo-button bo-primary" disabled={busy || !courier || !bags || summary.available < 1}>Catat alokasi tim →</button>
    </form></section><section className="bo-panel"><h3>2. Konfirmasi diterima warga</h3><form onSubmit={e => { e.preventDefault(); void perform(() => aidRpc("deliver_qurban_global", { p_group: group, p_recipient: recipient, p_quantity: quantity(received), p_notes: notes }), () => { setReceived(""); setNotes(""); }); }}>
      <SelectField label="Alokasi / tim" value={group} onChange={setGroup} options={choices(groups.filter(g => !g.closed && g.remaining > 0).map(g => ({ id: g.id, name: `${data.teams.find(t => t.id === g.team_id)?.name || "Tim"} · sisa ${number(g.remaining)} kantong` })))}/>
      <SelectField label="Penerima qurban" value={recipient} onChange={setRecipient} options={choices(data.recipients.filter(r => r.program === "qurban" && r.active))}/>
      <Field label="Jumlah diterima (kantong)" type="number" value={received} onChange={setReceived}/><Field label="Catatan penyerahan" value={notes} onChange={setNotes}/><button className="bo-button bo-primary" disabled={busy || !group || !recipient || !received}>Simpan penyerahan →</button>
    </form></section></div>
    <section className="bo-panel"><h3>Posisi kantong gabungan per tim</h3><div className="bo-table-scroll"><table className="bo-data-table"><thead><tr><th>Tim / petugas</th><th>Dibawa</th><th>Sisa tim</th><th>Status</th></tr></thead><tbody>{groups.map(g => <tr key={g.id}><td>{data.teams.find(t => t.id === g.team_id)?.name}<small>{data.couriers.find(c => c.id === g.courier_id)?.name}</small></td><td>{number(g.quantity)} kantong</td><td>{number(g.remaining)} kantong</td><td>{g.closed ? `Selesai · kembali ${number(g.returned)} kantong` : <button className="bo-text-button" disabled={busy} onClick={() => { if (window.confirm(`Tutup alokasi dan kembalikan ${number(g.remaining)} kantong ke stok global qurban?`)) void perform(() => aidRpc("close_qurban_allocation", { p_group: g.id })); }}>Tutup / kembalikan sisa</button>}</td></tr>)}</tbody></table></div>{!groups.length && <p className="bo-muted">Belum ada alokasi kantong qurban.</p>}</section>
  </>;
}
