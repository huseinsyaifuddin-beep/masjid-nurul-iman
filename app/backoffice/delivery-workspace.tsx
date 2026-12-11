"use client";
import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import type { AidProgram } from "../../lib/aid/model";
import { deliveryError, loadDeliveryWorkspace, recordTeamDelivery, type DeliveryWorkspaceData, type DeliveryTeam } from "../../lib/aid/delivery";
import DeliveryRecipientSearch from "./delivery-recipient-search";
import {MAX_RUPIAH,rupiah} from "../../lib/aid/cash";
import MoneyField from "./money-field";
import ZakatTypeSwitch from "./zakat-type-switch";
import DeliveryIcon from "./delivery-icon";
import "./delivery-workspace.css";
import "./aid-periods.css";
const number=(value:number)=>new Intl.NumberFormat("id-ID").format(value);
export default function DeliveryWorkspace({program,onTeamChange}:{program:AidProgram;onTeamChange?:(team:DeliveryTeam|null)=>void}){
 const [kind,setKind]=useState<"fitrah"|"mal">("fitrah");
 return <>{program==="zakat"&&<ZakatTypeSwitch value={kind} onChange={setKind}/>}<DeliveryPanel key={program+kind} program={program} money={program==="zakat"&&kind==="mal"} onTeamChange={onTeamChange}/></>;
}
function DeliveryPanel({program,onTeamChange,money}:{program:AidProgram;onTeamChange?:(team:DeliveryTeam|null)=>void;money:boolean}){
 const display=(value:number)=>money?rupiah(value):`${number(value)} kantong`;
 const [data,setData]=useState<DeliveryWorkspaceData|null>(null),[recipient,setRecipient]=useState(""),[query,setQuery]=useState(""),[bags,setBags]=useState(""),[notes,setNotes]=useState("");
 const [busy,setBusy]=useState(false),[loading,setLoading]=useState(true),[feedback,setFeedback]=useState<{error:boolean;text:string}|null>(null);
 const sequence=useRef(0),live=useRef(true),attempt=useRef<{signature:string;id:string}|null>(null),lastPeriod=useRef("");
 const refresh=useCallback(async()=>{const current=++sequence.current;const next=await loadDeliveryWorkspace(program,money);if(live.current&&current===sequence.current){if(lastPeriod.current&&lastPeriod.current!==next.period.id){setRecipient("");setQuery("");setBags("");setNotes("");attempt.current=null;setFeedback({error:false,text:`Periode aktif berubah menjadi ${next.period.name}. Periksa penerima dan sisa alokasi sebelum mencatat pengantaran.`});}lastPeriod.current=next.period.id;setData(next);setLoading(false);onTeamChange?.(next.teams.length===1?next.teams[0]:null);}},[program,onTeamChange,money]);
 useEffect(()=>{live.current=true;const update=()=>{void refresh().catch(error=>{if(live.current){setFeedback({error:true,text:deliveryError(error)});setLoading(false);}});};update();const timer=window.setInterval(()=>{if(document.visibilityState==="visible")update();},10000);window.addEventListener("focus",update);const visible=()=>{if(document.visibilityState==="visible")update();};document.addEventListener("visibilitychange",visible);return()=>{live.current=false;clearInterval(timer);window.removeEventListener("focus",update);document.removeEventListener("visibilitychange",visible);};},[refresh]);
 const selectedTeam=data?.teams.length===1?data.teams[0]:undefined,selectedRecipient=data?.recipients.find(r=>r.id===recipient);
 const progress=selectedTeam?.carried?Math.min(100,Math.round(selectedTeam.delivered/selectedTeam.carried*100)):0;
 const remainingPlan=selectedRecipient?.planned_bags===null?null:Math.max(0,(selectedRecipient?.planned_bags||0)-(selectedRecipient?.received||0));
 const quantity=Number(bags),valid=Number.isSafeInteger(quantity)&&quantity>0&&quantity<=(money?MAX_RUPIAH:1000000)&&quantity<=(selectedTeam?.remaining||0)&&(remainingPlan===null||quantity<=remainingPlan);
 async function submit(event:React.FormEvent){
  event.preventDefault();if(busy||!data?.period.active||!selectedTeam||!selectedRecipient||!valid)return;
  const period=data.period;
  const signature=JSON.stringify([program,period.id,selectedTeam.id,recipient,quantity,notes.trim()]);
  if(attempt.current?.signature!==signature)attempt.current={signature,id:crypto.randomUUID()};
  setBusy(true);setFeedback(null);
  try{
   await recordTeamDelivery(program,selectedTeam.id,recipient,quantity,notes.trim(),attempt.current.id,period.id,money);
   setBags("");setNotes("");setRecipient("");setQuery("");attempt.current=null;
   try{await refresh();if(live.current)setFeedback({error:false,text:`${period.name}: berhasil disalurkan ${display(quantity)} kepada ${selectedRecipient.name}. Sisa alokasi tim sudah diperbarui.`});}
   catch{if(live.current)setFeedback({error:false,text:"Penyerahan sudah tersimpan. Tekan Muat ulang untuk melihat sisa alokasi terbaru."});}
  }catch(error){if(live.current)setFeedback({error:true,text:deliveryError(error)});}finally{if(live.current)setBusy(false);}
 }
 return <div className={`delivery-workspace${money?" delivery-cash":""}`}>
  <div className="bo-panel-heading"><div><p className="bo-eyebrow">RINGKASAN PENGANTARAN</p><h2>Pengantaran {money?"zakat mal":program}</h2><p>Pantau bawaan tim dan konfirmasi penyerahan kepada warga.</p></div><button type="button" className="bo-button bo-secondary" aria-label="Muat ulang data pengantaran" title="Muat ulang" disabled={busy} onClick={()=>{setFeedback(null);void refresh().catch(error=>setFeedback({error:true,text:deliveryError(error)}));}}><DeliveryIcon name="refresh"/>Muat ulang</button></div>
  {data?.period&&<p className="delivery-period-label">{data.period.name}</p>}
  {feedback&&<p className={feedback.error?"bo-error":"bo-feedback"} role={feedback.error?"alert":"status"}>{feedback.text}</p>}
  {loading&&<p className="bo-panel" role="status">Memuat penugasan dan sisa alokasi tim…</p>}
  {data&&!data.teams.length&&<section className="bo-panel"><h3>Belum ada tim yang ditugaskan</h3><p className="bo-muted">Hubungi super admin untuk menghubungkan akun Anda ke tim pengantar. Alokasi tim dicatat oleh super admin terlebih dahulu.</p></section>}
  {data&&data.teams.length>1&&<section className="bo-panel"><h3>Penugasan tim perlu diperbarui</h3><p className="bo-muted">Akun Anda masih terhubung ke beberapa tim. Minta super admin menetapkan satu tim melalui Akun admin → Penugasan tim.</p></section>}
  {data&&selectedTeam&&<>
   <div className="delivery-team-card" aria-label={`Ringkasan ${selectedTeam.name}`}>
    <article className="delivery-stat"><div><span>{money?"Total dana tim":"Total bawaan tim"}</span><i><DeliveryIcon name="bags"/></i></div><strong data-stat="carried">{money?rupiah(selectedTeam.carried):number(selectedTeam.carried)} <small>{money?"":"kantong"}</small></strong><p>Alokasi {money?"zakat mal":program} untuk tim Anda</p></article>
    <article className="delivery-stat delivery-pending"><div><span>Belum tersalurkan</span><i><DeliveryIcon name="pending"/></i></div><strong data-stat="remaining">{money?rupiah(selectedTeam.remaining):number(selectedTeam.remaining)} <small>{money?"":"kantong"}</small></strong><p>Siap diantarkan kepada penerima</p></article>
    <article className="delivery-stat delivery-completed"><div><span>Sudah tersalurkan</span><i><DeliveryIcon name="check"/></i></div><strong data-stat="delivered">{money?rupiah(selectedTeam.delivered):number(selectedTeam.delivered)} <small>{money?"":"kantong"}</small></strong><p>Berhasil diterima warga</p></article>
   </div>
   <div className="delivery-content-grid">
   <section className="bo-panel delivery-confirmation"><div className="delivery-form-heading"><h3>Konfirmasi diterima warga</h3><span>{selectedTeam.name}</span></div><form onSubmit={submit}>
    <div className="delivery-form-fields"><DeliveryRecipientSearch label={`Penerima ${money?"zakat mal":program}`} recipients={data.recipients.filter(r=>r.planned_bags===null||r.received<r.planned_bags)} query={query} value={recipient} disabled={busy} onQuery={value=>{setQuery(value);setRecipient("");setBags("");}} onSelect={value=>{setRecipient(value.id);setQuery(value.name);setBags("");}}/>
    {money?<div className="delivery-bags"><MoneyField label="Nominal diterima warga" value={bags} onChange={setBags} disabled={busy} hint={`Sisa dana tim: ${rupiah(selectedTeam.remaining)}${remainingPlan!==null&&selectedRecipient?` - Sisa rencana: ${rupiah(remainingPlan)}`:""}`}/></div>:<label className="bo-field delivery-bags"><span>Jumlah kantong</span><input type="text" inputMode="numeric" pattern="[0-9]*" maxLength={7} autoComplete="off" aria-describedby="delivery-bags-help" value={bags} disabled={busy} placeholder="Contoh: 2" onChange={event=>{if(/^[0-9]*$/.test(event.target.value))setBags(event.target.value);}}/><small id="delivery-bags-help">Sisa tim: {number(selectedTeam.remaining)} kantong{remainingPlan!==null&&selectedRecipient?` · Sisa rencana: ${number(remainingPlan)}`:""}.</small></label>}</div>
    {selectedRecipient&&<p className="delivery-selected-recipient"><strong>{selectedRecipient.name}</strong> · {selectedRecipient.address}<span>Sudah diterima: {display(selectedRecipient.received)}</span></p>}
    <label className="bo-field delivery-notes"><span>Catatan <small>(opsional)</small></span><textarea rows={2} maxLength={2000} value={notes} disabled={busy} onChange={event=>setNotes(event.target.value)} placeholder="Tambahkan catatan bila diperlukan"/></label>
    <button className="bo-button bo-primary" disabled={busy||!valid||!selectedRecipient||notes.trim().length>2000}>{busy?"Menyimpan…":"Simpan penyerahan →"}</button>
   </form></section>
   <div className="delivery-tracking"><section className="bo-panel delivery-progress"><div><p className="bo-eyebrow">PROGRES TIM</p><h3>Amanah tersalurkan</h3><p>{selectedTeam.name} · {display(selectedTeam.delivered)} dari {display(selectedTeam.carried)}</p></div><div className="delivery-progress-ring" style={{"--delivery-progress":`${progress}%`} as CSSProperties} role="img" aria-label={`${progress}% tersalurkan, ${display(selectedTeam.delivered)} dari ${display(selectedTeam.carried)}`}><span><strong>{progress}%</strong><small>Tersalurkan</small></span></div></section>
   <section className="bo-panel delivery-history-panel"><div className="delivery-history-heading"><h3>Riwayat pengantaran</h3><span>{number(data.history.length)} catatan</span></div>{!data.history.length?<div className="delivery-history-empty"><DeliveryIcon name="bags"/><p>Belum ada pengantaran.</p><small>Penyerahan yang berhasil akan muncul di sini.</small></div>:<div className="delivery-history"><table><thead><tr><th>Penerima</th><th>{money?"Nominal":"Kantong"}</th><th>Status</th></tr></thead><tbody>{data.history.map(d=><tr key={d.id}><td><strong>{d.recipient}</strong><p>{d.address}</p><small>{new Intl.DateTimeFormat("id-ID",{dateStyle:"medium",timeStyle:"short",timeZone:"Asia/Jakarta"}).format(new Date(d.created_at))}</small>{d.notes&&<p>{d.notes}</p>}</td><td>{money?rupiah(d.quantity):number(d.quantity)}</td><td><span className="delivery-success"><DeliveryIcon name="check"/>Diterima</span></td></tr>)}</tbody></table></div>}</section></div>
   </div>
  </>}
 </div>;
}
