"use client";
import { useEffect, useRef, useState } from "react";
import type { AidProgram, AidSummary } from "../../lib/aid/model";
import { publicAidSummary } from "../../lib/aid/repository";
import { listAidPeriods, type AidPeriod } from "../../lib/aid/periods";
import "../backoffice/aid-periods.css";
import "../backoffice/zakat-cash.css";
import {rupiah} from "../../lib/aid/cash";
type PeriodSummary = AidSummary & { period: AidPeriod };
const metrics = [
 { key: "prepared", label: "Kantong disiapkan" }, { key: "inTransit", label: "Dibawa tim" },
 { key: "delivered", label: "Kantong diterima warga" }, { key: "recipients", label: "Penerima terlayani" },
] as const;
export default function AidPublicSummary({ program }: { program: AidProgram }) {
 const [periods,setPeriods]=useState<AidPeriod[]>([]),[selected,setSelected]=useState("");
 const [summary,setSummary]=useState<PeriodSummary|null>(null),[error,setError]=useState(false);
 const request=useRef(0);
 useEffect(()=>{
  let live=true;
  const update=async()=>{const sequence=++request.current;try{
   const [rows,value]=await Promise.all([listAidPeriods(program),publicAidSummary(program,selected||undefined)]);
   if(!live||sequence!==request.current)return;
   const result=value as PeriodSummary|null;
   setPeriods(rows);setSummary(result?.period&&(!selected||result.period.id===selected)?result:null);setError(false);
  }catch{if(live&&sequence===request.current){setSummary(null);setError(true);}}};
  void update();const timer=window.setInterval(()=>{void update();},60000);const focus=()=>{void update();};window.addEventListener("focus",focus);
  return()=>{live=false;clearInterval(timer);window.removeEventListener("focus",focus);};
 },[program,selected]);
 return <section className="aid-public-summary" aria-label={`Ringkasan penyaluran ${program}`}>
  <header><p className="eyebrow">AMANAH YANG TERSALUR</p><h2>Penyaluran {program}</h2>
   <p>{summary&&!error?`Ringkasan ${summary.period.name} dari pencatatan panitia.`:"Ringkasan belum tersedia. Hubungi panitia untuk informasi terbaru."}</p>
   {!!periods.length&&<label className="aid-public-period"><span>Periode penyaluran</span><select aria-label={`Periode penyaluran ${program}`} value={selected} onChange={event=>{++request.current;setSummary(null);setSelected(event.target.value);}}>
    <option value="">Periode aktif{periods.find(p=>p.active)?` - ${periods.find(p=>p.active)!.name}`:""}</option>
    {periods.map(p=><option key={p.id} value={p.id}>{p.name} - {p.active?"Aktif":"Arsip"}</option>)}
   </select></label>}
  </header>
  {program==="zakat"&&<h3 className="aid-summary-kind">Zakat fitrah · Kantong</h3>}
  <div>{metrics.map(item=><article key={item.key}><strong>{summary&&!error?new Intl.NumberFormat("id-ID").format(summary[item.key]):"—"}</strong><span>{item.label}</span></article>)}</div>
  {program==="zakat"&&summary?.cash&&!error&&<><h3 className="aid-summary-kind">Zakat mal · Rupiah</h3><div className="aid-cash-public">{([{key:"received",label:"Uang diterima"},{key:"available",label:"Saldo di masjid"},{key:"inTransit",label:"Dana dibawa tim"},{key:"delivered",label:"Dana diterima warga"}] as const).map(item=><article key={item.key}><strong>{rupiah(summary.cash![item.key])}</strong><span>{item.label}</span></article>)}</div></>}
  {program==="qurban"&&summary&&!error&&<p>{summary.cows} sapi dan {summary.goats} kambing diterima panitia</p>}
 </section>;
}
