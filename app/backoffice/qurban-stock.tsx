"use client";
import { useState } from "react";
import { summarizeAid, type AidData } from "../../lib/aid/model";
import { aidRpc as runAidRpc } from "../../lib/aid/repository";
import { Field, SelectField } from "./fields";

type Props = { periodId:string; data: AidData; busy: boolean; perform: (work: () => Promise<unknown>, done?: () => void) => Promise<void> };
const count = (value: string, max: number) => { const n = Number(value); if (!Number.isInteger(n) || n < 1 || n > max) throw new Error(`Jumlah harus bilangan bulat 1–${new Intl.NumberFormat("id-ID").format(max)}.`); return n; };
export default function QurbanStock({ data, busy, perform,periodId }: Props) {
  const aidRpc=(name:Parameters<typeof runAidRpc>[0],args:Record<string,unknown>)=>runAidRpc(name,args,periodId);
  const [kind, setKind] = useState("sapi"), [label, setLabel] = useState(""), [donor, setDonor] = useState(""), [animals, setAnimals] = useState("1");
  const [bags, setBags] = useState("");
  const receipts = data.receipts.filter(r => r.program === "qurban"), summary = summarizeAid(data, "qurban");
  return <>
    <div className="bo-two"><section className="bo-panel"><h3>Catat penerimaan hewan qurban</h3><form onSubmit={e => { e.preventDefault(); void perform(() => aidRpc("receive", { p_program: "qurban", p_kind: kind, p_label: label.trim(), p_donor: donor.trim(), p_animals: count(animals, 100000), p_bags: 0 }), () => { setLabel(""); setDonor(""); setAnimals("1"); }); }}>
      <SelectField label="Jenis hewan" value={kind} onChange={setKind} options={[{ value: "sapi", label: "Sapi" }, { value: "kambing", label: "Kambing" }]}/><Field label="Nama / keterangan penerimaan" value={label} onChange={setLabel}/><Field label="Nama pemberi (opsional)" value={donor} onChange={setDonor}/><Field label="Jumlah hewan (ekor)" type="number" value={animals} onChange={setAnimals}/><p className="bo-muted">Catat sapi dan kambing secara terpisah. Jumlah kantong dicatat setelah daging selesai dikemas.</p><button className="bo-button bo-primary" disabled={busy || !label.trim() || !animals}>Simpan penerimaan hewan</button>
    </form></section><section className="bo-panel"><h3>Tambahkan kantong ke stok global</h3><p className="bo-muted">Daging sapi dan kambing digabung menjadi kantong siap dibagikan. Isi jumlah kantong baru, bukan total seluruh stok.</p><form onSubmit={e => { e.preventDefault(); void perform(() => aidRpc("prepare_qurban_global", { p_bags: count(bags, 1000000), p_label: "Kemasan daging qurban gabungan" }), () => setBags("")); }}><Field label="Tambahan kantong siap dibagikan" type="number" value={bags} onChange={setBags}/><p className="bo-local-notice">Stok global di masjid: <strong>{new Intl.NumberFormat("id-ID").format(summary.available)} kantong</strong></p><button className="bo-button bo-primary" disabled={busy || !bags}>Tambah stok kantong gabungan</button></form></section></div>
    <section className="bo-panel"><h3>Penerimaan hewan qurban</h3><div className="bo-table-scroll"><table className="bo-data-table"><thead><tr><th>Penerimaan</th><th>Jenis hewan</th><th>Jumlah hewan</th><th>Pemberi</th></tr></thead><tbody>{receipts.filter(r => r.kind === "sapi" || r.kind === "kambing").map(r => <tr key={r.id}><td>{r.label}</td><td>{r.kind === "sapi" ? "Sapi" : "Kambing"}</td><td>{r.animal_count} ekor</td><td>{r.donor || "—"}</td></tr>)}</tbody></table></div></section>
    <section className="bo-panel"><h3>Riwayat kemasan kantong gabungan</h3><div className="bo-table-scroll"><table className="bo-data-table"><thead><tr><th>Keterangan</th><th>Kantong dikemas</th></tr></thead><tbody>{receipts.filter(r => r.kind === "campuran").map(r => <tr key={r.id}><td>{r.label}</td><td>{r.prepared_bags} kantong</td></tr>)}</tbody></table></div><p className="bo-muted">Total hasil kemasan termasuk catatan lama: {summary.prepared} kantong. Sisa stok, dibawa tim, dan diterima warga dihitung sebagai satu persediaan qurban.</p></section>
  </>;
}
